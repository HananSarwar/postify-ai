import axios from 'axios'
import crypto from 'crypto'
import { param, validationResult } from 'express-validator'
import linkedinConfig from '../config/linkedin.js'
import platforms from '../config/platforms.js'
import SocialAccount from '../models/socialModel.js'

const PLATFORMS = ['linkedin', 'facebook', 'instagram', 'twitter']

//  OAuth state 
// A random one-time value sent to the platform and checked on the way back.
// It maps to the user server-side, so the login token never goes in a URL.
const pending = new Map()

const createState = (data) => {
  const state = crypto.randomBytes(24).toString('hex')
  pending.set(state, { ...data, expires: Date.now() + 10 * 60 * 1000 })
  return state
}

const takeState = (state, flow) => {
  const data = pending.get(state)
  pending.delete(state)
  if (!data || data.flow !== flow || data.expires < Date.now()) return null
  return data
}

const backToApp = (res, platform, status, reason = '') => {
  const query = new URLSearchParams({ platform, status, ...(reason && { reason }) })
  res.redirect(`${process.env.FRONTEND_URL}/connected?${query}`)
}

// Create or update the user's account for a platform (tokens are encrypted on save)
const saveAccount = async (userId, platform, data) => {
  const account = (await SocialAccount.findOne({ userId, platform })) || new SocialAccount({ userId, platform })
  Object.assign(account, data, { isConnected: true })
  await account.save()
}

const notConfigured = (res, name) =>
  res.status(400).json({ message: `${name} is not set up yet. Add its keys to the backend .env file.` })

// ─── Step 1: get the platform login URL ───────────────────────────────────────
// @route GET /api/social/connect/:platform
export const connectPlatform = (req, res) => {
  const { platform } = req.params
  if (!PLATFORMS.includes(platform)) {
    return res.status(400).json({ message: 'Invalid platform' })
  }

  const userId = req.user._id.toString()
  let url

  if (platform === 'linkedin') {
    if (!linkedinConfig.clientId) return notConfigured(res, 'LinkedIn')
    url = `${linkedinConfig.authUrl}?${new URLSearchParams({
      response_type: 'code',
      client_id: linkedinConfig.clientId,
      redirect_uri: linkedinConfig.redirectUri,
      scope: linkedinConfig.scope.join(' '),
      state: createState({ flow: 'linkedin', userId }),
    })}`
  }

  if (platform === 'facebook' || platform === 'instagram') {
    const fb = platforms.facebook
    if (!fb.clientId) return notConfigured(res, 'Facebook')
    url = `${fb.authUrl}?${new URLSearchParams({
      client_id: fb.clientId,
      redirect_uri: fb.redirectUri,
      response_type: 'code',
      state: createState({ flow: 'facebook', userId, wanted: platform }),
      // Facebook Login for Business uses a configuration ID instead of scopes
      ...(fb.configId ? { config_id: fb.configId } : { scope: fb.scope }),
    })}`
  }

  if (platform === 'twitter') {
    const x = platforms.twitter
    if (!x.clientId) return notConfigured(res, 'X')
    // PKCE: X checks that the verifier matches this challenge when we swap the code
    const verifier = crypto.randomBytes(32).toString('base64url')
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url')
    url = `${x.authUrl}?${new URLSearchParams({
      response_type: 'code',
      client_id: x.clientId,
      redirect_uri: x.redirectUri,
      scope: x.scope,
      state: createState({ flow: 'twitter', userId, verifier }),
      code_challenge: challenge,
      code_challenge_method: 'S256',
    })}`
  }

  res.json({ url })
}

// ─── Step 2: platform callbacks ───────────────────────────────────────────────
// @route GET /api/social/linkedin/callback
export const linkedinCallback = async (req, res) => {
  const { code, state } = req.query
  const saved = takeState(state, 'linkedin')
  if (!code || !saved) return backToApp(res, 'linkedin', 'error')

  try {
    const { data: token } = await axios.post(
      linkedinConfig.tokenUrl,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: linkedinConfig.redirectUri,
        client_id: linkedinConfig.clientId,
        client_secret: linkedinConfig.clientSecret,
      })
    )

    const { data: profile } = await axios.get(linkedinConfig.profileUrl, {
      headers: { Authorization: `Bearer ${token.access_token}` },
    })

    await saveAccount(saved.userId, 'linkedin', {
      platformUserId: profile.sub,
      name: profile.name || '',
      email: profile.email || '',
      profilePicture: profile.picture || '',
      accessToken: token.access_token,
      tokenExpiry: new Date(Date.now() + token.expires_in * 1000),
    })

    backToApp(res, 'linkedin', 'success')
  } catch (err) {
    console.error('LinkedIn callback error:', err.response?.data || err.message)
    backToApp(res, 'linkedin', 'error')
  }
}

// @route GET /api/social/facebook/callback
// Connects the user's first Facebook Page, and its linked Instagram Business account if any
export const facebookCallback = async (req, res) => {
  const { code, state } = req.query
  const saved = takeState(state, 'facebook')
  if (!code || !saved) return backToApp(res, 'facebook', 'error')

  const fb = platforms.facebook
  const app = { client_id: fb.clientId, client_secret: process.env.FACEBOOK_APP_SECRET }

  try {
    const { data: shortToken } = await axios.get(`${fb.graph}/oauth/access_token`, {
      params: { ...app, redirect_uri: fb.redirectUri, code },
    })

    // Long-lived user token, so the Page tokens below do not expire
    const { data: longToken } = await axios.get(`${fb.graph}/oauth/access_token`, {
      params: { ...app, grant_type: 'fb_exchange_token', fb_exchange_token: shortToken.access_token },
    })

    const { data: pages } = await axios.get(`${fb.graph}/me/accounts`, {
      params: {
        access_token: longToken.access_token,
        fields: 'id,name,access_token,picture{url},instagram_business_account{id,username,profile_picture_url}',
      },
    })

    const page = pages.data?.[0]
    if (!page) return backToApp(res, saved.wanted, 'error', 'no_page')

    await saveAccount(saved.userId, 'facebook', {
      platformUserId: page.id,
      name: page.name,
      profilePicture: page.picture?.data?.url || '',
      accessToken: page.access_token,
      tokenExpiry: null,
    })

    const insta = page.instagram_business_account
    if (insta) {
      await saveAccount(saved.userId, 'instagram', {
        platformUserId: insta.id,
        name: insta.username,
        profilePicture: insta.profile_picture_url || '',
        accessToken: page.access_token, // Instagram Graph API calls use the Page token
        tokenExpiry: null,
      })
    } else if (saved.wanted === 'instagram') {
      return backToApp(res, 'instagram', 'error', 'no_instagram')
    }

    backToApp(res, saved.wanted, 'success')
  } catch (err) {
    console.error('Facebook callback error:', err.response?.data || err.message)
    backToApp(res, saved.wanted, 'error')
  }
}

// @route GET /api/social/twitter/callback
export const twitterCallback = async (req, res) => {
  const { code, state } = req.query
  const saved = takeState(state, 'twitter')
  if (!code || !saved) return backToApp(res, 'twitter', 'error')

  const x = platforms.twitter

  try {
    const { data: token } = await axios.post(
      x.tokenUrl,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: x.redirectUri,
        code_verifier: saved.verifier,
      }),
      { auth: { username: x.clientId, password: x.clientSecret } }
    )

    const { data: me } = await axios.get('https://api.twitter.com/2/users/me', {
      params: { 'user.fields': 'profile_image_url' },
      headers: { Authorization: `Bearer ${token.access_token}` },
    })

    await saveAccount(saved.userId, 'twitter', {
      platformUserId: me.data.id,
      name: `@${me.data.username}`,
      profilePicture: me.data.profile_image_url || '',
      accessToken: token.access_token,
      refreshToken: token.refresh_token || '',
      tokenExpiry: new Date(Date.now() + token.expires_in * 1000),
    })

    backToApp(res, 'twitter', 'success')
  } catch (err) {
    console.error('X callback error:', err.response?.data || err.message)
    backToApp(res, 'twitter', 'error')
  }
}

// ─── Connected accounts ───────────────────────────────────────────────────────
// @route GET /api/social/accounts
export const getConnectedAccounts = async (req, res) => {
  try {
    const accounts = await SocialAccount.find({ userId: req.user._id, isConnected: true })
    res.json({ accounts }) // tokens are removed by the model's toJSON
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route DELETE /api/social/disconnect/:platform
// stored tokens are deleted, not just marked as disconnected
export const disconnectAccount = [
  param('platform').isIn(PLATFORMS).withMessage('Invalid platform'),

  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() })
    }

    try {
      const result = await SocialAccount.deleteOne({ userId: req.user._id, platform: req.params.platform })
      if (!result.deletedCount) return res.status(404).json({ message: 'Account not found' })

      res.json({ message: `${req.params.platform} disconnected successfully` })
    } catch (err) {
      res.status(500).json({ message: 'Server error' })
    }
  },
]
