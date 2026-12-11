/* global process */
import fs from 'fs'

// Shared by every spec file, so nothing is written twice
export const API = process.env.E2E_API || 'http://localhost:5000/api'
export const PASSWORD = 'Password1!'
export const authFile = 'e2e/.auth/user.json'
export const photo = 'e2e/fixtures/photo.jpg'
export const notImage = 'e2e/fixtures/notes.txt'

// a new email every run, so tests never clash with old data
export const newEmail = (name) => `e2e-${name}-${Date.now()}@test.com`

export const signup = async (name) => {
  const res = await fetch(`${API}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'E2E Tester', email: newEmail(name), password: PASSWORD }),
  })
  return res.json()
}

// token of the shared test user made in global-setup.js (for API tests)
export const token = () => JSON.parse(fs.readFileSync(authFile)).origins[0].localStorage.find((i) => i.name === 'token').value

// Fake AI answers, returned in the browser so UI tests cost no Gemini calls
export const fakeAI = {
  generate: {
    id: 'fake1', limit: 2200, recommendedHashtags: 15,
    variants: [
      { caption: 'Fresh summer looks, 40% off!', length: 28, withinLimit: true },
      { caption: 'Your wardrobe called. It wants linen.', length: 37, withinLimit: true },
      { caption: 'Only 3 days left to save 40%.', length: 29, withinLimit: true },
    ],
    hashtags: [{ tag: 'SummerSale', score: 95 }, { tag: 'Fashion', score: 90 }],
    stages: { outline: { hook: 'Summer savings', angle: 'urgency', keyMessages: ['40% off'] }, drafts: ['d1', 'd2', 'd3'] },
  },
  design: {
    template: 'product', layout: 'text-left', headline: 'Summer Sale 40% Off', subtext: 'Ends Sunday',
    colors: { background: '#0B0B0F', text: '#FFFFFF', accent: '#FACC15' }, font: 'Poppins', size: '1080x1080',
    imageIdea: 'Linen outfit on a beach', reason: 'Dark background makes the price pop',
  },
  'video-script': {
    title: 'Summer Sale in 15 seconds', duration: 15, ratio: '9:16', cta: 'Shop now',
    scenes: [
      { start: 0, seconds: 5, visual: 'Sun and sunglasses', voiceover: 'Summer is here!', onScreenText: 'SALE' },
      { start: 5, seconds: 10, visual: 'Linen sets', voiceover: 'Everything 40% off', onScreenText: '40% OFF' },
    ],
  },
}

// answer one AI route (generate, design or video-script) with a fake result
export const fakeRoute = (page, name, status = 200) =>
  page.route(`**/api/ai/${name}`, (route) =>
    route.fulfill(status === 200 ? { json: fakeAI[name] } : { status, json: { message: 'AI service is busy, please try again' } }))
