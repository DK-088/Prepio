import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const learningEnrollmentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath', required: true },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed', 'archived'],
      default: 'active',
      required: true,
    },
    startedAt: { type: Date, default: () => new Date(), required: true },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

learningEnrollmentSchema.index({ userId: 1, learningPathId: 1 }, { unique: true });
learningEnrollmentSchema.index({ workspaceId: 1, userId: 1, status: 1 });

export type LearningEnrollmentDoc = InferSchemaType<typeof learningEnrollmentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const LearningEnrollmentModel: Model<LearningEnrollmentDoc> =
  (mongoose.models.LearningEnrollment as Model<LearningEnrollmentDoc>) ||
  mongoose.model<LearningEnrollmentDoc>(
    'LearningEnrollment',
    learningEnrollmentSchema,
    'learningEnrollments',
  );
