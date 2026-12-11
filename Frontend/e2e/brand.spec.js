import { test, expect } from '@playwright/test'
import { photo, notImage } from './helpers.js'

// Brand kit (used by 7.4 design) with logo upload, and the dark / light theme
test.beforeEach(async ({ page }) => {
  await page.goto('/brand-kit')
})

const logoInput = (page) => page.locator('input[type=file]')

test('E2E-BK-01 pass: save the brand kit', async ({ page }) => {
  await page.getByPlaceholder('e.g. Postify AI').fill('Khaadi Style')
  await page.getByPlaceholder('e.g. Digital Marketing').fill('Fashion')
  await page.getByRole('button', { name: '✓ Save Brand Kit' }).click()
  await expect(page.getByText('Brand kit saved successfully!')).toBeVisible()
})

test('E2E-BK-02 pass: upload a logo', async ({ page }) => {
  await logoInput(page).setInputFiles(photo)
  await expect(page.getByText('Logo uploaded successfully!')).toBeVisible()
  await expect(page.getByAltText('Brand logo')).toBeVisible()
})

test('E2E-BK-03 fail: a text file is not accepted as a logo', async ({ page }) => {
  await logoInput(page).setInputFiles(notImage)
  await expect(page.getByText('Please upload a JPG, PNG or WEBP image')).toBeVisible()
})

test('E2E-BK-04 pass: theme switches to light and is remembered', async ({ page }) => {
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Light mode' }).click()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Dark mode' }).click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
})
