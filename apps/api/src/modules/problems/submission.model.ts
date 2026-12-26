import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const submissionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    problemId: { type: Schema.Types.ObjectId, ref: 'Problem', required: true },
    language: { type: String, default: 'javascript', required: true },
    sourceCode: { type: String, required: true },
    executionProvider: { type: String, required: true },
    providerSubmissionId: { type: String },
    status: {
      type: String,
      enum: [
        'queued',
        'processing',
        'accepted',
        'wrong_answer',
        'runtime_error',
        'time_limit_exceeded',
        'compile_error',
        'internal_error',
      ],
      default: 'queued',
      required: true,
    },
    runtimeMs: { type: Number },
    memoryKb: { type: Number },
    passedTestCases: { type: Number },
    totalTestCases: { type: Number },
    publicResult: { type: String },
  },
  { timestamps: true },
);

submissionSchema.index({ userId: 1, problemId: 1, createdAt: -1 });
submissionSchema.index({ userId: 1, workspaceId: 1, createdAt: -1 });
submissionSchema.index({ providerSubmissionId: 1 }, { sparse: true });

export type SubmissionDoc = InferSchemaType<typeof submissionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const SubmissionModel: Model<SubmissionDoc> =
  (mongoose.models.Submission as Model<SubmissionDoc>) ||
  mongoose.model<SubmissionDoc>('Submission', submissionSchema, 'submissions');
