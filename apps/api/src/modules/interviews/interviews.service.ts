import type {
  InterviewQuestionAnswerDTO,
  InterviewQuestionDTO,
  MockInterviewDTO,
  QuizAttemptDTO,
  QuizResultDTO,
} from '@preppilot/shared-types';
import { AppError } from '../../utils/AppError.js';
import { InterviewQuestionModel } from './interviewQuestion.model.js';
import { MockInterviewModel, type MockInterviewDoc } from './mockInterview.model.js';
import { QuizAttemptModel, type QuizAttemptDoc } from './quizAttempt.model.js';

function toMockDTO(doc: MockInterviewDoc): MockInterviewDTO {
  return {
    id: doc._id.toString(),
    title: doc.title,
    interviewType: doc.interviewType,
    scheduledAt: doc.scheduledAt?.toISOString(),
    durationMinutes: doc.durationMinutes ?? undefined,
    selfRating: doc.selfRating ?? undefined,
    strengths: doc.strengths ?? undefined,
    areasToImprove: doc.areasToImprove ?? undefined,
    notes: doc.notes ?? undefined,
    status: doc.status,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function listInterviewQuestions(query: {
  learningPathId?: string;
  topicId?: string;
  questionType?: string;
  difficulty?: string;
}): Promise<InterviewQuestionDTO[]> {
  const filter: Record<string, unknown> = { status: 'published' };
  if (query.learningPathId) filter.learningPathId = query.learningPathId;
  if (query.topicId) filter.topicId = query.topicId;
  if (query.questionType) filter.questionType = query.questionType;
  if (query.difficulty) filter.difficulty = query.difficulty;

  // Never include answer, correctOption, or explanation in list responses
  const docs = await InterviewQuestionModel.find(filter)
    .select('-answer -correctOption -explanation')
    .sort({ difficulty: 1, createdAt: 1 })
    .lean();

  return docs.map((d) => ({
    id: d._id.toString(),
    learningPathId: d.learningPathId?.toString(),
    topicId: d.topicId?.toString(),
    question: d.question,
    questionType: d.questionType,
    difficulty: d.difficulty,
    options: d.options?.map((o) => ({ label: o.label, text: o.text })),
  }));
}

export async function revealQuestionAnswer(id: string): Promise<InterviewQuestionAnswerDTO> {
  const doc = await InterviewQuestionModel.findOne({ _id: id, status: 'published' })
    .select('+answer +correctOption +explanation')
    .lean();
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Question not found' });
  }
  return {
    id: doc._id.toString(),
    answer: doc.answer ?? undefined,
    correctOption: doc.correctOption ?? undefined,
    explanation: doc.explanation ?? undefined,
  };
}

async function hydrateQuizAttempt(attempt: QuizAttemptDoc): Promise<QuizAttemptDTO> {
  const questions = await InterviewQuestionModel.find({
    _id: { $in: attempt.questionIds },
  })
    .select('question difficulty options')
    .lean();

  const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

  return {
    id: attempt._id.toString(),
    title: attempt.title,
    status: attempt.status,
    maxScore: attempt.maxScore,
    score: attempt.score ?? undefined,
    timeLimitSeconds: attempt.timeLimitSeconds ?? undefined,
    startedAt: attempt.startedAt.toISOString(),
    expiresAt: attempt.expiresAt?.toISOString(),
    completedAt: attempt.completedAt?.toISOString(),
    questions: attempt.questionIds
      .map((id) => qMap.get(id.toString()))
      .filter((q): q is NonNullable<typeof q> => Boolean(q))
      .map((q) => ({
        id: q._id.toString(),
        question: q.question,
        difficulty: q.difficulty,
        options: (q.options ?? []).map((o) => ({ label: o.label, text: o.text })),
      })),
  };
}

export async function startQuizAttempt(
  userId: string,
  workspaceId: string,
  input: { title: string; difficulty?: string; count: number; timeLimitMinutes?: number },
): Promise<QuizAttemptDTO> {
  const filter: Record<string, unknown> = { status: 'published', questionType: 'mcq' };
  if (input.difficulty) filter.difficulty = input.difficulty;

  const pool = await InterviewQuestionModel.find(filter)
    .select('_id')
    .limit(input.count)
    .lean();

  if (pool.length === 0) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'No published MCQ questions match your criteria',
    });
  }

  const startedAt = new Date();
  const timeLimitSeconds = input.timeLimitMinutes ? input.timeLimitMinutes * 60 : undefined;
  const expiresAt = timeLimitSeconds
    ? new Date(startedAt.getTime() + timeLimitSeconds * 1000)
    : undefined;

  const attempt = await QuizAttemptModel.create({
    userId,
    workspaceId,
    title: input.title,
    questionIds: pool.map((p) => p._id),
    maxScore: pool.length,
    timeLimitSeconds,
    startedAt,
    expiresAt,
    status: 'in_progress',
  });

  return hydrateQuizAttempt(attempt);
}

export async function getQuizAttempt(
  userId: string,
  workspaceId: string,
  attemptId: string,
): Promise<QuizAttemptDTO> {
  const attempt = await QuizAttemptModel.findOne({ _id: attemptId, userId, workspaceId });
  if (!attempt) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Quiz attempt not found' });
  }
  return hydrateQuizAttempt(attempt);
}

export async function submitQuizAttempt(
  userId: string,
  workspaceId: string,
  attemptId: string,
  responses: Array<{ questionId: string; selectedOption?: string }>,
): Promise<QuizResultDTO> {
  const attempt = await QuizAttemptModel.findOne({ _id: attemptId, userId, workspaceId });
  if (!attempt) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Quiz attempt not found' });
  }
  if (attempt.status === 'completed') {
    return getQuizResult(userId, workspaceId, attemptId);
  }

  const questions = await InterviewQuestionModel.find({
    _id: { $in: attempt.questionIds },
  })
    .select('+correctOption +explanation question difficulty options')
    .lean();

  const answerMap = new Map(responses.map((r) => [r.questionId, r.selectedOption]));
  let score = 0;

  const gradedResponses = attempt.questionIds.map((qId) => {
    const q = questions.find((item) => item._id.toString() === qId.toString());
    const selectedOption = answerMap.get(qId.toString());
    const isCorrect = Boolean(
      q?.correctOption && selectedOption && selectedOption === q.correctOption,
    );
    if (isCorrect) score += 1;
    return {
      questionId: qId,
      selectedOption,
      isCorrect,
    };
  });

  await QuizAttemptModel.updateOne(
    { _id: attempt._id, userId, workspaceId },
    {
      $set: {
        responses: gradedResponses,
        score,
        completedAt: new Date(),
        status: 'completed',
      },
    },
  );

  return getQuizResult(userId, workspaceId, attemptId);
}

export async function getQuizResult(
  userId: string,
  workspaceId: string,
  attemptId: string,
): Promise<QuizResultDTO> {
  const attempt = await QuizAttemptModel.findOne({ _id: attemptId, userId, workspaceId });
  if (!attempt) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Quiz attempt not found' });
  }
  if (attempt.status !== 'completed') {
    throw new AppError({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Quiz must be submitted before viewing results',
    });
  }

  const base = await hydrateQuizAttempt(attempt);
  const questions = await InterviewQuestionModel.find({
    _id: { $in: attempt.questionIds },
  })
    .select('+correctOption +explanation question')
    .lean();
  const qMap = new Map(questions.map((q) => [q._id.toString(), q]));

  const breakdown = attempt.responses.map((r) => {
    const q = qMap.get(r.questionId.toString());
    return {
      questionId: r.questionId.toString(),
      question: q?.question ?? '',
      selectedOption: r.selectedOption ?? undefined,
      correctOption: q?.correctOption ?? undefined,
      isCorrect: Boolean(r.isCorrect),
      explanation: q?.explanation ?? undefined,
    };
  });

  return { ...base, breakdown };
}

// --- Mock Interviews ---

export async function listMockInterviews(
  userId: string,
  workspaceId: string,
): Promise<MockInterviewDTO[]> {
  const docs = await MockInterviewModel.find({ userId, workspaceId })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map((d) => toMockDTO(d as MockInterviewDoc));
}

export async function createMockInterview(
  userId: string,
  workspaceId: string,
  input: {
    title: string;
    interviewType: 'dsa' | 'system_design' | 'frontend' | 'backend' | 'behavioral';
    scheduledAt?: string;
    durationMinutes?: number;
    notes?: string;
  },
): Promise<MockInterviewDTO> {
  const doc = await MockInterviewModel.create({
    userId,
    workspaceId,
    title: input.title,
    interviewType: input.interviewType,
    scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : undefined,
    durationMinutes: input.durationMinutes,
    notes: input.notes,
    status: 'planned',
  });
  return toMockDTO(doc);
}

export async function updateMockInterview(
  userId: string,
  workspaceId: string,
  id: string,
  input: Record<string, unknown>,
): Promise<MockInterviewDTO> {
  const doc = await MockInterviewModel.findOneAndUpdate(
    { _id: id, userId, workspaceId },
    { $set: input },
    { new: true },
  );
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Mock interview not found' });
  }
  return toMockDTO(doc);
}

export async function deleteMockInterview(
  userId: string,
  workspaceId: string,
  id: string,
): Promise<void> {
  const result = await MockInterviewModel.deleteOne({ _id: id, userId, workspaceId });
  if (result.deletedCount === 0) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Mock interview not found' });
  }
}
