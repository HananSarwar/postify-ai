import { test, expect } from '@playwright/test'
import { API, token, fakeAI, fakeRoute } from './helpers.js'

// Module 7.4 AI content generation (FE-1, 2, 3, 4, 6), pass + fail cases.
// Briefs use the real backend; AI answers are faked in the browser (no Gemini cost).
const title = `Summer sale ${Date.now()}`

const topicBox = (page) => page.getByPlaceholder('e.g. Summer sale, 40% off all clothing')
const savedBriefs = (page) => page.locator('select').first()

test.beforeEach(async ({ page }) => {
  await page.goto('/ai-content')
})

test('E2E-7.4-01 pass: save a brief and load it after a reload', async ({ page }) => {
  await page.getByPlaceholder('e.g. Summer sale campaign').fill(title)
  await topicBox(page).fill('Summer sale, 40% off all clothing')
  await page.getByRole('button', { name: 'linkedin', exact: true }).click()
  await page.getByPlaceholder('e.g. Shop now, link in bio').fill('Shop now')
  await page.getByRole('button', { name: 'Save brief' }).click()
  await expect(page.getByRole('button', { name: 'Update brief' })).toBeVisible()

  await page.reload()
  await savedBriefs(page).selectOption({ label: title })
  await expect(topicBox(page)).toHaveValue('Summer sale, 40% off all clothing')
  await expect(page.getByRole('button', { name: 'linkedin', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('E2E-7.4-02 pass: delete a saved brief', async ({ page }) => {
  await savedBriefs(page).selectOption({ label: title })
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect(savedBriefs(page).locator('option', { hasText: title })).toHaveCount(0)
})

test('E2E-7.4-03 fail: saving a brief without a name', async ({ page }) => {
  await topicBox(page).fill('Some topic')
  await page.getByRole('button', { name: 'Save brief' }).click()
  await expect(page.getByText('Give the brief a title and a topic before saving')).toBeVisible()
})

test('E2E-7.4-04 fail: generating without a topic', async ({ page }) => {
  await page.getByRole('button', { name: '✦ Generate captions' }).click()
  await expect(page.getByText('Please enter a topic first')).toBeVisible()
})

test('E2E-7.4-05 pass: captions show 3 versions and ranked hashtags', async ({ page }) => {
  await fakeRoute(page, 'generate')
  await topicBox(page).fill('Summer sale')
  await page.getByRole('button', { name: '✦ Generate captions' }).click()
  await expect(page.getByText('Fresh summer looks, 40% off!')).toBeVisible()
  await expect(page.getByText('#SummerSale · 95')).toBeVisible()
  await page.getByRole('button', { name: 'V2', exact: true }).click()
  await expect(page.getByText('Your wardrobe called. It wants linen.')).toBeVisible()
  await page.getByText('Show how the AI built this').click()
  await expect(page.getByText('Hook: Summer savings')).toBeVisible()
})

test('E2E-7.4-06 pass: design suggestion with brand colours', async ({ page }) => {
  await fakeRoute(page, 'design')
  await topicBox(page).fill('Summer sale')
  await page.getByRole('button', { name: 'design', exact: true }).click()
  await page.getByRole('button', { name: '✦ Suggest design' }).click()
  await expect(page.getByText('Summer Sale 40% Off')).toBeVisible()
  await expect(page.getByText('1080x1080 px')).toBeVisible()
  await expect(page.getByText('accent #FACC15')).toBeVisible()
})

test('E2E-7.4-07 pass: 15 second video script with scenes', async ({ page }) => {
  await fakeRoute(page, 'video-script')
  await topicBox(page).fill('Summer sale')
  await page.getByRole('button', { name: 'video script', exact: true }).click()
  await page.getByRole('button', { name: '15', exact: true }).click()
  await page.getByRole('button', { name: '✦ Write video script' }).click()
  await expect(page.getByText('9:16 · 15s · 2 scenes')).toBeVisible()
  await expect(page.getByText('Everything 40% off')).toBeVisible()
})

test('E2E-7.4-08 fail: AI error is shown, page keeps working', async ({ page }) => {
  await fakeRoute(page, 'generate', 502)
  await topicBox(page).fill('Summer sale')
  await page.getByRole('button', { name: '✦ Generate captions' }).click()
  await expect(page.getByText('AI service is busy, please try again')).toBeVisible()
  await expect(page.getByRole('button', { name: '✦ Generate captions' })).toBeEnabled()
})

test('E2E-7.4-09 fail: API checks the brief before calling the AI', async ({ request }) => {
  const headers = { Authorization: `Bearer ${token()}` }
  const bad = await request.post(`${API}/ai/generate`, { headers, data: { topic: 'Sale', platform: 'tiktok' } })
  expect(bad.status()).toBe(400)
  const noTopic = await request.post(`${API}/briefs`, { headers, data: { title: 'x', platform: 'instagram' } })
  expect(noTopic.status()).toBe(400)
  const noLogin = await request.post(`${API}/ai/generate`, { data: { topic: 'Sale', platform: 'instagram' } })
  expect(noLogin.status()).toBe(401)
})

test('E2E-7.4-10 pass: generation keeps running when you open another page', async ({ page }) => {
  // slow fake AI answer, so the user leaves before it arrives
  await page.route('**/api/ai/generate', async (route) => {
    await new Promise((done) => setTimeout(done, 1500))
    route.fulfill({ json: fakeAI.generate })
  })
  await topicBox(page).fill('Summer sale')
  await page.getByRole('button', { name: '✦ Generate captions' }).click()
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await page.getByRole('link', { name: 'AI Content' }).click()
  await expect(topicBox(page)).toHaveValue('Summer sale')
  await expect(page.getByText('Fresh summer looks, 40% off!')).toBeVisible()
})
