import { test, expect } from '@playwright/test'
import { API, token } from './helpers.js'

// Module 7.2 social account connection (FE-1 to FE-5), pass + fail cases.
// The real backend builds the OAuth link; the platform's own login page is replaced
// by a stub, so no real Facebook / LinkedIn / X account is needed.
const stubLoginPages = (page) =>
  page.route(/(linkedin|facebook|twitter|x)\.com\//, (route) => route.fulfill({ body: 'platform login page' }))

const startConnect = async (page, name) => {
  await stubLoginPages(page)
  await page.goto('/connected')
  await page.getByRole('button', { name: `Connect ${name}`, exact: true }).click()
  await page.waitForURL(/\.com\//)
  return new URL(page.url())
}

test('E2E-7.2-01 pass: all four platforms are listed', async ({ page }) => {
  await page.goto('/connected')
  for (const name of ['LinkedIn', 'Facebook', 'Instagram', 'Twitter / X']) {
    await expect(page.getByRole('button', { name: `Connect ${name}`, exact: true })).toBeVisible()
  }
})

test('E2E-7.2-02 pass: Connect LinkedIn opens LinkedIn login with a one-time state', async ({ page }) => {
  const url = await startConnect(page, 'LinkedIn')
  expect(url.href).toContain('linkedin.com/oauth/v2/authorization')
  expect(url.searchParams.get('state')).toBeTruthy()
  expect(url.href).not.toContain(token()) // the login token never goes into the URL
})

test('E2E-7.2-03 pass: Connect Facebook opens Facebook login', async ({ page }) => {
  const url = await startConnect(page, 'Facebook')
  expect(url.href).toContain('facebook.com')
  expect(url.searchParams.get('state')).toBeTruthy()
})

test('E2E-7.2-04 pass: Connect X uses OAuth 2 with PKCE', async ({ page }) => {
  const url = await startConnect(page, 'Twitter / X')
  expect(url.pathname).toBe('/i/oauth2/authorize')
  expect(url.searchParams.get('code_challenge_method')).toBe('S256')
  expect(url.searchParams.get('code_challenge')).toBeTruthy()
})

test('E2E-7.2-05 pass: success message after the platform sends the user back', async ({ page }) => {
  await page.goto('/connected?platform=linkedin&status=success')
  await expect(page.getByText('LinkedIn connected successfully!')).toBeVisible()
})

test('E2E-7.2-06 fail: Facebook without a Page shows the reason', async ({ page }) => {
  await page.goto('/connected?platform=facebook&status=error&reason=no_page')
  await expect(page.getByText('No Facebook Page found. Create a Page, then connect again.')).toBeVisible()
})

test('E2E-7.2-07 pass: disconnect a connected account', async ({ page }) => {
  // pretend LinkedIn is connected, and accept the disconnect
  await page.route('**/api/social/accounts', (route) =>
    route.fulfill({ json: { accounts: [{ platform: 'linkedin', name: 'Hanan Sarwar', platformUserId: '1' }] } }))
  await page.route('**/api/social/disconnect/linkedin', (route) => route.fulfill({ json: { message: 'linkedin disconnected successfully' } }))
  await page.goto('/connected')
  await expect(page.getByText('✓ Connected — Hanan Sarwar')).toBeVisible()
  await page.getByRole('button', { name: 'Disconnect' }).click()
  await expect(page.getByText('LinkedIn disconnected successfully!')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Connect LinkedIn', exact: true })).toBeVisible()
})

test('E2E-7.2-08 fail: API refuses bad requests', async ({ request }) => {
  const auth = { Authorization: `Bearer ${token()}` }
  expect((await request.get(`${API}/social/connect/linkedin`)).status()).toBe(401) // no login
  expect((await request.get(`${API}/social/connect/tiktok`, { headers: auth })).status()).toBe(400) // unknown platform
  expect((await request.delete(`${API}/social/disconnect/linkedin`, { headers: auth })).status()).toBe(404) // not connected
})
