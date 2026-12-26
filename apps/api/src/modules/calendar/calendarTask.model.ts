import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const calendarTaskSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 1000 },
    taskType: {
      type: String,
      enum: ['learn', 'read', 'coding', 'notes', 'revision', 'mock_interview', 'custom'],
      default: 'learn',
      required: true,
    },
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    problemId: { type: Schema.Types.ObjectId, ref: 'Problem' },
    scheduledStart: { type: Date, required: true },
    scheduledEnd: { type: Date },
    estimatedMinutes: { type: Number, default: 45, min: 5, max: 720, required: true },
    actualMinutes: { type: Number, default: 0, min: 0, required: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      required: true,
    },
    completedAt: { type: Date },
    clientRequestId: { type: String, trim: true, maxlength: 120 },
  },
  { timestamps: true },
);

calendarTaskSchema.index({ userId: 1, workspaceId: 1, scheduledStart: 1 });
calendarTaskSchema.index({ userId: 1, status: 1, scheduledStart: 1 });
calendarTaskSchema.index({ userId: 1, topicId: 1 });
calendarTaskSchema.index(
  { userId: 1, clientRequestId: 1 },
  {
    unique: true,
    partialFilterExpression: { clientRequestId: { $type: 'string' } },
  },
);

export type CalendarTaskDoc = InferSchemaType<typeof calendarTaskSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CalendarTaskModel: Model<CalendarTaskDoc> =
  (mongoose.models.CalendarTask as Model<CalendarTaskDoc>) ||
  mongoose.model<CalendarTaskDoc>('CalendarTask', calendarTaskSchema, 'calendarTasks');
