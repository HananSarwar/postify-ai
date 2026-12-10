import multer from 'multer'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Accepts one image in the "image" field, kept in memory (req.file.buffer)
export const imageUpload = (maxMB) => (req, res, next) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, TYPES.includes(file.mimetype)),
  }).single('image')

  upload(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: `Image must be ${maxMB} MB or less` })
    if (err) return res.status(400).json({ message: err.message })
    if (!req.file) return res.status(400).json({ message: 'Please upload a JPG, PNG or WEBP image' })
    next()
  })
}
