import express from 'express'
import {
  optimizeCaption,
  optimizeHashtags,
  enhanceKeywords,
  analyzeContent,
} from '../controllers/optimizeController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

router.post('/caption', protect, canCreate, optimizeCaption)
router.post('/hashtags', protect, canCreate, optimizeHashtags)
router.post('/keywords', protect, canCreate, enhanceKeywords)
router.post('/analyze', protect, canCreate, analyzeContent)

export default router