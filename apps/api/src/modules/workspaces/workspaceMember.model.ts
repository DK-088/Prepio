import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const workspaceMemberSchema = new Schema(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member'],
      default: 'owner',
      required: true,
    },
    joinedAt: { type: Date, default: () => new Date(), required: true },
  },
  { timestamps: false },
);

workspaceMemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });

export type WorkspaceMemberDoc = InferSchemaType<typeof workspaceMemberSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const WorkspaceMemberModel: Model<WorkspaceMemberDoc> =
  (mongoose.models.WorkspaceMember as Model<WorkspaceMemberDoc>) ||
  mongoose.model<WorkspaceMemberDoc>(
    'WorkspaceMember',
    workspaceMemberSchema,
    'workspaceMembers',
  );
