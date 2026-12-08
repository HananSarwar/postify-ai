import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

export const ROLES = ['admin', 'creator', 'reviewer', 'viewer']

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  // Not required for Google sign-in users
  password: {
    type: String,
    minlength: [8, 'Password must be at least 8 characters'],
  },
  googleId: { type: String },
  role: {
    type: String,
    enum: ROLES,
    default: 'creator',
  },
  avatar_url: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },

  // Stored as sha256 hashes, never the raw token
  refreshToken: { type: String, select: false },
  resetToken: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 10)
  next()
})

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false
  return bcrypt.compare(enteredPassword, this.password)
}

// Hide secrets whenever a user is sent as JSON
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password
    delete ret.refreshToken
    delete ret.resetToken
    delete ret.resetTokenExpires
    delete ret.__v
    return ret
  },
})

export default mongoose.model('User', userSchema)
