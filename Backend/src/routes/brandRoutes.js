import express from 'express'
import { saveBrand, getBrand, updateBrand } from '../controllers/brandController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

router.post('/save', protect, canCreate, saveBrand)
router.get('/get', protect, getBrand)
router.put('/update', protect, canCreate, updateBrand)

export default router