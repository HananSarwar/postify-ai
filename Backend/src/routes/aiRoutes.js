import express from 'express'
import {
  generateCaption,
  generateHashtags,
  optimizeTone,
  getHistory,
} from '../controllers/aiController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

router.post('/generate-caption', protect, canCreate, generateCaption)
router.post('/generate-hashtags', protect, canCreate, generateHashtags)
router.post('/optimize-tone', protect, canCreate, optimizeTone)
router.get('/history', protect, getHistory)

export default router