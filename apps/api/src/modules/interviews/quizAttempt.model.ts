import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const responseSchema = new Schema(
  {
    questionId: { type: Schema.Types.ObjectId, ref: 'InterviewQuestion', required: true },
    selectedOption: { type: String },
    isCorrect: { type: Boolean },
  },
  { _id: false },
);

const quizAttemptSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    questionIds: { type: [Schema.Types.ObjectId], ref: 'InterviewQuestion', required: true },
    responses: { type: [responseSchema], default: [] },
    score: { type: Number },
    maxScore: { type: Number, required: true },
    timeLimitSeconds: { type: Number },
    startedAt: { type: Date, default: () => new Date(), required: true },
    expiresAt: { type: Date },
    completedAt: { type: Date },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'abandoned'],
      default: 'in_progress',
      required: true,
    },
  },
  { timestamps: true },
);

quizAttemptSchema.index({ userId: 1, workspaceId: 1, createdAt: -1 });

export type QuizAttemptDoc = InferSchemaType<typeof quizAttemptSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const QuizAttemptModel: Model<QuizAttemptDoc> =
  (mongoose.models.QuizAttempt as Model<QuizAttemptDoc>) ||
  mongoose.model<QuizAttemptDoc>('QuizAttempt', quizAttemptSchema, 'quizAttempts');
