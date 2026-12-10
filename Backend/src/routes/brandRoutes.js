import express from 'express'
import { saveBrand, getBrand, updateBrand, uploadLogo } from '../controllers/brandController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'
import { imageUpload } from '../middleware/uploadMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

router.post('/save', protect, canCreate, saveBrand)
router.get('/get', protect, getBrand)
router.put('/update', protect, canCreate, updateBrand)
router.post('/logo', protect, canCreate, imageUpload(2), uploadLogo)

export default router