import { test, expect } from '@playwright/test'

// Sidebar pages that are not built yet open a "coming soon" page, not the landing page
['Design Editor', 'Schedule', 'Analytics', 'Team', 'Trends'].forEach((name, i) => {
  test(`E2E-UI-0${i + 1} pass: ${name} shows coming soon`, async ({ page }) => {
    await page.goto('/dashboard')
    await page.getByRole('link', { name }).click()
    await expect(page.getByText(`${name} is under development`)).toBeVisible()
    await expect(page.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
  })
})
