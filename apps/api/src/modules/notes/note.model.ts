import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const noteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    notebookId: { type: Schema.Types.ObjectId, ref: 'Notebook', required: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: Schema.Types.Mixed, required: true },
    plainText: { type: String, default: '' },
    tags: { type: [String], default: [] },
    isFavorite: { type: Boolean, default: false, required: true },
    version: { type: Number, default: 1, min: 1, required: true },
  },
  { timestamps: true },
);

noteSchema.index({ userId: 1, workspaceId: 1, updatedAt: -1 });
noteSchema.index({ userId: 1, notebookId: 1, updatedAt: -1 });
noteSchema.index({ userId: 1, topicId: 1 });
noteSchema.index({ title: 'text', plainText: 'text', tags: 'text' });

export type NoteDoc = InferSchemaType<typeof noteSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NoteModel: Model<NoteDoc> =
  (mongoose.models.Note as Model<NoteDoc>) ||
  mongoose.model<NoteDoc>('Note', noteSchema, 'notes');
