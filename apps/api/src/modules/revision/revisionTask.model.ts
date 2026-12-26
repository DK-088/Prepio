import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const revisionTaskSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    problemId: { type: Schema.Types.ObjectId, ref: 'Problem' },
    sourceProgressId: { type: Schema.Types.ObjectId, ref: 'LearningProgress' },
    dueAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'completed', 'skipped'],
      default: 'pending',
      required: true,
    },
    intervalDays: { type: Number, default: 1, min: 1, required: true },
    repetitionCount: { type: Number, default: 0, min: 0, required: true },
  },
  { timestamps: true },
);

revisionTaskSchema.index({ userId: 1, workspaceId: 1, status: 1, dueAt: 1 });
revisionTaskSchema.index({ userId: 1, topicId: 1, dueAt: 1 });
revisionTaskSchema.index(
  { userId: 1, topicId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending', topicId: { $type: 'objectId' } },
  },
);

export type RevisionTaskDoc = InferSchemaType<typeof revisionTaskSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const RevisionTaskModel: Model<RevisionTaskDoc> =
  (mongoose.models.RevisionTask as Model<RevisionTaskDoc>) ||
  mongoose.model<RevisionTaskDoc>('RevisionTask', revisionTaskSchema, 'revisionTasks');
