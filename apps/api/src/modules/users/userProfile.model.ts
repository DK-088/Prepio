import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const preferencesSchema = new Schema(
  {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system',
      required: true,
    },
    colorPalette: {
      type: String,
      enum: [
        'forest-green',
        'midnight-blue',
        'royal-purple',
        'ocean-teal',
        'slate-blue',
        'burgundy-rose',
        'indigo-electric',
        'charcoal-lime',
        'deep-navy-orange',
        'graphite-cyan',
        'coffee-gold',
        'deep-violet-pink',
        'emerald-mint',
      ],
      default: 'forest-green',
      required: true,
    },
    dailyStudyGoalMinutes: {
      type: Number,
      default: 90,
      min: 10,
      max: 720,
      required: true,
    },
    preferredStudyDays: {
      type: [Number],
      default: [1, 2, 3, 4, 5],
    },
    preferredStudyStart: { type: String },
    preferredStudyEnd: { type: String },
  },
  { _id: false },
);

const userProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    displayName: { type: String, trim: true, maxlength: 80 },
    avatarUrl: { type: String, trim: true },
    timezone: { type: String, default: 'Asia/Kolkata', required: true },
    preferences: { type: preferencesSchema, default: () => ({}) },
  },
  { timestamps: true },
);

export type UserProfileDoc = InferSchemaType<typeof userProfileSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const UserProfileModel: Model<UserProfileDoc> =
  (mongoose.models.UserProfile as Model<UserProfileDoc>) ||
  mongoose.model<UserProfileDoc>('UserProfile', userProfileSchema, 'userProfiles');
