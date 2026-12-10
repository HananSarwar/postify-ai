import mongoose from 'mongoose'
import { PLATFORMS } from './briefModel.js'

// Every generation result (captions, design or video script) is saved here
const contentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  briefId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brief', default: null },
  type: { type: String, enum: ['caption', 'design', 'script'], required: true },
  platform: { type: String, enum: PLATFORMS, required: true },
  topic: { type: String, required: true, trim: true },
  output: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true })

export default mongoose.model('Content', contentSchema)
