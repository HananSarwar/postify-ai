import { useState } from 'react'
import { errorBox } from '../AIContent/styles'
import { classifyTaskAPI } from '../../services/aiService'

const TASKS = ['outline', 'design', 'drafts', 'polish', 'script']

// FE-1: try the router's decision on any prompt, no model is called
const ClassifyTester = () => {
  const [task, setTask] = useState('outline')
  const [prompt, setPrompt] = useState('Topic: Summer sale, 40% off\nLanguage: English')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleCheck = async () => {
    setError('')
    try {
      setResult(await classifyTaskAPI({ task, prompt }))
    } catch (err) {
      setResult(null)
      setError(err.response?.data?.message || 'Could not classify')
    }
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <b style={{ fontSize: '14px' }}>Routing rules preview</b>
      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Shows which model would answer, without calling any AI.</span>
      <select className="input-field" value={task} onChange={(e) => setTask(e.target.value)} aria-label="Task">
        {TASKS.map((t) => <option key={t}>{t}</option>)}
      </select>
      <textarea className="input-field" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="Prompt" />
      {error && <div style={errorBox}>{error}</div>}
      <button className="btn-outline" onClick={handleCheck}>Which model would answer?</button>

      {result && (
        <div data-testid="decision" style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div>
            <span className={`badge ${result.level === 'simple' ? 'badge-success' : 'badge-warning'}`}>{result.level}</span>{' '}
            → <b>{result.model}</b> ({result.tier}){result.private && ' · private data'}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>Why: {result.reason}</div>
        </div>
      )}
    </div>
  )
}

export default ClassifyTester
