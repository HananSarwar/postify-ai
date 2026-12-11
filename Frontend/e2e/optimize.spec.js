import { test, expect } from '@playwright/test'
import { photo, notImage, fakeRoute } from './helpers.js'

// Module 7.7 UI tests (pass + fail). Captions are faked in the browser, optimizing uses the real backend.
test.beforeEach(async ({ page }) => {
  await page.goto('/ai-content')
})

// generate (fake) captions; the optimize box sits under them
const captions = async (page) => {
  await fakeRoute(page, 'generate')
  await page.getByPlaceholder('e.g. Summer sale, 40% off all clothing').fill('Summer sale')
  await page.getByRole('button', { name: '✦ Generate captions' }).click()
  return page.getByTestId('optimize-caption')
}

const imageTab = async (page) => {
  await page.getByRole('button', { name: 'optimize image', exact: true }).click()
}

// platform pills inside one box (the brief form has its own)
const pill = (box, name) => box.getByRole('button', { name, exact: true })

test('E2E-7.7-01 pass: one caption becomes a post for all 4 platforms', async ({ page }) => {
  const box = await captions(page)
  await box.getByRole('button', { name: 'Optimize captions + hashtags' }).click()

  await expect(page.getByTestId(/^result-/)).toHaveCount(4)
  await expect(page.getByTestId('result-instagram')).toContainText('2 hashtags')
  await expect(page.getByTestId('result-instagram')).toContainText('Fresh summer looks, 40% off!')
  await expect(page.getByTestId('result-instagram')).toContainText('#SummerSale #Fashion')
})

test('E2E-7.7-02 pass: only the chosen platforms are optimized', async ({ page }) => {
  const box = await captions(page)
  await pill(box, 'facebook').click()
  await pill(box, 'linkedin').click()
  await box.getByRole('button', { name: 'Optimize captions + hashtags' }).click()

  await expect(page.getByTestId(/^result-/)).toHaveCount(2)
  await expect(page.getByTestId('result-twitter')).toBeVisible()
  await expect(page.getByTestId('result-linkedin')).toHaveCount(0)
})

test('E2E-7.7-03 pass: switching to V2 optimizes the V2 caption', async ({ page }) => {
  const box = await captions(page)
  await page.getByRole('button', { name: 'V2', exact: true }).click()
  await box.getByRole('button', { name: 'Optimize captions + hashtags' }).click()
  await expect(page.getByTestId('result-twitter')).toContainText('Your wardrobe called. It wants linen.')
})

test('E2E-7.7-04 fail: no platform chosen shows an error', async ({ page }) => {
  const box = await captions(page)
  for (const name of ['instagram', 'facebook', 'linkedin', 'twitter']) await pill(box, name).click()
  await box.getByRole('button', { name: 'Optimize captions + hashtags' }).click()
  await expect(box.getByText('Pick at least one platform')).toBeVisible()
})

test('E2E-7.7-05 pass: image is resized for every platform', async ({ page }) => {
  await imageTab(page)
  await page.getByTestId('image-input').setInputFiles(photo)
  await page.getByRole('button', { name: 'Resize image' }).click()

  await expect(page.getByText('Original: 1600 x 1200 jpeg')).toBeVisible()
  await expect(page.getByTestId('image-instagram')).toContainText('1080 x 1080')
  await expect(page.getByTestId('image-facebook')).toContainText('1200 x 630')
  await expect(page.getByTestId('image-linkedin')).toContainText('1200 x 627')
  await expect(page.getByTestId('image-twitter')).toContainText('1600 x 900')
  await page.screenshot({ path: 'test-results/7.7-image-resize.png', fullPage: true })
})

test('E2E-7.7-06 pass: image only for the chosen platforms', async ({ page }) => {
  await imageTab(page)
  const main = page.getByTestId('image-resize')
  await pill(main, 'facebook').click()
  await pill(main, 'linkedin').click()
  await page.getByTestId('image-input').setInputFiles(photo)
  await page.getByRole('button', { name: 'Resize image' }).click()
  await expect(page.getByTestId(/^image-(instagram|facebook|linkedin|twitter)$/)).toHaveCount(2)
})

test('E2E-7.7-07 fail: a text file cannot be resized', async ({ page }) => {
  await imageTab(page)
  await page.getByTestId('image-input').setInputFiles(notImage)
  await expect(page.getByText('Please choose a JPG, PNG or WEBP image')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Resize image' })).toBeDisabled()
})
