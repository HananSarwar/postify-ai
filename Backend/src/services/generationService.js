import gemini from '../config/gemini.js'

export const PLATFORM_RULES = {
  linkedin: { limit: 3000, hashtags: 5, style: 'Professional, gives clear value, ends with a call to action.' },
  instagram: { limit: 2200, hashtags: 15, style: 'Visual and friendly, short lines, emojis are fine.' },
  facebook: { limit: 500, hashtags: 3, style: 'Conversational, invites people to comment or share.' },
  twitter: { limit: 280, hashtags: 2, style: 'Short and punchy, one idea only.' },
}

const POST_SIZES = { instagram: '1080x1080', facebook: '1200x630', linkedin: '1200x627', twitter: '1600x900' }
const TEMPLATES = ['quote', 'product', 'announcement', 'tips', 'event']
const LAYOUTS = ['centered', 'text-top', 'text-bottom', 'text-left']

// Sends one prompt to Gemini and returns the parsed JSON answer
export const askJSON = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is missing in .env')

  const res = await gemini.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: prompt,
    config: { temperature: 0.8, responseMimeType: 'application/json' },
  })

  try {
    return JSON.parse(res.text)
  } catch {
    throw new Error('AI returned invalid JSON')
  }
}

// Brief + brand kit as plain text, shared by every prompt
const briefText = (brief, brand) => {
  const lines = [
    `Topic: ${brief.topic}`,
    `Platform: ${brief.platform}`,
    `Tone: ${brief.tone || 'casual'}`,
    `Goal: ${brief.goal || 'engagement'}`,
    `Language: ${brief.language || 'English'}`,
  ]
  if (brief.audience) lines.push(`Target audience: ${brief.audience}`)
  if (brief.keyPoints) lines.push(`Key points to include: ${brief.keyPoints}`)
  if (brief.cta) lines.push(`Call to action: ${brief.cta}`)
  if (brand?.brandName) lines.push(`Brand: ${brand.brandName} (${brand.industry || 'no industry given'})`)
  if (brand?.brandDescription) lines.push(`About the brand: ${brand.brandDescription}`)
  if (brand?.targetAudience && !brief.audience) lines.push(`Target audience: ${brand.targetAudience}`)
  return lines.join('\n')
}

const isText = (value) => typeof value === 'string' && value.trim() !== ''

const isHex = (value) => /^#[0-9a-fA-F]{6}$/.test(value)

// Clean hashtags: no '#', no spaces or symbols, no duplicates, best score first, max 30
export const cleanHashtags = (list) => {
  const seen = new Set()
  return (Array.isArray(list) ? list : [])
    .map((item) => ({
      tag: String(item?.tag || '').replace(/[^\p{L}\p{N}_]/gu, ''),
      score: Math.min(100, Math.max(0, Math.round(Number(item?.score) || 0))),
    }))
    .filter((item) => {
      const key = item.tag.toLowerCase()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
}

// FE-2 + FE-3: outline -> 3 drafts -> polished captions with ranked hashtags
export const runPipeline = async (brief, brand) => {
  const rule = PLATFORM_RULES[brief.platform]
  const context = briefText(brief, brand)

  const outline = await askJSON(`You plan social media posts.
${context}

Plan one post. Return JSON:
{"hook": "opening idea", "angle": "what makes this post interesting", "keyMessages": ["message 1", "message 2"]}`)

  const draft = await askJSON(`You write social media captions.
${context}
Plan: ${JSON.stringify(outline)}

Write 3 different captions from this plan. Each one starts with a different kind of hook. Do not put hashtags inside the captions.
Return JSON: {"variants": ["caption 1", "caption 2", "caption 3"]}`)

  const drafts = (draft.variants || []).filter(isText).slice(0, 3)
  if (drafts.length < 3) throw new Error('AI returned fewer than 3 drafts')

  const final = await askJSON(`You are an editor for ${brief.platform} posts.
${context}
Platform rules: ${rule.style} Each caption must be at most ${rule.limit} characters.

Improve these 3 drafts, keep them different from each other, and do not add hashtags inside them:
${JSON.stringify(drafts)}

Then suggest up to 30 hashtags for this post, ranked by relevance, each with a score from 1 to 100.
Return JSON: {"variants": ["caption 1", "caption 2", "caption 3"], "hashtags": [{"tag": "example", "score": 90}]}`)

  const polished = (final.variants || []).filter(isText)
  const captions = (polished.length === 3 ? polished : drafts).map((text) => ({
    caption: text.trim(),
    length: text.trim().length,
    withinLimit: text.trim().length <= rule.limit,
  }))

  return {
    stages: { outline, drafts },
    variants: captions,
    hashtags: cleanHashtags(final.hashtags),
    limit: rule.limit,
    recommendedHashtags: rule.hashtags,
  }
}

// FE-4: design idea that uses the brand kit colours
export const suggestDesign = async (brief, brand) => {
  const colors = brand?.colors || { primary: '#FFFFFF', secondary: '#000000', accent: '#534AB7' }

  const out = await askJSON(`You are a social media graphic designer.
${briefText(brief, brand)}
Brand colours: primary ${colors.primary}, secondary ${colors.secondary}, accent ${colors.accent}.

Suggest one post design. Use the brand colours. Make sure the text colour is readable on the background.
template must be one of: ${TEMPLATES.join(', ')}. layout must be one of: ${LAYOUTS.join(', ')}.
Return JSON:
{"template": "product", "layout": "centered", "headline": "max 8 words", "subtext": "one short line",
 "colors": {"background": "#RRGGBB", "text": "#RRGGBB", "accent": "#RRGGBB"},
 "font": "font name", "imageIdea": "what picture to use", "reason": "why this design fits"}`)

  return {
    template: TEMPLATES.includes(out.template) ? out.template : 'announcement',
    layout: LAYOUTS.includes(out.layout) ? out.layout : 'centered',
    headline: isText(out.headline) ? out.headline.slice(0, 80) : brief.topic.slice(0, 80),
    subtext: isText(out.subtext) ? out.subtext.slice(0, 150) : '',
    colors: {
      background: isHex(out.colors?.background) ? out.colors.background : colors.secondary,
      text: isHex(out.colors?.text) ? out.colors.text : colors.primary,
      accent: isHex(out.colors?.accent) ? out.colors.accent : colors.accent,
    },
    font: isText(out.font) ? out.font : 'Inter',
    imageIdea: isText(out.imageIdea) ? out.imageIdea : '',
    reason: isText(out.reason) ? out.reason : '',
    size: POST_SIZES[brief.platform],
    logoUrl: brand?.logoUrl || '',
  }
}

// Make scene seconds add up exactly to the video duration
export const fitSeconds = (scenes, duration) => {
  const raw = scenes.map((scene) => Math.max(1, Number(scene.seconds) || 1))
  const total = raw.reduce((sum, s) => sum + s, 0)
  const extra = duration - scenes.length

  // every scene gets 1 second, the rest is shared by the AI's proportions
  const seconds = raw.map((s) => 1 + Math.floor((s / total) * extra))
  let left = duration - seconds.reduce((sum, s) => sum + s, 0)
  for (let i = 0; left > 0; i = (i + 1) % seconds.length) {
    seconds[i] += 1
    left -= 1
  }

  let start = 0
  return scenes.map((scene, i) => {
    const item = { ...scene, start, seconds: seconds[i] }
    start += seconds[i]
    return item
  })
}

// FE-6: scene by scene script for a short video
export const writeScript = async (brief, brand, duration) => {
  const out = await askJSON(`You write scripts for short vertical social media videos.
${briefText(brief, brand)}
Video length: ${duration} seconds.

Write a script with 3 to 8 scenes. The seconds of all scenes must add up to ${duration}.
Return JSON:
{"title": "video title", "scenes": [{"visual": "what we see", "voiceover": "what is said", "onScreenText": "short text on screen", "seconds": 5}], "cta": "closing call to action"}`)

  const scenes = (Array.isArray(out.scenes) ? out.scenes : [])
    .filter((scene) => isText(scene?.visual) || isText(scene?.voiceover))
    .slice(0, 8)
    .map((scene) => ({
      visual: scene.visual || '',
      voiceover: scene.voiceover || '',
      onScreenText: scene.onScreenText || '',
      seconds: scene.seconds,
    }))

  if (scenes.length === 0) throw new Error('AI returned no scenes')

  return {
    title: isText(out.title) ? out.title : brief.topic,
    duration,
    scenes: fitSeconds(scenes, duration),
    cta: isText(out.cta) ? out.cta : brief.cta || '',
  }
}
