import express from 'express'
import { optimize, resize } from '../controllers/optimizeController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'
import { imageUpload } from '../middleware/uploadMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

router.post('/text', protect, canCreate, optimize)
router.post('/image', protect, canCreate, imageUpload(10), resize)

export default router
