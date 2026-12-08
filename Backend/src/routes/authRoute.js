import express from 'express'
import rateLimit from 'express-rate-limit'
import {
  signup, login, googleLogin, refresh, logout,
  forgotPassword, resetPassword, getMe, updateProfile, changePassword,
} from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// SEC-5: 20 requests per minute on unauthenticated routes
const publicLimit = rateLimit({ windowMs: 60 * 1000, limit: 20 })

router.post('/signup', publicLimit, signup)
router.post('/login', publicLimit, login)
router.post('/google', publicLimit, googleLogin)
router.post('/refresh', publicLimit, refresh)
router.post('/forgot-password', publicLimit, forgotPassword)
router.post('/reset-password/:token', publicLimit, resetPassword)

router.post('/logout', protect, logout)
router.get('/me', protect, getMe)
router.put('/profile', protect, updateProfile)
router.put('/password', protect, changePassword)

export default router
