import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { OAuth2Client } from 'google-auth-library'
import User from '../models/userModel.js'
import { sendMail } from '../config/mailer.js'

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

const hash = (value) => crypto.createHash('sha256').update(value).digest('hex')

// FR-1.2: 15 min access token + 7 day refresh token
const issueTokens = async (user) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m' })
  const refreshToken = jwt.sign({ id: user._id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })

  user.refreshToken = hash(refreshToken)
  user.lastLogin = new Date()
  await user.save()

  return { token, refreshToken, user }
}

// The first account on the platform becomes the Admin/Owner
const defaultRole = async () => ((await User.countDocuments()) === 0 ? 'admin' : 'creator')

// @route POST /api/auth/signup
export const signup = async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' })
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }

  try {
    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    const user = await User.create({ name, email, password, role: await defaultRole() })
    res.status(201).json(await issueTokens(user))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'All fields are required' })
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user || !(await user.matchPassword(password))) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account suspended, contact your admin' })
    }

    res.json(await issueTokens(user))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route POST /api/auth/google  body: { credential } (Google ID token)
export const googleLogin = async (req, res) => {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: req.body.credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })
    const { sub, email, name, picture } = ticket.getPayload()

    let user = await User.findOne({ email })
    if (!user) {
      user = await User.create({ name, email, googleId: sub, avatar_url: picture, role: await defaultRole() })
    } else if (!user.googleId) {
      user.googleId = sub
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account suspended, contact your admin' })
    }

    res.json(await issueTokens(user))
  } catch (err) {
    res.status(401).json({ message: 'Google sign-in failed' })
  }
}

// @route POST /api/auth/refresh  body: { refreshToken }
export const refresh = async (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) return res.status(401).json({ message: 'No refresh token' })

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
    const user = await User.findById(decoded.id).select('+refreshToken')

    if (!user || !user.isActive || user.refreshToken !== hash(refreshToken)) {
      return res.status(401).json({ message: 'Session expired, please log in again' })
    }

    res.json(await issueTokens(user))
  } catch (err) {
    res.status(401).json({ message: 'Session expired, please log in again' })
  }
}

// @route POST /api/auth/logout
export const logout = async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $unset: { refreshToken: 1 } })
  res.json({ message: 'Logged out' })
}

// @route POST /api/auth/forgot-password  body: { email }
export const forgotPassword = async (req, res) => {
  const message = 'If that email is registered, a reset link has been sent'

  try {
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase() })
    if (!user) return res.json({ message })

    const resetToken = crypto.randomBytes(32).toString('hex')
    user.resetToken = hash(resetToken)
    user.resetTokenExpires = Date.now() + 60 * 60 * 1000 // FR-1.3: 1 hour
    await user.save()

    const link = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`
    await sendMail(
      user.email,
      'Reset your Postify AI password',
      `<p>Hi ${user.name},</p><p>Click the link below to reset your password. It expires in 1 hour.</p><p><a href="${link}">${link}</a></p>`
    )

    res.json({ message })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route POST /api/auth/reset-password/:token  body: { password }
export const resetPassword = async (req, res) => {
  const { password } = req.body
  if (!password || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }

  try {
    const user = await User.findOne({
      resetToken: hash(req.params.token),
      resetTokenExpires: { $gt: Date.now() },
    })
    if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired' })

    user.password = password
    user.resetToken = undefined
    user.resetTokenExpires = undefined
    user.refreshToken = undefined // log out other sessions
    await user.save()

    res.json({ message: 'Password updated, you can now log in' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ user: req.user })
}

// @route PUT /api/auth/profile  body: { name, avatar_url }
// FR-1.4: email cannot be changed
export const updateProfile = async (req, res) => {
  const { name, avatar_url } = req.body

  if (name !== undefined && !name.trim()) {
    return res.status(400).json({ message: 'Name cannot be empty' })
  }

  try {
    if (name !== undefined) req.user.name = name.trim()
    if (avatar_url !== undefined) req.user.avatar_url = avatar_url
    await req.user.save()
    res.json({ user: req.user })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route PUT /api/auth/password  body: { currentPassword, newPassword }
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body

  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: 'New password must be at least 8 characters' })
  }

  try {
    // Google-only accounts have no password yet, so they can set one directly
    if (req.user.password && !(await req.user.matchPassword(currentPassword || ''))) {
      return res.status(400).json({ message: 'Current password is incorrect' })
    }

    req.user.password = newPassword
    await req.user.save()
    res.json({ message: 'Password changed' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}
