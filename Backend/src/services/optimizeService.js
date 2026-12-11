import sharp from 'sharp'
import { PLATFORM_RULES } from '../config/platformRules.js'
import { cleanHashtags } from './generationService.js'

const INLINE_TAG = /(^|\s)#([\p{L}\p{N}_]+)/gu
// one emoji, including skin tones and joined emojis like 👨‍💻
const EMOJI = /\p{Extended_Pictographic}(\u{FE0F}|\p{Emoji_Modifier}|\u{200D}\p{Extended_Pictographic}\u{FE0F}?)*/gu

const tagLine = (tags) => tags.map((h) => `#${h.tag}`).join(' ')

// FE-1 + FE-2: format one caption and its hashtags for one platform (no AI call)
export const optimizeText = (caption, hashtags, platform) => {
  const rule = PLATFORM_RULES[platform]
  const changes = []
  const warnings = []

  // 1. line breaks: Windows breaks, trailing spaces, at most one empty line
  let text = caption.replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  if (text !== caption) changes.push('Cleaned up line breaks and spaces')

  // 2. hashtags typed inside the caption move to the hashtag list
  const inline = []
  text = text.replace(INLINE_TAG, (match, space, tag) => {
    inline.push({ tag, score: 0 })
    return space
  }).replace(/ {2,}/g, ' ').trim()
  if (inline.length) changes.push(`Moved ${inline.length} hashtag(s) from the caption to the hashtag list`)

  // 3. emoji limit (LinkedIn keeps a professional look)
  if (rule.maxEmojis !== null) {
    let count = 0
    const before = text
    text = text.replace(EMOJI, (emoji) => (++count <= rule.maxEmojis ? emoji : '')).replace(/ {2,}/g, ' ')
    if (text !== before) changes.push(`Kept only ${rule.maxEmojis} emojis`)
  }

  // 4. hashtags: clean, keep the best ranked, trim to the platform count
  const list = hashtags.map((h) => (typeof h === 'string' ? { tag: h, score: 50 } : h))
  const all = cleanHashtags([...list, ...inline])
  let tags = all.slice(0, rule.maxTags)
  // very long hashtags must still leave room for the caption
  while (tags.length && tagLine(tags).length > rule.limit / 2) tags = tags.slice(0, -1)
  if (all.length > tags.length) changes.push(`Kept the top ${tags.length} of ${all.length} hashtags`)
  if (tags.length < rule.minTags) warnings.push(`${platform} works best with at least ${rule.minTags} hashtags`)

  // 5. caption + hashtags must fit the character limit; cut at a word boundary
  const tagText = tagLine(tags)
  const room = rule.limit - (tagText ? tagText.length + 2 : 0)
  if (text.length > room) {
    let cut = text.slice(0, room - 1)
    const space = cut.lastIndexOf(' ')
    if (space > room * 0.6) cut = cut.slice(0, space)
    text = cut.trimEnd() + '…'
    changes.push(`Shortened caption to fit ${rule.limit} characters`)
  }

  const post = tagText ? `${text}\n\n${tagText}` : text
  if (!changes.length) changes.push('Already fits this platform')

  return { platform, caption: text, hashtags: tags, post, length: post.length, limit: rule.limit, changes, warnings }
}

// FE-3: resize one image to each platform size, cropping around the most interesting part
export const resizeImage = async (buffer, platforms) => {
  const info = await sharp(buffer).metadata()

  const images = await Promise.all(platforms.map(async (platform) => {
    const [width, height] = PLATFORM_RULES[platform].size
    const out = await sharp(buffer)
      .rotate()
      .resize(width, height, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 85 })
      .toBuffer()
    return {
      platform,
      width,
      height,
      bytes: out.length,
      upscaled: info.width < width || info.height < height,
      dataUrl: `data:image/jpeg;base64,${out.toString('base64')}`,
    }
  }))

  return { original: { width: info.width, height: info.height, format: info.format }, images }
}
