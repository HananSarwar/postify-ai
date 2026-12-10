import express from 'express'
import { createBrief, getBriefs, updateBrief, deleteBrief } from '../controllers/briefController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const canCreate = allowRoles('admin', 'creator')
const router = express.Router()

router.get('/', protect, getBriefs)
router.post('/', protect, canCreate, createBrief)
router.put('/:id', protect, canCreate, updateBrief)
router.delete('/:id', protect, canCreate, deleteBrief)
export default router
