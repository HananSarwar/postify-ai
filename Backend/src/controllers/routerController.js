import crypto from 'crypto'
import AiLog from '../models/aiLogModel.js'
import { MODELS } from '../config/aiModels.js'
import { TASKS, classify, askAI } from '../services/routerService.js'

// @route POST /api/router/classify   FE-1: show the routing decision without calling a model
export const classifyTask = (req, res) => {
  const { task, prompt } = req.body
  if (!TASKS[task]) return res.status(400).json({ message: `task must be one of: ${Object.keys(TASKS).join(', ')}` })
  if (typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ message: 'prompt is required' })
  if (prompt.length > 10000) return res.status(400).json({ message: 'prompt must be 10000 characters or less' })

  const decision = classify(task, prompt)
  res.json({ ...decision, model: MODELS[decision.tier].name })
}

// @route GET /api/router/stats   FE-3: cost and latency per model, for all users (admin only)
export const getStats = async (req, res) => {
  try {
    const [models, recent] = await Promise.all([
      AiLog.aggregate([
        {
          $group: {
            _id: { model: '$model', tier: '$tier' },
            calls: { $sum: 1 },
            ok: { $sum: { $cond: [{ $eq: ['$outcome', 'ok'] }, 1, 0] } },
            escalations: { $sum: { $cond: ['$escalated', 1, 0] } },
            tokens: { $sum: { $add: ['$tokensIn', '$tokensOut'] } },
            cost: { $sum: '$cost' },
            avgLatencyMs: { $avg: '$latencyMs' },
          },
        },
        { $sort: { calls: -1 } },
      ]),
      AiLog.find().sort({ createdAt: -1 }).limit(20).lean(),
    ])

    const sum = (key) => models.reduce((total, m) => total + m[key], 0)
    const calls = sum('calls')
    const answers = sum('ok')
    const localAnswers = models.filter((m) => m._id.tier === 'local').reduce((total, m) => total + m.ok, 0)

    res.json({
      totals: {
        calls,
        cost: sum('cost'),
        escalations: sum('escalations'),
        // share of good answers that came from the free local model
        localShare: answers ? Math.round((localAnswers / answers) * 100) : 0,
        avgLatencyMs: calls ? Math.round(models.reduce((total, m) => total + m.avgLatencyMs * m.calls, 0) / calls) : 0,
      },
      models: models.map(({ _id, avgLatencyMs, ...rest }) => ({ ..._id, ...rest, avgLatencyMs: Math.round(avgLatencyMs) })),
      recent,
    })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Server error' })
  }
}

// FE-4: a few fixed tasks, the same for every run, so results can be compared
const SAMPLE = 'Topic: Summer sale, 40% off all clothing\nPlatform: instagram\nTone: casual\nLanguage: English'
const BENCH_TASKS = [
  { task: 'outline', check: (o) => typeof o.hook === 'string', prompt: `You plan social media posts.\n${SAMPLE}\nReturn JSON: {"hook": "opening idea", "angle": "why it is interesting"}` },
  { task: 'design', check: (o) => typeof o.headline === 'string', prompt: `You are a graphic designer.\n${SAMPLE}\nReturn JSON: {"headline": "max 8 words", "layout": "centered"}` },
  { task: 'polish', check: (o) => Array.isArray(o.variants) && o.variants.length >= 3, prompt: `You write social media captions.\n${SAMPLE}\nWrite 3 different captions. Return JSON: {"variants": ["caption 1", "caption 2", "caption 3"]}` },
]

// @route POST /api/router/benchmark   FE-4 (admin): cloud-only vs local-only vs hybrid on the same tasks
export const runBenchmark = async (req, res) => {
  const runId = crypto.randomUUID()

  try {
    const results = []
    for (const mode of ['cloud', 'local', 'hybrid']) {
      let passed = 0
      for (const t of BENCH_TASKS) {
        passed += await askAI({ ...t, mode, userId: req.user._id, benchmark: runId }).then(() => 1, () => 0)
      }
      const logs = await AiLog.find({ benchmark: runId, mode }).lean()
      results.push({
        mode,
        tasks: BENCH_TASKS.length,
        passed,
        modelCalls: logs.length,
        cost: logs.reduce((total, l) => total + l.cost, 0),
        totalLatencyMs: logs.reduce((total, l) => total + l.latencyMs, 0),
      })
    }
    res.json({ runId, results })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Benchmark failed' })
  }
}
