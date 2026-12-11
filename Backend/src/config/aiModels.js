// FE-1: the two model tiers the router chooses from.
// Prices are USD per 1 million tokens (estimates, check the provider's price page).
// The local model runs on our own machine through Ollama, so each call costs nothing.
export const MODELS = {
  local: { provider: 'ollama', name: process.env.OLLAMA_MODEL || 'llama3.2', priceIn: 0, priceOut: 0 },
  cloud: { provider: 'gemini', name: 'gemini-3.5-flash', priceIn: 0.3, priceOut: 2.5 },
}
