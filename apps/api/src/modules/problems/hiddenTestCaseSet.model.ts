import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const testCaseSchema = new Schema(
  {
    id: { type: String, required: true },
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, default: true, required: true },
  },
  { _id: false },
);

/**
 * Separate protected collection — NEVER imported or serialized by public problem APIs.
 */
const hiddenTestCaseSetSchema = new Schema(
  {
    problemId: { type: Schema.Types.ObjectId, ref: 'Problem', required: true },
    language: { type: String, default: 'javascript', required: true },
    testCases: { type: [testCaseSchema], default: [], required: true },
    version: { type: Number, default: 1, required: true },
  },
  { timestamps: true },
);

hiddenTestCaseSetSchema.index({ problemId: 1, language: 1 }, { unique: true });

export type HiddenTestCaseSetDoc = InferSchemaType<typeof hiddenTestCaseSetSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const HiddenTestCaseSetModel: Model<HiddenTestCaseSetDoc> =
  (mongoose.models.HiddenTestCaseSet as Model<HiddenTestCaseSetDoc>) ||
  mongoose.model<HiddenTestCaseSetDoc>(
    'HiddenTestCaseSet',
    hiddenTestCaseSetSchema,
    'hiddenTestCaseSets',
  );
