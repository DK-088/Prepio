import type { CodeRunDTO, CodeSnippetDTO, PaginationMeta } from '@preppilot/shared-types';
import type {
  CreateSnippetInput,
  RunCodeInput,
  SnippetsQueryInput,
  UpdateSnippetInput,
} from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { getExecutionProvider } from '../../services/execution/executionFactory.js';
import { CodeRunModel, type CodeRunDoc } from './codeRun.model.js';
import { CodeSnippetModel, type CodeSnippetDoc } from './codeSnippet.model.js';

function toCodeRunDTO(doc: CodeRunDoc): CodeRunDTO {
  return {
    id: doc._id.toString(),
    language: doc.language,
    executionProvider: doc.executionProvider,
    status: doc.status,
    stdout: doc.stdout ?? undefined,
    stderr: doc.stderr ?? undefined,
    compileOutput: doc.compileOutput ?? undefined,
    exitCode: doc.exitCode ?? undefined,
    runtimeMs: doc.runtimeMs ?? undefined,
    memoryKb: doc.memoryKb ?? undefined,
    truncated: Boolean(doc.truncated),
    simulated: Boolean(doc.simulated),
    createdAt: doc.createdAt.toISOString(),
  };
}

function toSnippetDTO(doc: CodeSnippetDoc): CodeSnippetDTO {
  return {
    id: doc._id.toString(),
    title: doc.title,
    language: doc.language,
    sourceCode: doc.sourceCode,
    topicId: doc.topicId?.toString(),
    problemId: doc.problemId?.toString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function executeCustomCode(
  userId: string,
  workspaceId: string,
  input: RunCodeInput,
): Promise<CodeRunDTO> {
  const provider = getExecutionProvider();
  const result = await provider.run({
    language: input.language,
    sourceCode: input.sourceCode,
    stdin: input.stdin,
  });

  const doc = await CodeRunModel.create({
    userId,
    workspaceId,
    language: input.language,
    sourceCode: input.sourceCode,
    stdin: input.stdin,
    executionProvider: result.providerName,
    providerRunId: result.providerRunId,
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    compileOutput: result.compileOutput,
    exitCode: result.exitCode,
    runtimeMs: result.runtimeMs,
    memoryKb: result.memoryKb,
    truncated: result.truncated ?? false,
    simulated: result.simulated ?? false,
  });

  return toCodeRunDTO(doc);
}

export async function getCodeRunById(
  userId: string,
  workspaceId: string,
  runId: string,
): Promise<CodeRunDTO> {
  const doc = await CodeRunModel.findOne({ _id: runId, userId, workspaceId });
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Code run not found' });
  }

  if ((doc.status === 'queued' || doc.status === 'processing') && doc.providerRunId) {
    const provider = getExecutionProvider();
    const result = await provider.getStatus(doc.providerRunId);
    doc.status = result.status;
    doc.stdout = result.stdout;
    doc.stderr = result.stderr;
    doc.compileOutput = result.compileOutput;
    doc.exitCode = result.exitCode;
    doc.runtimeMs = result.runtimeMs;
    doc.memoryKb = result.memoryKb;
    doc.truncated = result.truncated ?? false;
    await doc.save();
  }

  return toCodeRunDTO(doc);
}

export async function listSnippets(
  userId: string,
  workspaceId: string,
  query: SnippetsQueryInput,
): Promise<{ items: CodeSnippetDTO[]; meta: PaginationMeta }> {
  const filter: Record<string, unknown> = { userId, workspaceId };
  if (query.topicId) filter.topicId = query.topicId;
  if (query.language) filter.language = query.language;

  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    CodeSnippetModel.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    CodeSnippetModel.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => toSnippetDTO(doc as CodeSnippetDoc)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function createSnippet(
  userId: string,
  workspaceId: string,
  input: CreateSnippetInput,
): Promise<CodeSnippetDTO> {
  const doc = await CodeSnippetModel.create({
    userId,
    workspaceId,
    title: input.title,
    language: input.language,
    sourceCode: input.sourceCode,
    topicId: input.topicId,
    problemId: input.problemId,
  });
  return toSnippetDTO(doc);
}

export async function updateSnippet(
  userId: string,
  workspaceId: string,
  snippetId: string,
  input: UpdateSnippetInput,
): Promise<CodeSnippetDTO> {
  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, string> = {};

  if (input.title !== undefined) setFields.title = input.title;
  if (input.sourceCode !== undefined) setFields.sourceCode = input.sourceCode;
  if (input.topicId === null) {
    unsetFields.topicId = '';
  } else if (input.topicId !== undefined) {
    setFields.topicId = input.topicId;
  }

  const doc = await CodeSnippetModel.findOneAndUpdate(
    { _id: snippetId, userId, workspaceId },
    {
      ...(Object.keys(setFields).length > 0 ? { $set: setFields } : {}),
      ...(Object.keys(unsetFields).length > 0 ? { $unset: unsetFields } : {}),
    },
    { new: true },
  );

  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Snippet not found' });
  }
  return toSnippetDTO(doc);
}

export async function deleteSnippet(
  userId: string,
  workspaceId: string,
  snippetId: string,
): Promise<void> {
  const result = await CodeSnippetModel.deleteOne({ _id: snippetId, userId, workspaceId });
  if (result.deletedCount === 0) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Snippet not found' });
  }
}
