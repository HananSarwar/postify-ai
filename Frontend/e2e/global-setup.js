import fs from 'fs'
import { signup, authFile } from './helpers.js'

// Runs once before all tests: makes one test user and saves its login,
// so each test starts logged in without calling signup again (signup is rate limited)
export default async (config) => {
  const auth = await signup('shared')
  if (!auth.token) throw new Error(`Signup failed (${auth.message}). Is the backend running on port 5000?`)

  fs.mkdirSync('e2e/.auth', { recursive: true })
  fs.writeFileSync(authFile, JSON.stringify({
    cookies: [],
    origins: [{
      origin: config.projects[0].use.baseURL,
      localStorage: [
        { name: 'token', value: auth.token },
        { name: 'refreshToken', value: auth.refreshToken },
        { name: 'user', value: JSON.stringify(auth.user) },
      ],
    }],
  }))
}
