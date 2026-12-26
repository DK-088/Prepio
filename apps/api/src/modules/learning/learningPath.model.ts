import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const learningPathSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    icon: { type: String, trim: true, maxlength: 60 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'all'],
      default: 'all',
      required: true,
    },
    defaultLanguage: { type: String, trim: true, maxlength: 40 },
    estimatedHours: { type: Number, min: 1 },
    sequence: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      required: true,
    },
  },
  { timestamps: true },
);

learningPathSchema.index({ status: 1, sequence: 1 });

export type LearningPathDoc = InferSchemaType<typeof learningPathSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const LearningPathModel: Model<LearningPathDoc> =
  (mongoose.models.LearningPath as Model<LearningPathDoc>) ||
  mongoose.model<LearningPathDoc>('LearningPath', learningPathSchema, 'learningPaths');
