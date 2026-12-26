import type { RevisionTaskDTO } from '@preppilot/shared-types';
import type { CompleteRevisionTaskInput, CreateRevisionTaskInput } from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { LearningPathModel } from '../learning/learningPath.model.js';
import { TopicModel } from '../learning/topic.model.js';
import { ProblemModel } from '../problems/problem.model.js';
import { RevisionHistoryModel } from './revisionHistory.model.js';
import { addDays, calculateNextRevisionInterval } from './revisionScheduler.js';
import { RevisionTaskModel, type RevisionTaskDoc } from './revisionTask.model.js';

async function hydrateRevisionTasks(docs: RevisionTaskDoc[]): Promise<RevisionTaskDTO[]> {
  const topicIds = docs.map((d) => d.topicId).filter(Boolean);
  const problemIds = docs.map((d) => d.problemId).filter(Boolean);

  const [topics, problems] = await Promise.all([
    topicIds.length > 0
      ? TopicModel.find({ _id: { $in: topicIds } }).select('title slug learningPathId').lean()
      : Promise.resolve([]),
    problemIds.length > 0
      ? ProblemModel.find({ _id: { $in: problemIds } }).select('title').lean()
      : Promise.resolve([]),
  ]);

  const pathIds = topics.map((t) => t.learningPathId);
  const paths =
    pathIds.length > 0
      ? await LearningPathModel.find({ _id: { $in: pathIds } }).select('slug').lean()
      : [];

  const pathSlugMap = new Map(paths.map((p) => [p._id.toString(), p.slug]));
  const topicMap = new Map(topics.map((t) => [t._id.toString(), t]));
  const problemMap = new Map(problems.map((p) => [p._id.toString(), p.title]));
  const now = Date.now();

  return docs.map((doc) => {
    const topic = doc.topicId ? topicMap.get(doc.topicId.toString()) : undefined;
    return {
      id: doc._id.toString(),
      topicId: doc.topicId?.toString(),
      topicTitle: topic?.title,
      topicSlug: topic?.slug,
      pathSlug: topic ? pathSlugMap.get(topic.learningPathId.toString()) : undefined,
      problemId: doc.problemId?.toString(),
      problemTitle: doc.problemId ? problemMap.get(doc.problemId.toString()) : undefined,
      dueAt: doc.dueAt.toISOString(),
      status: doc.status,
      intervalDays: doc.intervalDays,
      repetitionCount: doc.repetitionCount,
      isOverdue: doc.status === 'pending' && doc.dueAt.getTime() < now,
    };
  });
}

export async function listRevisionTasks(
  userId: string,
  workspaceId: string,
  options?: { status?: string; bucket?: 'due' | 'upcoming' | 'all' },
): Promise<RevisionTaskDTO[]> {
  const filter: Record<string, unknown> = { userId, workspaceId };
  if (options?.status) filter.status = options.status;

  if (options?.bucket === 'due') {
    filter.status = 'pending';
    filter.dueAt = { $lte: new Date() };
  } else if (options?.bucket === 'upcoming') {
    filter.status = 'pending';
    filter.dueAt = { $gt: new Date() };
  }

  const docs = await RevisionTaskModel.find(filter).sort({ dueAt: 1 }).limit(100).lean();
  return hydrateRevisionTasks(docs as RevisionTaskDoc[]);
}

export async function ensurePendingTopicRevision(
  userId: string,
  workspaceId: string,
  topicId: string,
  sourceProgressId?: string,
): Promise<void> {
  const existing = await RevisionTaskModel.findOne({
    userId,
    topicId,
    status: 'pending',
  })
    .select('_id')
    .lean();
  if (existing) return;

  await RevisionTaskModel.create({
    userId,
    workspaceId,
    topicId,
    sourceProgressId,
    dueAt: addDays(new Date(), 1),
    status: 'pending',
    intervalDays: 1,
    repetitionCount: 0,
  });
}

export async function createRevisionTask(
  userId: string,
  workspaceId: string,
  input: CreateRevisionTaskInput,
): Promise<RevisionTaskDTO> {
  if (input.topicId) {
    const existing = await RevisionTaskModel.findOne({
      userId,
      topicId: input.topicId,
      status: 'pending',
    });
    if (existing) {
      const [hydrated] = await hydrateRevisionTasks([existing]);
      return hydrated!;
    }
  }

  const dueAt = input.dueAt ? new Date(input.dueAt) : addDays(new Date(), input.intervalDays);
  const doc = await RevisionTaskModel.create({
    userId,
    workspaceId,
    topicId: input.topicId,
    problemId: input.problemId,
    dueAt,
    status: 'pending',
    intervalDays: input.intervalDays,
    repetitionCount: 0,
  });

  const [hydrated] = await hydrateRevisionTasks([doc]);
  return hydrated!;
}

export async function completeRevisionTask(
  userId: string,
  workspaceId: string,
  taskId: string,
  input: CompleteRevisionTaskInput,
): Promise<{ completed: RevisionTaskDTO; nextTask: RevisionTaskDTO }> {
  const task = await RevisionTaskModel.findOne({
    _id: taskId,
    userId,
    workspaceId,
    status: 'pending',
  });
  if (!task) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Pending revision task not found',
    });
  }

  const completedAt = new Date();
  const nextInterval = calculateNextRevisionInterval(
    input.difficultyRating,
    task.intervalDays,
    task.repetitionCount,
  );
  const nextDueAt = addDays(completedAt, nextInterval);

  task.status = 'completed';
  await task.save();

  await RevisionHistoryModel.create({
    userId,
    workspaceId,
    revisionTaskId: task._id,
    difficultyRating: input.difficultyRating,
    completedAt,
    nextDueAt,
    notes: input.notes,
  });

  const nextDoc = await RevisionTaskModel.create({
    userId,
    workspaceId,
    topicId: task.topicId,
    problemId: task.problemId,
    sourceProgressId: task.sourceProgressId,
    dueAt: nextDueAt,
    status: 'pending',
    intervalDays: nextInterval,
    repetitionCount: task.repetitionCount + 1,
  });

  const [completed, nextTask] = await hydrateRevisionTasks([task, nextDoc]);
  return { completed: completed!, nextTask: nextTask! };
}

export async function skipRevisionTask(
  userId: string,
  workspaceId: string,
  taskId: string,
): Promise<RevisionTaskDTO> {
  const task = await RevisionTaskModel.findOneAndUpdate(
    { _id: taskId, userId, workspaceId, status: 'pending' },
    { $set: { status: 'skipped' } },
    { new: true },
  );
  if (!task) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Pending revision task not found',
    });
  }
  const [hydrated] = await hydrateRevisionTasks([task]);
  return hydrated!;
}
