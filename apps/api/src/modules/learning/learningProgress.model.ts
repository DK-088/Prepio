import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const activitiesSchema = new Schema(
  {
    concept: { type: Boolean, default: false, required: true },
    examples: { type: Boolean, default: false, required: true },
    coding: { type: Boolean, default: false, required: true },
    problems: { type: Boolean, default: false, required: true },
    notes: { type: Boolean, default: false, required: true },
    revision: { type: Boolean, default: false, required: true },
  },
  { _id: false },
);

const learningProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath', required: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
      required: true,
    },
    activities: { type: activitiesSchema, default: () => ({}), required: true },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100, required: true },
    startedAt: { type: Date },
    completedAt: { type: Date },
    lastStudiedAt: { type: Date },
  },
  { timestamps: true },
);

learningProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true });
learningProgressSchema.index({ userId: 1, workspaceId: 1, status: 1 });
learningProgressSchema.index({ userId: 1, learningPathId: 1 });

export type LearningProgressDoc = InferSchemaType<typeof learningProgressSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const LearningProgressModel: Model<LearningProgressDoc> =
  (mongoose.models.LearningProgress as Model<LearningProgressDoc>) ||
  mongoose.model<LearningProgressDoc>(
    'LearningProgress',
    learningProgressSchema,
    'learningProgress',
  );
