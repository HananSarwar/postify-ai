import mongoose from 'mongoose'
import gemini from '../config/gemini.js'
import Content from '../models/contentModel.js'
import Brand from '../models/brandModel.js'
import Brief, { PLATFORMS, TONES, GOALS } from '../models/briefModel.js'
import { runPipeline, suggestDesign, writeScript } from '../services/generationService.js'

const DURATIONS = [15, 30, 60]

// Brief comes from the form; with briefId, the saved brief fills any missing fields
const readBrief = async (req) => {
  const { briefId } = req.body
  if (!briefId) return req.body
  if (!mongoose.isValidObjectId(briefId)) return null

  const saved = await Brief.findOne({ _id: briefId, userId: req.user._id }).lean()
  return saved && { ...saved, ...req.body }
}

const briefError = (brief) => {
  if (typeof brief.topic !== 'string' || !brief.topic.trim()) return 'topic is required'
  if (brief.topic.length > 500) return 'topic must be 500 characters or less'
  if (!PLATFORMS.includes(brief.platform)) return `platform must be one of: ${PLATFORMS.join(', ')}`
  if (brief.tone && !TONES.includes(brief.tone)) return `tone must be one of: ${TONES.join(', ')}`
  if (brief.goal && !GOALS.includes(brief.goal)) return `goal must be one of: ${GOALS.join(', ')}`
  return null
}

// Shared flow for the 3 generate routes: check brief, run AI, save, respond
const generate = (type, run) => async (req, res) => {
  const brief = await readBrief(req).catch(() => null)
  if (!brief) return res.status(404).json({ message: 'Brief not found' })

  const error = briefError(brief)
  if (error) return res.status(400).json({ message: error })

  if (type === 'script' && req.body.duration && !DURATIONS.includes(Number(req.body.duration))) {
    return res.status(400).json({ message: 'duration must be 15, 30 or 60 seconds' })
  }

  try {
    const brand = await Brand.findOne({ userId: req.user._id }).lean()
    const output = await run(brief, brand, Number(req.body.duration) || 30)

    const saved = await Content.create({
      userId: req.user._id,
      briefId: req.body.briefId || null,
      type,
      platform: brief.platform,
      topic: brief.topic.trim(),
      output,
    })

    res.json({ id: saved._id, ...output })
  } catch (err) {
    console.error(err.message)
    res.status(502).json({ message: 'AI generation failed, please try again' })
  }
}

// @route POST /api/ai/generate      (FE-2, FE-3)
export const generateCaptions = generate('caption', runPipeline)

// @route POST /api/ai/design        (FE-4)
export const generateDesign = generate('design', suggestDesign)

// @route POST /api/ai/video-script  (FE-6)
export const generateScript = generate('script', writeScript)

// @route POST /api/ai/optimize-tone
export const optimizeTone = async (req, res) => {
  const { caption, targetTone, platform } = req.body

  if (!caption || !targetTone || !platform) {
    return res.status(400).json({ message: 'caption, targetTone and platform are required' })
  }

  try {
    const prompt = `
Rewrite this social media caption in a ${targetTone} tone for ${platform}:
"${caption}"

Return ONLY a valid JSON object:
{
  "optimizedCaption": "rewritten caption here",
  "changes": "brief description of what changed"
}
`

    const response = await gemini.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 600,
        responseMimeType: 'application/json',
      },
    })

    const parsed = JSON.parse(response.text.trim())

    res.status(200).json({
      message: 'Tone optimized successfully',
      optimizedCaption: parsed.optimizedCaption,
      changes: parsed.changes,
    })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Failed to optimize tone' })
  }
}

// @route GET /api/ai/history
export const getHistory = async (req, res) => {
  try {
    const contents = await Content.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)

    res.status(200).json({ contents })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}