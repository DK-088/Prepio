import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const topicSchema = new Schema(
  {
    moduleId: { type: Schema.Types.ObjectId, ref: 'Module', required: true },
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath', required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    summary: { type: String, trim: true, maxlength: 1000 },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
      required: true,
    },
    sequence: { type: Number, required: true, min: 1 },
    estimatedMinutes: { type: Number, min: 1 },
    prerequisiteTopicIds: { type: [Schema.Types.ObjectId], ref: 'Topic', default: [] },
    learningObjectives: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      required: true,
    },
  },
  { timestamps: true },
);

topicSchema.index({ moduleId: 1, slug: 1 }, { unique: true });
topicSchema.index({ learningPathId: 1, slug: 1 }, { unique: true });
topicSchema.index({ moduleId: 1, sequence: 1 });

export type TopicDoc = InferSchemaType<typeof topicSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const TopicModel: Model<TopicDoc> =
  (mongoose.models.Topic as Model<TopicDoc>) ||
  mongoose.model<TopicDoc>('Topic', topicSchema, 'topics');
