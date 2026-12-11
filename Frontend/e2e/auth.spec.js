import { test, expect } from '@playwright/test'
import { PASSWORD, newEmail } from './helpers.js'

// Module 7.1 user authentication (FE-1 to FE-7), pass + fail cases.
// These tests start logged out and run in order (register first, then login with that account).
test.use({ storageState: { cookies: [], origins: [] } })
test.describe.configure({ mode: 'serial' })

const email = newEmail('auth')

const register = async (page, mail, password, confirm = password) => {
  await page.goto('/signup')
  await page.getByPlaceholder('Hanan Sarwar').fill('E2E Tester')
  await page.getByPlaceholder('hanan@postifyai.com').fill(mail)
  await page.getByPlaceholder('At least 8 characters').fill(password)
  await page.getByPlaceholder('Type the password again').fill(confirm)
  await page.getByRole('button', { name: 'Create Account →' }).click()
}

const login = async (page, password) => {
  await page.goto('/login')
  await page.getByPlaceholder('hanan@postifyai.com').fill(email)
  await page.getByPlaceholder('Enter your password').fill(password)
  await page.getByRole('button', { name: 'Sign In →' }).click()
}

// log in and wait until the dashboard has opened
const loggedIn = async (page) => {
  await login(page, PASSWORD)
  await page.waitForURL(/\/dashboard/)
}

test('E2E-7.1-01 pass: register a new account opens the dashboard', async ({ page }) => {
  await register(page, email, PASSWORD)
  await expect(page).toHaveURL(/\/dashboard/)
})

test('E2E-7.1-02 fail: passwords that do not match', async ({ page }) => {
  await register(page, newEmail('mismatch'), PASSWORD, 'Different1!')
  await expect(page.getByText('Passwords do not match')).toBeVisible()
  await expect(page).toHaveURL(/\/signup/)
})

test('E2E-7.1-03 fail: password shorter than 8 characters', async ({ page }) => {
  await register(page, newEmail('short'), 'abc123')
  await expect(page.getByText('Password must be at least 8 characters')).toBeVisible()
})

test('E2E-7.1-04 fail: email already registered', async ({ page }) => {
  await register(page, email, PASSWORD)
  await expect(page.getByText('Email already registered')).toBeVisible()
})

test('E2E-7.1-05 pass: login with the new account', async ({ page }) => {
  await login(page, PASSWORD)
  await expect(page).toHaveURL(/\/dashboard/)
})

test('E2E-7.1-06 fail: login with a wrong password', async ({ page }) => {
  await login(page, 'WrongPass1!')
  await expect(page.getByText('Invalid email or password')).toBeVisible()
  await expect(page).toHaveURL(/\/login/)
})

test('E2E-7.1-07 fail: a private page without login goes to login', async ({ page }) => {
  await page.goto('/ai-content')
  await expect(page).toHaveURL(/\/login/)
})

test('E2E-7.1-08 pass: forgot password gives the same safe message', async ({ page }) => {
  await page.goto('/forgot-password')
  await page.getByPlaceholder('hanan@postifyai.com').fill(email)
  await page.getByRole('button', { name: 'Send Reset Link' }).click()
  await expect(page.getByText('If that email is registered, a reset link has been sent')).toBeVisible()
})

test('E2E-7.1-09 fail: reset password with a fake link', async ({ page }) => {
  await page.goto('/reset-password/fake-token-123')
  const boxes = page.locator('input[type=password]')
  await boxes.nth(0).fill('NewPassword1!')
  await boxes.nth(1).fill('NewPassword1!')
  await page.getByRole('button', { name: 'Reset Password' }).click()
  await expect(page.getByText('Reset link is invalid or has expired')).toBeVisible()
})

test('E2E-7.1-10 pass + fail: settings profile update, wrong current password', async ({ page }) => {
  await loggedIn(page)
  await page.goto('/settings')
  await page.locator('form').first().locator('input').first().fill('E2E Renamed')
  await page.getByRole('button', { name: 'Save Profile' }).click()
  await expect(page.getByText('Profile updated')).toBeVisible()

  await page.getByPlaceholder('Leave empty if you signed up with Google').fill('WrongPass1!')
  await page.getByPlaceholder('At least 8 characters').fill('NewPassword1!')
  await page.getByRole('button', { name: 'Update Password' }).click()
  await expect(page.getByText('Current password is incorrect')).toBeVisible()
})

test('E2E-7.1-11 fail: a creator cannot open the admin panel', async ({ page }) => {
  await loggedIn(page)
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/dashboard/)
})

test('E2E-7.1-12 pass: logout goes to login and locks private pages', async ({ page }) => {
  await loggedIn(page)
  await page.getByRole('button', { name: 'Logout' }).click()
  await expect(page).toHaveURL(/\/login/)
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login/)
})
