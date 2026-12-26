import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const studySessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    calendarTaskId: { type: Schema.Types.ObjectId, ref: 'CalendarTask' },
    startedAt: { type: Date, default: () => new Date(), required: true },
    endedAt: { type: Date },
    durationMinutes: { type: Number, min: 0 },
    notes: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['active', 'completed', 'discarded'],
      default: 'active',
      required: true,
    },
  },
  { timestamps: true },
);

// Prevent multiple active study sessions for the same user
studySessionSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { status: 'active' } },
);
studySessionSchema.index({ userId: 1, startedAt: -1 });
studySessionSchema.index({ userId: 1, calendarTaskId: 1 });

export type StudySessionDoc = InferSchemaType<typeof studySessionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const StudySessionModel: Model<StudySessionDoc> =
  (mongoose.models.StudySession as Model<StudySessionDoc>) ||
  mongoose.model<StudySessionDoc>('StudySession', studySessionSchema, 'studySessions');
