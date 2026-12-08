import express from 'express'
import {
  connectPlatform,
  linkedinCallback,
  facebookCallback,
  twitterCallback,
  getConnectedAccounts,
  disconnectAccount,
} from '../controllers/socialController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const canCreate = allowRoles('admin', 'creator')

const router = express.Router()

// Returns the platform login URL; the frontend then redirects to it
router.get('/connect/:platform', protect, canCreate, connectPlatform)

// Platforms redirect back here after the user approves (no login token; checked by state)
router.get('/linkedin/callback', linkedinCallback)
router.get('/facebook/callback', facebookCallback)
router.get('/twitter/callback', twitterCallback)

router.get('/accounts', protect, getConnectedAccounts)
router.delete('/disconnect/:platform', protect, canCreate, ...disconnectAccount)

export default router
