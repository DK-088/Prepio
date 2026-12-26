import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const contentBlockSchema = new Schema(
  {
    type: { type: String, required: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false },
);

const lessonSchema = new Schema(
  {
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    sequence: { type: Number, required: true, min: 1 },
    lessonType: {
      type: String,
      enum: ['concept', 'example', 'exercise', 'summary'],
      default: 'concept',
      required: true,
    },
    contentBlocks: { type: [contentBlockSchema], default: [] },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      required: true,
    },
  },
  { timestamps: true },
);

lessonSchema.index({ topicId: 1, slug: 1 }, { unique: true });
lessonSchema.index({ topicId: 1, sequence: 1 });

export type LessonDoc = InferSchemaType<typeof lessonSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const LessonModel: Model<LessonDoc> =
  (mongoose.models.Lesson as Model<LessonDoc>) ||
  mongoose.model<LessonDoc>('Lesson', lessonSchema, 'lessons');
