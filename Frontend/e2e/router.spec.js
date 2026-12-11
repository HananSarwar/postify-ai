import { test, expect } from '@playwright/test'
import { API, token } from './helpers.js'

// Module 7.5 cost-aware model router (FE-1 to FE-4), pass + fail cases.
// Classification uses the real backend; stats and benchmark answers are faked so no model is called.
const fakeStats = {
  totals: { calls: 3, cost: 0.00255, escalations: 1, localShare: 33, avgLatencyMs: 2400 },
  models: [],
  recent: [
    { _id: '1', createdAt: new Date().toISOString(), task: 'outline', level: 'simple', model: 'llama3.2', outcome: 'low_quality', escalated: false, tokensIn: 100, tokensOut: 20, cost: 0, latencyMs: 3000 },
    { _id: '2', createdAt: new Date().toISOString(), task: 'outline', level: 'simple', model: 'gemini-3.5-flash', outcome: 'ok', escalated: true, tokensIn: 100, tokensOut: 60, cost: 0.0002, latencyMs: 1500 },
  ],
}
const fakeBenchmark = {
  runId: 'r1',
  results: [
    { mode: 'cloud', tasks: 3, passed: 3, modelCalls: 3, cost: 0.004, totalLatencyMs: 6000 },
    { mode: 'local', tasks: 3, passed: 2, modelCalls: 3, cost: 0, totalLatencyMs: 20000 },
    { mode: 'hybrid', tasks: 3, passed: 3, modelCalls: 4, cost: 0.002, totalLatencyMs: 12000 },
  ],
}

// canned router decisions: the real rules are tested in the backend (ATC-7.5-01..07)
const decisions = {
  outline: { level: 'simple', tier: 'local', model: 'llama3.2', private: false, reason: 'outline is a simple task' },
  polish: { level: 'complex', tier: 'cloud', model: 'gemini-3.5-flash', private: false, reason: 'polish is a complex task' },
}

const ask = async (page, task, prompt) => {
  await page.getByLabel('Task').selectOption(task)
  await page.getByLabel('Prompt').fill(prompt)
  await page.getByRole('button', { name: 'Which model would answer?' }).click()
}

// the shared test user is a creator, so show the page as an admin and fake the admin-only answers
const openAsAdmin = async (page) => {
  await page.goto('/dashboard')
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('user'))
    localStorage.setItem('user', JSON.stringify({ ...user, role: 'admin' }))
  })
  await page.route('**/api/router/stats', (route) => route.fulfill({ json: fakeStats }))
  await page.route('**/api/router/benchmark', (route) => route.fulfill({ json: fakeBenchmark }))
  await page.route('**/api/router/classify', (route) => {
    const { task, prompt } = route.request().postDataJSON()
    if (!prompt.trim()) return route.fulfill({ status: 400, json: { message: 'prompt is required' } })
    route.fulfill({ json: decisions[task] })
  })
  await page.reload()
  await page.getByRole('link', { name: 'AI Router' }).click()
}

test.describe('admin', () => {
  test.beforeEach(async ({ page }) => openAsAdmin(page))

  test('E2E-7.5-01 pass: router page shows usage totals', async ({ page }) => {
    for (const label of ['AI calls', 'Answered locally', 'Escalated to cloud', 'Total cost', 'Avg time per call']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible()
    }
    await expect(page.getByText('Routing rules preview')).toBeVisible()
  })

  test('E2E-7.5-02 pass: a simple task shows the local model', async ({ page }) => {
    await ask(page, 'outline', 'Topic: Summer sale')
    await expect(page.getByTestId('decision')).toContainText('simple → llama3.2 (local)')
  })

  test('E2E-7.5-03 pass: a complex task shows the cloud model', async ({ page }) => {
    await ask(page, 'polish', 'Topic: Summer sale')
    await expect(page.getByTestId('decision')).toContainText('complex → gemini-3.5-flash (cloud)')
  })

  test('E2E-7.5-04 fail: empty prompt is refused', async ({ page }) => {
    await ask(page, 'outline', ' ')
    await expect(page.getByText('prompt is required')).toBeVisible()
  })

  test('E2E-7.5-05 pass: recent calls show the model, escalation and cost', async ({ page }) => {
    const table = page.getByTestId('recent')
    await expect(table).toContainText('llama3.2')
    await expect(table).toContainText('low quality')
    await expect(table.getByText('escalated')).toBeVisible()
    await expect(page.getByText('33%')).toBeVisible()
  })

  test('E2E-7.5-06 pass: admin runs the benchmark', async ({ page }) => {
    await page.getByRole('button', { name: 'Run benchmark' }).click()
    const table = page.getByTestId('benchmark')
    await expect(table.locator('tbody tr')).toHaveCount(3)
    await expect(table).toContainText('hybrid')
    await expect(table).toContainText('$0.00000')
  })
})

test('E2E-7.5-07 fail: a creator does not see the AI Router link or page', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('link', { name: 'AI Router' })).toHaveCount(0)
  await page.goto('/ai-router')
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('E2E-7.5-08 fail: a creator gets 403 from every router API', async ({ request }) => {
  const headers = { Authorization: `Bearer ${token()}` }
  const stats = await request.get(`${API}/router/stats`, { headers })
  const classify = await request.post(`${API}/router/classify`, { headers, data: { task: 'outline', prompt: 'hi' } })
  const bench = await request.post(`${API}/router/benchmark`, { headers })
  expect([stats.status(), classify.status(), bench.status()]).toEqual([403, 403, 403])
})
