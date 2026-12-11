// Shared by the router page and the benchmark table
export const cell = { padding: '10px 12px', borderBottom: '0.5px solid var(--border)', fontSize: '12px', textAlign: 'left' }
export const usd = (n) => `$${n.toFixed(5)}`
export const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`
