import type { CalendarTaskDTO, StudySessionDTO } from '@preppilot/shared-types';
import type {
  CalendarTaskQueryInput,
  CreateCalendarTaskInput,
  StartStudySessionInput,
  StopStudySessionInput,
  UpdateCalendarTaskInput,
} from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { CalendarTaskModel, type CalendarTaskDoc } from './calendarTask.model.js';
import { StudySessionModel, type StudySessionDoc } from './studySession.model.js';

const MAX_SESSION_MINUTES = 12 * 60; // Cap orphaned sessions at 12h

function toTaskDTO(doc: CalendarTaskDoc): CalendarTaskDTO {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? undefined,
    taskType: doc.taskType,
    learningPathId: doc.learningPathId?.toString(),
    topicId: doc.topicId?.toString(),
    problemId: doc.problemId?.toString(),
    scheduledStart: doc.scheduledStart.toISOString(),
    scheduledEnd: doc.scheduledEnd?.toISOString(),
    estimatedMinutes: doc.estimatedMinutes,
    actualMinutes: doc.actualMinutes,
    priority: doc.priority,
    status: doc.status,
    completedAt: doc.completedAt?.toISOString(),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function toSessionDTO(doc: StudySessionDoc): StudySessionDTO {
  return {
    id: doc._id.toString(),
    learningPathId: doc.learningPathId?.toString(),
    topicId: doc.topicId?.toString(),
    calendarTaskId: doc.calendarTaskId?.toString(),
    startedAt: doc.startedAt.toISOString(),
    endedAt: doc.endedAt?.toISOString(),
    durationMinutes: doc.durationMinutes ?? undefined,
    notes: doc.notes ?? undefined,
    status: doc.status,
  };
}

export async function listCalendarTasks(
  userId: string,
  workspaceId: string,
  query: CalendarTaskQueryInput,
): Promise<CalendarTaskDTO[]> {
  const filter: Record<string, unknown> = { userId, workspaceId };

  if (query.learningPathId) filter.learningPathId = query.learningPathId;
  if (query.topicId) filter.topicId = query.topicId;
  if (query.taskType) filter.taskType = query.taskType;
  if (query.status) filter.status = query.status;

  if (query.overdue) {
    filter.status = { $in: ['pending', 'in_progress'] };
    filter.scheduledStart = { $lt: new Date() };
  } else if (query.start || query.end) {
    const range: Record<string, Date> = {};
    if (query.start) range.$gte = new Date(query.start);
    if (query.end) range.$lte = new Date(query.end);
    filter.scheduledStart = range;
  }

  const docs = await CalendarTaskModel.find(filter).sort({ scheduledStart: 1 }).lean();
  return docs.map((d) => toTaskDTO(d as CalendarTaskDoc));
}

export async function createCalendarTask(
  userId: string,
  workspaceId: string,
  input: CreateCalendarTaskInput,
): Promise<CalendarTaskDTO> {
  if (input.clientRequestId) {
    const existing = await CalendarTaskModel.findOne({
      userId,
      clientRequestId: input.clientRequestId,
    }).lean();
    if (existing) {
      return toTaskDTO(existing as CalendarTaskDoc);
    }
  }

  const scheduledStart = new Date(input.scheduledStart);
  const scheduledEnd = input.scheduledEnd
    ? new Date(input.scheduledEnd)
    : new Date(scheduledStart.getTime() + input.estimatedMinutes * 60_000);

  if (scheduledEnd.getTime() <= scheduledStart.getTime()) {
    throw new AppError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'End time must be after start time',
    });
  }

  const doc = await CalendarTaskModel.create({
    userId,
    workspaceId,
    title: input.title,
    description: input.description,
    taskType: input.taskType,
    learningPathId: input.learningPathId,
    topicId: input.topicId,
    problemId: input.problemId,
    scheduledStart,
    scheduledEnd,
    estimatedMinutes: input.estimatedMinutes,
    priority: input.priority,
    status: 'pending',
    clientRequestId: input.clientRequestId,
  });

  return toTaskDTO(doc);
}

export async function getCalendarTaskById(
  userId: string,
  workspaceId: string,
  taskId: string,
): Promise<CalendarTaskDTO> {
  const doc = await CalendarTaskModel.findOne({ _id: taskId, userId, workspaceId }).lean();
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Calendar task not found' });
  }
  return toTaskDTO(doc as CalendarTaskDoc);
}

export async function updateCalendarTask(
  userId: string,
  workspaceId: string,
  taskId: string,
  input: UpdateCalendarTaskInput,
): Promise<CalendarTaskDTO> {
  const existing = await CalendarTaskModel.findOne({ _id: taskId, userId, workspaceId });
  if (!existing) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Calendar task not found' });
  }

  const nextStart = input.scheduledStart ? new Date(input.scheduledStart) : existing.scheduledStart;
  const nextEnd =
    input.scheduledEnd === null
      ? undefined
      : input.scheduledEnd
        ? new Date(input.scheduledEnd)
        : existing.scheduledEnd ?? undefined;

  if (nextEnd && nextEnd.getTime() <= nextStart.getTime()) {
    throw new AppError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'End time must be after start time',
    });
  }

  if (input.title !== undefined) existing.title = input.title;
  if (input.description !== undefined) existing.description = input.description;
  if (input.taskType !== undefined) existing.taskType = input.taskType;
  if (input.estimatedMinutes !== undefined) existing.estimatedMinutes = input.estimatedMinutes;
  if (input.priority !== undefined) existing.priority = input.priority;
  if (input.status !== undefined) existing.status = input.status;
  existing.scheduledStart = nextStart;
  existing.scheduledEnd = nextEnd;

  await existing.save();
  return toTaskDTO(existing);
}

export async function completeCalendarTask(
  userId: string,
  workspaceId: string,
  taskId: string,
): Promise<CalendarTaskDTO> {
  const doc = await CalendarTaskModel.findOneAndUpdate(
    { _id: taskId, userId, workspaceId },
    { $set: { status: 'completed', completedAt: new Date() } },
    { new: true },
  );
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Calendar task not found' });
  }
  return toTaskDTO(doc);
}

export async function cancelCalendarTask(
  userId: string,
  workspaceId: string,
  taskId: string,
): Promise<CalendarTaskDTO> {
  const doc = await CalendarTaskModel.findOneAndUpdate(
    { _id: taskId, userId, workspaceId },
    { $set: { status: 'cancelled' } },
    { new: true },
  );
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Calendar task not found' });
  }
  return toTaskDTO(doc);
}

// --- Study Sessions ---

export async function getActiveStudySession(
  userId: string,
  workspaceId: string,
): Promise<StudySessionDTO | null> {
  const doc = await StudySessionModel.findOne({ userId, workspaceId, status: 'active' }).lean();
  return doc ? toSessionDTO(doc as StudySessionDoc) : null;
}

export async function startStudySession(
  userId: string,
  workspaceId: string,
  input: StartStudySessionInput,
): Promise<StudySessionDTO> {
  const existing = await StudySessionModel.findOne({ userId, status: 'active' }).lean();
  if (existing) {
    throw new AppError({
      statusCode: 409,
      code: 'CONFLICT',
      message: 'A study session is already active. Stop or discard it before starting a new one.',
    });
  }

  const doc = await StudySessionModel.create({
    userId,
    workspaceId,
    learningPathId: input.learningPathId,
    topicId: input.topicId,
    calendarTaskId: input.calendarTaskId,
    notes: input.notes,
    startedAt: new Date(),
    status: 'active',
  });

  if (input.calendarTaskId) {
    await CalendarTaskModel.updateOne(
      { _id: input.calendarTaskId, userId, workspaceId, status: 'pending' },
      { $set: { status: 'in_progress' } },
    );
  }

  return toSessionDTO(doc);
}

export async function stopStudySession(
  userId: string,
  workspaceId: string,
  sessionId: string,
  input: StopStudySessionInput,
): Promise<StudySessionDTO> {
  const session = await StudySessionModel.findOne({
    _id: sessionId,
    userId,
    workspaceId,
    status: 'active',
  });
  if (!session) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Active study session not found',
    });
  }

  const endedAt = new Date();
  const elapsedMinutes = Math.max(
    1,
    Math.round((endedAt.getTime() - session.startedAt.getTime()) / 60_000),
  );
  const clamped = Math.min(elapsedMinutes, MAX_SESSION_MINUTES);

  session.endedAt = endedAt;
  session.durationMinutes = clamped;
  session.status = 'completed';
  if (input.notes !== undefined) session.notes = input.notes;
  await session.save();

  if (session.calendarTaskId) {
    await CalendarTaskModel.updateOne(
      { _id: session.calendarTaskId, userId, workspaceId },
      { $inc: { actualMinutes: clamped } },
    );
  }

  return toSessionDTO(session);
}

export async function discardStudySession(
  userId: string,
  workspaceId: string,
  sessionId: string,
): Promise<StudySessionDTO> {
  const session = await StudySessionModel.findOneAndUpdate(
    { _id: sessionId, userId, workspaceId, status: 'active' },
    { $set: { status: 'discarded', endedAt: new Date(), durationMinutes: 0 } },
    { new: true },
  );
  if (!session) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Active study session not found',
    });
  }
  return toSessionDTO(session);
}
