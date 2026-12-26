import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const codeSnippetSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    language: { type: String, enum: ['javascript'], default: 'javascript', required: true },
    sourceCode: { type: String, required: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    problemId: { type: Schema.Types.ObjectId, ref: 'Problem' },
  },
  { timestamps: true },
);

codeSnippetSchema.index({ userId: 1, workspaceId: 1, updatedAt: -1 });
codeSnippetSchema.index({ userId: 1, topicId: 1 });

export type CodeSnippetDoc = InferSchemaType<typeof codeSnippetSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CodeSnippetModel: Model<CodeSnippetDoc> =
  (mongoose.models.CodeSnippet as Model<CodeSnippetDoc>) ||
  mongoose.model<CodeSnippetDoc>('CodeSnippet', codeSnippetSchema, 'codeSnippets');
