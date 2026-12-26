import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const exampleSchema = new Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String },
  },
  { _id: false },
);

const hintSchema = new Schema(
  {
    order: { type: Number, required: true },
    content: { type: String, required: true },
  },
  { _id: false },
);

const starterCodeSchema = new Schema(
  {
    language: { type: String, required: true },
    code: { type: String, required: true },
  },
  { _id: false },
);

const solutionSchema = new Schema(
  {
    language: { type: String, required: true },
    code: { type: String, required: true },
    timeComplexity: { type: String },
    spaceComplexity: { type: String },
  },
  { _id: false },
);

const problemSchema = new Schema(
  {
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath', required: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    statement: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
      required: true,
    },
    supportedLanguages: { type: [String], default: ['javascript'], required: true },
    constraints: { type: [String], default: [] },
    examples: { type: [exampleSchema], default: [] },
    hints: { type: [hintSchema], default: [] },
    starterCode: { type: [starterCodeSchema], default: [] },
    hiddenTestCaseSetId: { type: Schema.Types.ObjectId, ref: 'HiddenTestCaseSet', select: false },
    editorial: {
      type: new Schema(
        {
          explanation: { type: String, required: true },
          solutions: { type: [solutionSchema], default: [] },
        },
        { _id: false },
      ),
      select: false,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      required: true,
    },
  },
  { timestamps: true },
);

problemSchema.index({ topicId: 1, difficulty: 1, status: 1 });
problemSchema.index({ learningPathId: 1, difficulty: 1, status: 1 });

export type ProblemDoc = InferSchemaType<typeof problemSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ProblemModel: Model<ProblemDoc> =
  (mongoose.models.Problem as Model<ProblemDoc>) ||
  mongoose.model<ProblemDoc>('Problem', problemSchema, 'problems');
