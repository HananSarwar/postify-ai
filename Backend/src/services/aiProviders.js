import gemini from '../config/gemini.js'

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'

// One function per AI provider. Each takes a model name and a prompt asking for JSON,
// and returns the text plus token counts (used for the cost log).
export const providers = {
  ollama: async (model, prompt) => {
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, format: 'json', stream: false, options: { temperature: 0.8 } }),
      signal: AbortSignal.timeout(120000),
    })
    if (!res.ok) throw new Error(`Ollama answered ${res.status}, is "${model}" pulled?`)
    const data = await res.json()
    return { text: data.response, tokensIn: data.prompt_eval_count || 0, tokensOut: data.eval_count || 0 }
  },

  gemini: async (model, prompt) => {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is missing in .env')
    const res = await gemini.models.generateContent({
      model,
      contents: prompt,
      config: { temperature: 0.8, responseMimeType: 'application/json' },
    })
    return { text: res.text, tokensIn: res.usageMetadata?.promptTokenCount || 0, tokensOut: res.usageMetadata?.candidatesTokenCount || 0 }
  },
}
