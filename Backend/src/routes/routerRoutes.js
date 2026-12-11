import express from 'express'
import { classifyTask, getStats, runBenchmark } from '../controllers/routerController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

// the router page is an admin tool, so every route needs an admin
router.use(protect, allowRoles('admin'))

router.post('/classify', classifyTask)
router.get('/stats', getStats)
router.post('/benchmark', runBenchmark)

export default router
