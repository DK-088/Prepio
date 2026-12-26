import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const notebookSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath' },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

notebookSchema.index({ userId: 1, workspaceId: 1, updatedAt: -1 });

export type NotebookDoc = InferSchemaType<typeof notebookSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NotebookModel: Model<NotebookDoc> =
  (mongoose.models.Notebook as Model<NotebookDoc>) ||
  mongoose.model<NotebookDoc>('Notebook', notebookSchema, 'notebooks');
