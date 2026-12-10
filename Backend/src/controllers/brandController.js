import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import Brand from '../models/brandModel.js'

// Logos are kept on the server disk for now; moving to S3 later only changes saveLogo
const LOGO_DIR = path.join(process.cwd(), 'uploads', 'logos')

const saveLogo = async (buffer, name) => {
  await fs.mkdir(LOGO_DIR, { recursive: true })
  await sharp(buffer).resize(512, 512, { fit: 'inside', withoutEnlargement: true }).png().toFile(path.join(LOGO_DIR, name))
  return `/uploads/logos/${name}`
}

const removeLogo = async (url) => {
  if (url?.includes('/uploads/logos/')) {
    await fs.unlink(path.join(LOGO_DIR, path.basename(url))).catch(() => {})
  }
}

// @route POST /api/brand/save
export const saveBrand = async (req, res) => {
  const { brandName, industry, colors, logoUrl, tone, brandDescription, targetAudience } = req.body

  if (!brandName || !industry) {
    return res.status(400).json({ message: 'brandName and industry are required' })
  }

  try {
    const brand = await Brand.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        brandName,
        industry,
        colors,
        logoUrl,
        tone,
        brandDescription,
        targetAudience,
      },
      { upsert: true, new: true }
    )

    res.status(200).json({ message: 'Brand saved successfully', brand })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route GET /api/brand/get
export const getBrand = async (req, res) => {
  try {
    const brand = await Brand.findOne({ userId: req.user._id })
    if (!brand) {
      return res.status(404).json({ message: 'No brand found' })
    }
    res.status(200).json({ brand })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route PUT /api/brand/update
export const updateBrand = async (req, res) => {
  try {
    const brand = await Brand.findOneAndUpdate(
      { userId: req.user._id },
      { ...req.body },
      { new: true }
    )

    if (!brand) {
      return res.status(404).json({ message: 'No brand found' })
    }

    res.status(200).json({ message: 'Brand updated successfully', brand })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// @route POST /api/brand/logo
export const uploadLogo = async (req, res) => {
  let file
  try {
    file = await saveLogo(req.file.buffer, `${req.user._id}-${Date.now()}.png`)
  } catch {
    return res.status(400).json({ message: 'This file is not a valid image' })
  }

  try {
    const logoUrl = `${req.protocol}://${req.get('host')}${file}`
    const old = await Brand.findOneAndUpdate({ userId: req.user._id }, { logoUrl }, { upsert: true })
    await removeLogo(old?.logoUrl)
    res.json({ logoUrl })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}
