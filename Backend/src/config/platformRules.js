// One place for every platform rule: caption length (FR-39), hashtags (FR-40), image size (FR-41)
// and video shape + style for scripts (7.4 FE-6).
// Used by 7.4 generation and 7.7 optimization, so a rule is changed in one place only.
export const PLATFORM_RULES = {
  linkedin: {
    limit: 3000, minTags: 3, maxTags: 5, maxEmojis: 3, size: [1200, 627],
    style: 'Professional, gives clear value, ends with a call to action.',
    video: { ratio: '1:1', style: 'Professional insight video: calm pace, one clear lesson, subtitles in every scene because most people watch with the sound off.' },
  },
  instagram: {
    limit: 2200, minTags: 5, maxTags: 15, maxEmojis: null, size: [1080, 1080],
    style: 'Visual and friendly, short lines, emojis are fine.',
    video: { ratio: '9:16', style: 'Reel: strong hook in the first 2 seconds, fast cuts, made for music and trends.' },
  },
  facebook: {
    limit: 500, minTags: 1, maxTags: 3, maxEmojis: null, size: [1200, 630],
    style: 'Conversational, invites people to comment or share.',
    video: { ratio: '4:5', style: 'Feed video that works with the sound off: key words on screen in every scene.' },
  },
  twitter: {
    limit: 280, minTags: 1, maxTags: 2, maxEmojis: null, size: [1600, 900],
    style: 'Short and punchy, one idea only.',
    video: { ratio: '16:9', style: 'Very short and punchy: the main point must be clear in the first scene.' },
  },
}

export const PLATFORMS = Object.keys(PLATFORM_RULES)
