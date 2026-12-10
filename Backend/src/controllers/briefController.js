import mongoose from 'mongoose'
import Brief from '../models/briefModel.js'

const fields = ['title', 'topic', 'platform', 'tone', 'goal', 'audience', 'keyPoints', 'cta', 'language']
const pick = (body) => {
  const data = {}
  fields.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key]
  })
  return data
}

const findOwn = (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null
  return Brief.findOne({ _id: req.params.id, userId: req.user._id })
}

// @route POST /api/briefs
export const createBrief = async (req, res) => {
  try {
    const brief = await Brief.create({ ...pick(req.body), userId: req.user._id })
    res.status(201).json({ brief })
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0].message })
    }
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}

// @route GET /api/briefs
export const getBriefs = async (req, res) => {
  try {
    const briefs = await Brief.find({ userId: req.user._id }).sort({ updatedAt: -1 })
    res.json({ briefs })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}

// @route PUT /api/briefs/:id
export const updateBrief = async (req, res) => {
  try {
    const brief = await findOwn(req)
    if (!brief) return res.status(404).json({ message: 'Brief not found' })

    Object.assign(brief, pick(req.body))
    await brief.save()
    res.json({ brief })
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0].message })
    }
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}

// @route DELETE /api/briefs/:id
export const deleteBrief = async (req, res) => {
  try {
    const brief = await findOwn(req)
    if (!brief) return res.status(404).json({ message: 'Brief not found' })

    await brief.deleteOne()
    res.json({ message: 'Brief deleted' })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}
