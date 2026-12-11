import { useState } from 'react'
import { errorBox } from '../AIContent/styles'
import { runBenchmarkAPI } from '../../services/aiService'
import { cell, usd, seconds } from './format'

// FE-4 (admin): the same tasks with cloud only, local only and the hybrid router
const Benchmark = ({ onDone }) => {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRun = async () => {
    setLoading(true)
    setError('')
    try {
      setResults((await runBenchmarkAPI()).results)
      onDone()
    } catch (err) {
      setError(err.response?.data?.message || 'Benchmark failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <b style={{ fontSize: '14px' }}>Benchmark: cloud vs local vs hybrid</b>
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Runs 3 fixed tasks in each mode. With a local model on CPU this can take a minute or two.</div>
      {error && <div style={errorBox}>{error}</div>}
      <button className="btn-primary" onClick={handleRun} disabled={loading}>
        {loading ? '⏳ Running benchmark...' : 'Run benchmark'}
      </button>

      {results.length > 0 && (
        <table data-testid="benchmark" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ color: 'var(--text-secondary)' }}>
              {['Mode', 'Tasks passed', 'Model calls', 'Cost', 'Total time'].map((h) => <th key={h} style={cell}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.mode}>
                <td style={{ ...cell, textTransform: 'capitalize' }}>{r.mode}</td>
                <td style={cell}>{r.passed} / {r.tasks}</td>
                <td style={cell}>{r.modelCalls}</td>
                <td style={cell}>{usd(r.cost)}</td>
                <td style={cell}>{seconds(r.totalLatencyMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Benchmark
