import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const codeRunSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    language: { type: String, enum: ['javascript'], default: 'javascript', required: true },
    sourceCode: { type: String, required: true },
    stdin: { type: String },
    executionProvider: { type: String, required: true },
    providerRunId: { type: String },
    status: {
      type: String,
      enum: [
        'queued',
        'processing',
        'completed',
        'runtime_error',
        'time_limit_exceeded',
        'compile_error',
        'internal_error',
      ],
      default: 'queued',
      required: true,
    },
    stdout: { type: String },
    stderr: { type: String },
    compileOutput: { type: String },
    exitCode: { type: Number },
    runtimeMs: { type: Number },
    memoryKb: { type: Number },
    truncated: { type: Boolean, default: false },
    simulated: { type: Boolean, default: false },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      required: true,
    },
  },
  { timestamps: true },
);

codeRunSchema.index({ userId: 1, createdAt: -1 });
codeRunSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type CodeRunDoc = InferSchemaType<typeof codeRunSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CodeRunModel: Model<CodeRunDoc> =
  (mongoose.models.CodeRun as Model<CodeRunDoc>) ||
  mongoose.model<CodeRunDoc>('CodeRun', codeRunSchema, 'codeRuns');
