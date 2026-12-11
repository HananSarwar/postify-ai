import AiLog from '../models/aiLogModel.js'
import { MODELS } from '../config/aiModels.js'
import { providers } from './aiProviders.js'

// How hard each generation step is by nature
export const TASKS = {
  outline: 'simple',
  design: 'simple',
  drafts: 'complex',
  polish: 'complex',
  script: 'complex',
}

const LONG_PROMPT = 2500
// email, Pakistani mobile number or CNIC
const PRIVATE = /[\w.+-]+@[\w-]+\.[\w.]+|(\+92|\b0)3\d{2}[\s-]?\d{7}\b|\b\d{5}-\d{7}-\d\b/

// FE-1: decide simple or complex, and which tier should answer
export const classify = (task, prompt) => {
  let level = TASKS[task]
  const reasons = [`${task} is a ${level} task`]

  if (prompt.length > LONG_PROMPT) {
    level = 'complex'
    reasons.push('long prompt')
  }
  if (/Language: (?!English\b)\S/.test(prompt)) {
    level = 'complex'
    reasons.push('output is not in English, small local models are weak at it')
  }
  const isPrivate = PRIVATE.test(prompt)
  if (isPrivate) reasons.push('contains private data (email, phone or CNIC), so it stays on the local model')

  return { level, tier: isPrivate || level === 'simple' ? 'local' : 'cloud', private: isPrivate, reason: reasons.join('; ') }
}

const parse = (text) => {
  try {
    const out = JSON.parse(text)
    return out && typeof out === 'object' ? out : null
  } catch {
    return null
  }
}

// one timed call to one tier; never throws, the outcome says what happened
const callModel = async (tier, prompt, check, base) => {
  const model = MODELS[tier]
  const start = Date.now()
  const entry = { ...base, tier, model: model.name }
  try {
    const res = await providers[model.provider](model.name, prompt)
    const out = parse(res.text)
    const ok = Boolean(out && check(out))
    return {
      out: ok ? out : null,
      entry: {
        ...entry,
        outcome: ok ? 'ok' : 'low_quality',
        tokensIn: res.tokensIn,
        tokensOut: res.tokensOut,
        cost: (res.tokensIn * model.priceIn + res.tokensOut * model.priceOut) / 1e6,
        latencyMs: Date.now() - start,
      },
    }
  } catch (err) {
    return { out: null, entry: { ...entry, outcome: 'error', error: err.message.slice(0, 200), latencyMs: Date.now() - start } }
  }
}

// Every AI call in the app goes through here (SRS CON-6).
// FE-1 route, FE-2 escalate a weak or failed local answer to the cloud model, FE-3 log each attempt.
// mode 'local' or 'cloud' forces one tier (used by the benchmark).
export const askAI = async ({ task, prompt, userId = null, check = () => true, mode = 'hybrid', benchmark = '' }) => {
  const decision = classify(task, prompt)
  const base = { userId, task, level: decision.level, reason: decision.reason, mode, benchmark }

  const first = await callModel(mode === 'hybrid' ? decision.tier : mode, prompt, check, base)
  const attempts = [first]

  const canEscalate = mode === 'hybrid' && first.entry.tier === 'local' && !decision.private
  if (!first.out && canEscalate) {
    attempts.push(await callModel('cloud', prompt, check, { ...base, escalated: true }))
  }

  // a logging problem must never break generation
  await AiLog.insertMany(attempts.map((a) => a.entry)).catch((err) => console.error(err.message))

  const answer = attempts.at(-1)
  if (!answer.out) throw new Error(`AI ${task} failed: ${answer.entry.error || 'answer did not pass the quality check'}`)
  return answer.out
}
