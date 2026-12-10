import { useState } from 'react'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import Chips from './Chips'
import BriefForm from './BriefForm'
import emptyBrief from './emptyBrief'
import CaptionResult from './CaptionResult'
import DesignResult from './DesignResult'
import ScriptResult from './ScriptResult'
import { generateCaptionsAPI, generateDesignAPI, generateScriptAPI } from '../../services/aiService'

const tabs = {
  captions: { api: generateCaptionsAPI, button: '✦ Generate captions', wait: 'Planning, drafting and polishing 3 versions...' },
  design: { api: generateDesignAPI, button: '✦ Suggest design', wait: 'Designing with your brand colours...' },
  'video script': { api: generateScriptAPI, button: '✦ Write video script', wait: 'Writing scenes...' },
}

const AIContent = () => {
  const [brief, setBrief] = useState(emptyBrief)
  const [briefId, setBriefId] = useState('')
  const [tab, setTab] = useState('captions')
  const [duration, setDuration] = useState('30')
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    if (!brief.topic.trim()) {
      setError('Please enter a topic first')
      return
    }
    setLoading(true)
    setError('')
    try {
      const data = await tabs[tab].api({ ...brief, briefId: briefId || undefined, duration: Number(duration) })
      setResults({ ...results, [tab]: data })
    } catch (err) {
      setError(err.response?.data?.message || 'Generation failed, please try again')
    } finally {
      setLoading(false)
    }
  }

  const result = results[tab]

  return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1 }}>
        <TopBar title="AI Content Generator" />
        <div style={{ padding: '80px 24px 24px', display: 'grid', gridTemplateColumns: '380px 1fr', gap: '16px', alignItems: 'start' }}>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '14px' }}>≋ Content brief</div>
            <BriefForm brief={brief} setBrief={setBrief} briefId={briefId} setBriefId={setBriefId} setError={setError} />
          </div>

          <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Chips options={Object.keys(tabs)} value={tab} onChange={setTab} />

            {tab === 'video script' && (
              <div>
                <div className="label">Video length (seconds)</div>
                <Chips options={['15', '30', '60']} value={duration} onChange={setDuration} />
              </div>
            )}

            {error && (
              <div style={{ background: 'var(--error-bg)', color: 'var(--error)', padding: '8px 12px', borderRadius: '8px', fontSize: '12px' }}>
                {error}
              </div>
            )}

            <button className="btn-primary" onClick={handleGenerate} disabled={loading}>
              {loading ? '⏳ ' + tabs[tab].wait : tabs[tab].button}
            </button>

            {!result && !loading && (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '40px' }}>
                Fill in the brief on the left, then generate.
              </div>
            )}

            {result && tab === 'captions' && <CaptionResult key={result.id} result={result} />}
            {result && tab === 'design' && <DesignResult design={result} />}
            {result && tab === 'video script' && <ScriptResult script={result} />}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIContent
