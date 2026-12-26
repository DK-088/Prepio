import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const moduleSchema = new Schema(
  {
    learningPathId: { type: Schema.Types.ObjectId, ref: 'LearningPath', required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 1000 },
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

moduleSchema.index({ learningPathId: 1, slug: 1 }, { unique: true });
moduleSchema.index({ learningPathId: 1, sequence: 1 });

export type ModuleDoc = InferSchemaType<typeof moduleSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ModuleModel: Model<ModuleDoc> =
  (mongoose.models.Module as Model<ModuleDoc>) ||
  mongoose.model<ModuleDoc>('Module', moduleSchema, 'modules');
