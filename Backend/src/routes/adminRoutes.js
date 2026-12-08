import express from 'express'
import { getUsers, updateUser } from '../controllers/adminController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect, allowRoles('admin'))

router.get('/users', getUsers)
router.put('/users/:id', updateUser)

export default router
