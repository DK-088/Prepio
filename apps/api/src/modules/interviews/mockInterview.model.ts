import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const mockInterviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    interviewType: {
      type: String,
      enum: ['dsa', 'system_design', 'frontend', 'backend', 'behavioral'],
      required: true,
    },
    scheduledAt: { type: Date },
    durationMinutes: { type: Number, min: 10, max: 240 },
    selfRating: { type: Number, min: 1, max: 5 },
    strengths: { type: String, trim: true, maxlength: 1000 },
    areasToImprove: { type: String, trim: true, maxlength: 1000 },
    notes: { type: String, trim: true, maxlength: 1500 },
    status: {
      type: String,
      enum: ['planned', 'completed', 'cancelled'],
      default: 'planned',
      required: true,
    },
  },
  { timestamps: true },
);

mockInterviewSchema.index({ userId: 1, workspaceId: 1, createdAt: -1 });

export type MockInterviewDoc = InferSchemaType<typeof mockInterviewSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const MockInterviewModel: Model<MockInterviewDoc> =
  (mongoose.models.MockInterview as Model<MockInterviewDoc>) ||
  mongoose.model<MockInterviewDoc>('MockInterview', mockInterviewSchema, 'mockInterviews');
