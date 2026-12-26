import mongoose from 'mongoose';
import type {
  PaginationMeta,
  ProblemDetailDTO,
  ProblemEditorialDTO,
  ProblemSummaryDTO,
  SubmissionDTO,
  SubmissionStatus,
  UserProblemStatus,
} from '@preppilot/shared-types';
import type { ProblemQueryInput, SubmitCodeInput } from '@preppilot/validation';
import { getExecutionProvider } from '../../services/execution/executionFactory.js';
import { AppError } from '../../utils/AppError.js';
import { updateTopicProgress } from '../learning/progress.service.js';
import { HiddenTestCaseSetModel } from './hiddenTestCaseSet.model.js';
import { ProblemModel, type ProblemDoc } from './problem.model.js';
import { SubmissionModel, type SubmissionDoc } from './submission.model.js';

function normalizeOut(value: string | undefined): string {
  return (value ?? '').replace(/\r\n/g, '\n').trim();
}

function toSubmissionDTO(doc: SubmissionDoc): SubmissionDTO {
  return {
    id: doc._id.toString(),
    problemId: doc.problemId.toString(),
    language: doc.language,
    sourceCode: doc.sourceCode,
    executionProvider: doc.executionProvider,
    status: doc.status,
    runtimeMs: doc.runtimeMs ?? undefined,
    memoryKb: doc.memoryKb ?? undefined,
    passedTestCases: doc.passedTestCases ?? undefined,
    totalTestCases: doc.totalTestCases ?? undefined,
    publicResult: doc.publicResult ?? undefined,
    createdAt: doc.createdAt.toISOString(),
  };
}

async function getUserStatusMap(
  userId: string,
  workspaceId: string,
  problemIds?: mongoose.Types.ObjectId[],
): Promise<Map<string, UserProblemStatus>> {
  const match: Record<string, unknown> = {
    userId: mongoose.Types.ObjectId.createFromHexString(userId),
    workspaceId: mongoose.Types.ObjectId.createFromHexString(workspaceId),
  };
  if (problemIds && problemIds.length > 0) {
    match.problemId = { $in: problemIds };
  }

  const rows = await SubmissionModel.aggregate<{
    _id: mongoose.Types.ObjectId;
    statuses: SubmissionStatus[];
  }>([
    { $match: match },
    { $group: { _id: '$problemId', statuses: { $addToSet: '$status' } } },
  ]);

  const map = new Map<string, UserProblemStatus>();
  for (const row of rows) {
    if (row.statuses.includes('accepted')) {
      map.set(row._id.toString(), 'solved');
    } else if (row.statuses.length > 0) {
      map.set(row._id.toString(), 'attempted');
    }
  }
  return map;
}

export async function listProblems(
  userId: string,
  workspaceId: string,
  query: ProblemQueryInput,
): Promise<{ items: ProblemSummaryDTO[]; meta: PaginationMeta }> {
  const filter: Record<string, unknown> = { status: 'published' };
  if (query.topicId) filter.topicId = query.topicId;
  if (query.learningPathId) filter.learningPathId = query.learningPathId;
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.q && query.q.length > 0) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escaped, $options: 'i' };
  }

  const docs = await ProblemModel.find(filter)
    .select('topicId learningPathId title slug difficulty supportedLanguages')
    .sort({ difficulty: 1, title: 1 })
    .lean();

  const statusMap = await getUserStatusMap(
    userId,
    workspaceId,
    docs.map((d) => d._id),
  );

  let items: ProblemSummaryDTO[] = docs.map((d) => ({
    id: d._id.toString(),
    topicId: d.topicId.toString(),
    learningPathId: d.learningPathId.toString(),
    title: d.title,
    slug: d.slug,
    difficulty: d.difficulty,
    supportedLanguages: [...d.supportedLanguages],
    userStatus: statusMap.get(d._id.toString()) ?? 'todo',
  }));

  if (query.status) {
    items = items.filter((item) => item.userStatus === query.status);
  }

  const total = items.length;
  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);

  return {
    items: paged,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProblemBySlug(
  userId: string,
  workspaceId: string,
  slug: string,
): Promise<ProblemDetailDTO> {
  // Never select hiddenTestCaseSetId or editorial in default problem detail
  const doc = await ProblemModel.findOne({ slug, status: 'published' })
    .select('-hiddenTestCaseSetId -editorial')
    .lean();
  if (!doc) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Problem '${slug}' not found`,
    });
  }

  const statusMap = await getUserStatusMap(userId, workspaceId, [doc._id]);
  const p = doc as ProblemDoc;

  return {
    id: p._id.toString(),
    topicId: p.topicId.toString(),
    learningPathId: p.learningPathId.toString(),
    title: p.title,
    slug: p.slug,
    statement: p.statement,
    difficulty: p.difficulty,
    supportedLanguages: [...p.supportedLanguages],
    constraints: [...p.constraints],
    examples: p.examples.map((e) => ({
      input: e.input,
      output: e.output,
      explanation: e.explanation ?? undefined,
    })),
    hints: p.hints
      .map((h) => ({ order: h.order, content: h.content }))
      .sort((a, b) => a.order - b.order),
    starterCode: p.starterCode.map((s) => ({ language: s.language, code: s.code })),
    userStatus: statusMap.get(p._id.toString()) ?? 'todo',
  };
}

export async function getProblemEditorial(slug: string): Promise<ProblemEditorialDTO> {
  const doc = await ProblemModel.findOne({ slug, status: 'published' })
    .select('+editorial')
    .lean();
  if (!doc || !doc.editorial) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Editorial not available for this problem',
    });
  }

  return {
    explanation: doc.editorial.explanation,
    solutions: doc.editorial.solutions.map((s) => ({
      language: s.language,
      code: s.code,
      timeComplexity: s.timeComplexity ?? undefined,
      spaceComplexity: s.spaceComplexity ?? undefined,
    })),
  };
}

export async function submitSolution(
  userId: string,
  workspaceId: string,
  problemId: string,
  input: SubmitCodeInput,
): Promise<SubmissionDTO> {
  const problem = await ProblemModel.findOne({ _id: problemId, status: 'published' })
    .select('_id topicId')
    .lean();
  if (!problem) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Problem not found' });
  }

  const testSet = await HiddenTestCaseSetModel.findOne({
    problemId: problem._id,
    language: input.language,
  }).lean();

  if (!testSet || testSet.testCases.length === 0) {
    throw new AppError({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Test suite is not configured for this problem',
    });
  }

  const provider = getExecutionProvider();
  let passed = 0;
  let finalStatus: SubmissionStatus = 'accepted';
  let publicResult = 'All test cases passed.';
  let maxRuntimeMs = 0;
  let maxMemoryKb = 0;

  for (const tc of testSet.testCases) {
    const result = await provider.run({
      language: input.language,
      sourceCode: input.sourceCode,
      stdin: tc.input,
    });

    if (result.runtimeMs && result.runtimeMs > maxRuntimeMs) maxRuntimeMs = result.runtimeMs;
    if (result.memoryKb && result.memoryKb > maxMemoryKb) maxMemoryKb = result.memoryKb;

    if (result.status !== 'completed') {
      finalStatus = result.status === 'queued' || result.status === 'processing'
        ? 'internal_error'
        : result.status;
      publicResult = tc.isHidden
        ? `Execution failed on a hidden test case (${finalStatus.replace(/_/g, ' ')}).`
        : result.stderr || result.compileOutput || `Failed with ${finalStatus.replace(/_/g, ' ')}.`;
      break;
    }

    if (normalizeOut(result.stdout) === normalizeOut(tc.expectedOutput)) {
      passed += 1;
    } else {
      finalStatus = 'wrong_answer';
      publicResult = tc.isHidden
        ? 'Wrong answer on a hidden test case.'
        : `Wrong answer on sample input "${tc.input}". Expected "${tc.expectedOutput}", got "${normalizeOut(result.stdout)}".`;
      break;
    }
  }

  const submission = await SubmissionModel.create({
    userId,
    workspaceId,
    problemId: problem._id,
    language: input.language,
    sourceCode: input.sourceCode,
    executionProvider: provider.name,
    status: finalStatus,
    runtimeMs: maxRuntimeMs || undefined,
    memoryKb: maxMemoryKb || undefined,
    passedTestCases: passed,
    totalTestCases: testSet.testCases.length,
    publicResult,
  });

  // Update server-side topic progress when accepted
  if (finalStatus === 'accepted') {
    await updateTopicProgress(userId, workspaceId, problem.topicId.toString(), {
      activities: { problems: true },
    });
  }

  return toSubmissionDTO(submission);
}

export async function getSubmissionById(
  userId: string,
  workspaceId: string,
  submissionId: string,
): Promise<SubmissionDTO> {
  const doc = await SubmissionModel.findOne({ _id: submissionId, userId, workspaceId }).lean();
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Submission not found' });
  }
  return toSubmissionDTO(doc as SubmissionDoc);
}

export async function listProblemSubmissions(
  userId: string,
  workspaceId: string,
  problemId: string,
): Promise<SubmissionDTO[]> {
  const docs = await SubmissionModel.find({ userId, workspaceId, problemId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return docs.map((d) => toSubmissionDTO(d as SubmissionDoc));
}
