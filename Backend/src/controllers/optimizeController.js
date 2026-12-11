import { PLATFORMS } from '../config/platformRules.js'
import { optimizeText, resizeImage } from '../services/optimizeService.js'

// platforms arrive as a list (JSON) or "a,b" (form data); none given means all four
const readPlatforms = (value) => {
  const list = Array.isArray(value) ? value : String(value || '').split(',')
  const clean = [...new Set(list.map((p) => String(p).trim().toLowerCase()).filter(Boolean))]
  return clean.length ? clean : PLATFORMS
}

const badPlatform = (list) => list.find((p) => !PLATFORMS.includes(p))

// @route POST /api/optimize/text   FE-1 caption + FE-2 hashtag optimization
export const optimize = (req, res) => {
  const { caption, hashtags = [] } = req.body

  if (typeof caption !== 'string' || !caption.trim()) return res.status(400).json({ message: 'caption is required' })
  if (caption.length > 10000) return res.status(400).json({ message: 'caption must be 10000 characters or less' })
  if (!Array.isArray(hashtags)) return res.status(400).json({ message: 'hashtags must be a list' })

  const platforms = readPlatforms(req.body.platforms)
  const bad = badPlatform(platforms)
  if (bad) return res.status(400).json({ message: `Unknown platform: ${bad}` })

  res.json({ results: platforms.map((platform) => optimizeText(caption, hashtags, platform)) })
}

// @route POST /api/optimize/image   FE-3 image resize (form field "image")
export const resize = async (req, res) => {
  const platforms = readPlatforms(req.body.platforms)
  const bad = badPlatform(platforms)
  if (bad) return res.status(400).json({ message: `Unknown platform: ${bad}` })

  try {
    res.json(await resizeImage(req.file.buffer, platforms))
  } catch {
    res.status(400).json({ message: 'Could not read this image, please try another file' })
  }
}
