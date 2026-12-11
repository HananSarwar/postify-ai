import express from 'express'
import rateLimit from 'express-rate-limit'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()

import authRoutes from './routes/authRoute.js'
import socialRoutes from './routes/socialRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import brandRoutes from './routes/brandRoutes.js'
import optimizeRoutes from './routes/optimizeRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import briefRoutes from './routes/briefRoutes.js'
import routerRoutes from './routes/routerRoutes.js'

const app = express()

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}))
app.use(express.json())

// Uploaded files (brand logos) are served from Backend/uploads
app.use('/uploads', express.static('uploads'))

// SEC-5: 100 requests per minute per client on the API.
// API_RATE_LIMIT in .env can raise it while running the full Playwright suite on your own machine.
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: Number(process.env.API_RATE_LIMIT) || 100 }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/social', socialRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/brand', brandRoutes)
app.use('/api/optimize', optimizeRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/briefs', briefRoutes)
app.use('/api/router', routerRoutes)

// Health check
app.get('/', (req, res) => res.send('Postify AI Server is running'))

export default app