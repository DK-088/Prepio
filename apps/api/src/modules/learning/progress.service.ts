import type {
  EnrollmentDTO,
  LearningProgressDTO,
  PathProgressSummaryDTO,
} from '@preppilot/shared-types';
import type { ProgressQueryInput, UpdateTopicProgressInput } from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { LearningEnrollmentModel, type LearningEnrollmentDoc } from './learningEnrollment.model.js';
import { LearningPathModel } from './learningPath.model.js';
import { LearningProgressModel, type LearningProgressDoc } from './learningProgress.model.js';
import { calculateTopicProgress, mergeActivities } from './progressCalculator.js';
import { TopicModel } from './topic.model.js';
import { ensurePendingTopicRevision } from '../revision/revision.service.js';

function toEnrollmentDTO(doc: LearningEnrollmentDoc): EnrollmentDTO {
  return {
    id: doc._id.toString(),
    learningPathId: doc.learningPathId.toString(),
    status: doc.status,
    startedAt: doc.startedAt.toISOString(),
    completedAt: doc.completedAt?.toISOString(),
  };
}

function toProgressDTO(doc: LearningProgressDoc): LearningProgressDTO {
  return {
    id: doc._id.toString(),
    learningPathId: doc.learningPathId.toString(),
    topicId: doc.topicId.toString(),
    status: doc.status,
    activities: {
      concept: doc.activities.concept,
      examples: doc.activities.examples,
      coding: doc.activities.coding,
      problems: doc.activities.problems,
      notes: doc.activities.notes,
      revision: doc.activities.revision,
    },
    completionPercentage: doc.completionPercentage,
    startedAt: doc.startedAt?.toISOString(),
    completedAt: doc.completedAt?.toISOString(),
    lastStudiedAt: doc.lastStudiedAt?.toISOString(),
  };
}

export async function enrollInLearningPath(
  userId: string,
  workspaceId: string,
  pathId: string,
): Promise<EnrollmentDTO> {
  const path = await LearningPathModel.findOne({ _id: pathId, status: 'published' })
    .select('_id')
    .lean();
  if (!path) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Learning path not found',
    });
  }

  const enrollment = await LearningEnrollmentModel.findOneAndUpdate(
    { userId, learningPathId: path._id },
    {
      $setOnInsert: {
        userId,
        workspaceId,
        learningPathId: path._id,
        startedAt: new Date(),
      },
      $set: {
        status: 'active',
      },
    },
    { upsert: true, new: true },
  );

  return toEnrollmentDTO(enrollment);
}

export async function listUserProgress(
  userId: string,
  workspaceId: string,
  query: ProgressQueryInput,
): Promise<LearningProgressDTO[]> {
  const filter: Record<string, unknown> = { userId, workspaceId };
  if (query.learningPathId) filter.learningPathId = query.learningPathId;
  if (query.status) filter.status = query.status;

  const docs = await LearningProgressModel.find(filter).sort({ updatedAt: -1 }).lean();
  return docs.map((doc) => toProgressDTO(doc as LearningProgressDoc));
}

export async function getPathProgressSummary(
  userId: string,
  workspaceId: string,
  slug: string,
): Promise<PathProgressSummaryDTO> {
  const path = await LearningPathModel.findOne({ slug, status: 'published' })
    .select('_id slug')
    .lean();
  if (!path) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Learning path '${slug}' not found`,
    });
  }

  const [enrollment, totalTopics, progressDocs] = await Promise.all([
    LearningEnrollmentModel.findOne({ userId, workspaceId, learningPathId: path._id }).lean(),
    TopicModel.countDocuments({ learningPathId: path._id, status: 'published' }),
    LearningProgressModel.find({ userId, workspaceId, learningPathId: path._id }).lean(),
  ]);

  const topicProgress: Record<string, LearningProgressDTO> = {};
  let completedTopics = 0;
  let inProgressTopics = 0;
  let sumPercentage = 0;

  for (const doc of progressDocs) {
    const dto = toProgressDTO(doc as LearningProgressDoc);
    topicProgress[dto.topicId] = dto;
    sumPercentage += dto.completionPercentage;
    if (dto.status === 'completed') completedTopics += 1;
    if (dto.status === 'in_progress') inProgressTopics += 1;
  }

  const overallCompletionPercentage =
    totalTopics > 0 ? Math.round(sumPercentage / totalTopics) : 0;

  return {
    learningPathId: path._id.toString(),
    slug: path.slug,
    enrolled: Boolean(enrollment),
    enrollmentStatus: enrollment?.status,
    totalTopics,
    completedTopics,
    inProgressTopics,
    overallCompletionPercentage,
    topicProgress,
  };
}

export async function updateTopicProgress(
  userId: string,
  workspaceId: string,
  topicId: string,
  input: UpdateTopicProgressInput,
): Promise<LearningProgressDTO> {
  const topic = await TopicModel.findOne({ _id: topicId, status: 'published' })
    .select('_id learningPathId')
    .lean();
  if (!topic) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Topic not found',
    });
  }

  const existing = await LearningProgressModel.findOne({
    userId,
    workspaceId,
    topicId: topic._id,
  });

  const mergedActivities = mergeActivities(existing?.activities, input.activities);
  const { completionPercentage, status } = calculateTopicProgress(mergedActivities);
  const now = new Date();

  const startedAt = existing?.startedAt ?? (completionPercentage > 0 ? now : undefined);
  const completedAt = status === 'completed' ? (existing?.completedAt ?? now) : undefined;

  const updated = await LearningProgressModel.findOneAndUpdate(
    { userId, workspaceId, topicId: topic._id },
    {
      $set: {
        learningPathId: topic.learningPathId,
        activities: mergedActivities,
        completionPercentage,
        status,
        lastStudiedAt: now,
        ...(startedAt ? { startedAt } : {}),
        ...(completedAt ? { completedAt } : {}),
      },
      ...(status !== 'completed' ? { $unset: { completedAt: '' } } : {}),
      $setOnInsert: {
        userId,
        workspaceId,
        topicId: topic._id,
      },
    },
    { upsert: true, new: true },
  );

  // Schedule initial idempotent spaced revision task without altering completion status
  if (status === 'completed') {
    await ensurePendingTopicRevision(
      userId,
      workspaceId,
      topic._id.toString(),
      updated._id.toString(),
    ).catch(() => {
      // Non-fatal: do not block progress persistence
    });
  }

  return toProgressDTO(updated);
}
