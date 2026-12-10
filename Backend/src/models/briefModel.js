import mongoose from 'mongoose'

export const PLATFORMS = ['linkedin', 'instagram', 'facebook', 'twitter']
export const TONES = ['formal', 'casual', 'witty', 'inspirational']
export const GOALS = ['awareness', 'engagement', 'sales', 'traffic']

// FE-1: a saved content brief, reused every time the user generates
const briefSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  topic: { type: String, required: true, trim: true, maxlength: 500 },
  platform: { type: String, enum: PLATFORMS, required: true },
  tone: { type: String, enum: TONES, default: 'casual' },
  goal: { type: String, enum: GOALS, default: 'engagement' },
  audience: { type: String, trim: true, maxlength: 200, default: '' },
  keyPoints: { type: String, trim: true, maxlength: 1000, default: '' },
  cta: { type: String, trim: true, maxlength: 200, default: '' },
  language: { type: String, trim: true, maxlength: 30, default: 'English' },
}, { timestamps: true })

export default mongoose.model('Brief', briefSchema)
