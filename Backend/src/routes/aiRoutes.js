import express from 'express'
import {
  generateCaptions,
  generateDesign,
  generateScript,
  getHistory,
} from '../controllers/aiController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

router.post('/generate', protect, canCreate, generateCaptions)
router.post('/design', protect, canCreate, generateDesign)
router.post('/video-script', protect, canCreate, generateScript)
router.get('/history', protect, getHistory)

export default router
