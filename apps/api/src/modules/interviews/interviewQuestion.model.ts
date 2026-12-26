import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const optionSchema = new Schema(
  {
    label: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false },
);

const interviewQuestionSchema = new Schema(
  {
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    question: { type: String, required: true, trim: true, maxlength: 1000 },
    questionType: {
      type: String,
      enum: ['technical', 'behavioral', 'mcq', 'coding'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
      required: true,
    },
    answer: { type: String, select: false },
    explanation: { type: String, select: false },
    options: { type: [optionSchema], default: undefined },
    correctOption: { type: String, select: false },
    status: { type: String, enum: ['draft', 'published'], default: 'published', required: true },
  },
  { timestamps: true },
);

interviewQuestionSchema.index({ learningPathId: 1, topicId: 1, questionType: 1, difficulty: 1, status: 1 });
interviewQuestionSchema.index({ question: 1 }, { unique: true });

export type InterviewQuestionDoc = InferSchemaType<typeof interviewQuestionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const InterviewQuestionModel: Model<InterviewQuestionDoc> =
  (mongoose.models.InterviewQuestion as Model<InterviewQuestionDoc>) ||
  mongoose.model<InterviewQuestionDoc>(
    'InterviewQuestion',
    interviewQuestionSchema,
    'interviewQuestions',
  );
