import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const revisionHistorySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    revisionTaskId: { type: Schema.Types.ObjectId, ref: 'RevisionTask', required: true },
    difficultyRating: {
      type: String,
      enum: ['difficult', 'medium', 'easy', 'very_easy'],
      required: true,
    },
    completedAt: { type: Date, default: () => new Date(), required: true },
    nextDueAt: { type: Date },
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

revisionHistorySchema.index({ userId: 1, revisionTaskId: 1, completedAt: -1 });

export type RevisionHistoryDoc = InferSchemaType<typeof revisionHistorySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const RevisionHistoryModel: Model<RevisionHistoryDoc> =
  (mongoose.models.RevisionHistory as Model<RevisionHistoryDoc>) ||
  mongoose.model<RevisionHistoryDoc>(
    'RevisionHistory',
    revisionHistorySchema,
    'revisionHistory',
  );
