import { useState } from 'react'
import CopyButton from './CopyButton'
import PlatformPicker from './PlatformPicker'
import { platforms } from './emptyBrief'
import { box, errorBox } from './styles'
import { optimizeTextAPI } from '../../services/aiService'

// 7.7 FE-1 + FE-2: the chosen caption becomes a ready post for each platform
const OptimizeCaption = ({ caption, hashtags }) => {
  const [chosen, setChosen] = useState(platforms)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleOptimize = async () => {
    if (!chosen.length) return setError('Pick at least one platform')
    setLoading(true)
    setError('')
    try {
      const data = await optimizeTextAPI({ caption, hashtags, platforms: chosen })
      setResults(data.results)
    } catch (err) {
      setError(err.response?.data?.message || 'Optimization failed, please try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div data-testid="optimize-caption" className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <b style={{ color: 'var(--text-primary)', fontSize: '14px' }}>⚙ Optimize this caption for each platform</b>
      <PlatformPicker value={chosen} onChange={setChosen} />
      {error && <div style={errorBox}>{error}</div>}

      <button className="btn-outline" onClick={handleOptimize} disabled={loading}>
        {loading ? '⏳ Optimizing...' : 'Optimize captions + hashtags'}
      </button>

      {results.map((r) => (
        <div key={r.platform} className="card" data-testid={`result-${r.platform}`} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ textTransform: 'capitalize', color: 'var(--text-primary)', fontSize: '14px' }}>{r.platform}</b>
            <span className="badge badge-success">{r.length} / {r.limit} chars · {r.hashtags.length} hashtags</span>
          </div>
          <div style={box}>{r.post}</div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            {r.changes.map((c) => <li key={c}>{c}</li>)}
            {r.warnings.map((w) => <li key={w} style={{ color: 'var(--warning)' }}>⚠ {w}</li>)}
          </ul>
          <CopyButton text={r.post} label={`Copy ${r.platform} post`} className="btn-outline" />
        </div>
      ))}
    </div>
  )
}

export default OptimizeCaption
