import mongoose from 'mongoose'

// FE-3: one row for every call the router makes to a model
const aiLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  task: { type: String, required: true },
  level: { type: String, enum: ['simple', 'complex'], required: true },
  reason: { type: String, default: '' },
  mode: { type: String, enum: ['hybrid', 'local', 'cloud'], default: 'hybrid' },
  tier: { type: String, enum: ['local', 'cloud'], required: true },
  model: { type: String, required: true },
  outcome: { type: String, enum: ['ok', 'low_quality', 'error'], required: true },
  escalated: { type: Boolean, default: false },
  error: { type: String, default: '' },
  tokensIn: { type: Number, default: 0 },
  tokensOut: { type: Number, default: 0 },
  cost: { type: Number, default: 0 },
  latencyMs: { type: Number, default: 0 },
  benchmark: { type: String, default: '' },
}, { timestamps: true })

export default mongoose.model('AiLog', aiLogSchema)
