import { useDispatch, useSelector } from 'react-redux'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import Chips from './Chips'
import BriefForm from './BriefForm'
import CaptionResult from './CaptionResult'
import DesignResult from './DesignResult'
import ScriptResult from './ScriptResult'
import ImageResize from './ImageResize'
import { errorBox } from './styles'
import { generateContent, setBrief, setBriefId, setTab, setDuration, setError } from '../../redux/slices/contentSlice'

const tabs = {
  captions: { button: '✦ Generate captions', wait: 'Planning, drafting and polishing 3 versions...' },
  design: { button: '✦ Suggest design', wait: 'Designing with your brand colours...' },
  'video script': { button: '✦ Write video script', wait: 'Writing scenes...' },
}

// 7.7 image tab has no AI call, so it sits outside the tabs above
const tabNames = [...Object.keys(tabs), 'optimize image']

const AIContent = () => {
  const dispatch = useDispatch()
  const { brief, briefId, tab, duration, results, loading, error } = useSelector((state) => state.content)

  const handleGenerate = () => {
    if (!brief.topic.trim()) return dispatch(setError('Please enter a topic first'))
    dispatch(generateContent({ tab, data: { ...brief, briefId: briefId || undefined, duration: Number(duration) } }))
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
            <BriefForm
              brief={brief}
              setBrief={(value) => dispatch(setBrief(value))}
              briefId={briefId}
              setBriefId={(value) => dispatch(setBriefId(value))}
              setError={(value) => dispatch(setError(value))}
            />
          </div>

          <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Chips options={tabNames} value={tab} onChange={(value) => dispatch(setTab(value))} />

            {tab === 'optimize image' ? (
              <ImageResize />
            ) : (
              <>
                {tab === 'video script' && (
                  <div>
                    <div className="label">Video length (seconds)</div>
                    <Chips options={['15', '30', '60']} value={duration} onChange={(value) => dispatch(setDuration(value))} />
                  </div>
                )}

                {error && <div style={errorBox}>{error}</div>}

                <button className="btn-primary" onClick={handleGenerate} disabled={loading[tab]}>
                  {loading[tab] ? '⏳ ' + tabs[tab].wait : tabs[tab].button}
                </button>

                {!result && !loading[tab] && (
                  <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '40px' }}>
                    Fill in the brief on the left, then generate.
                  </div>
                )}

                {result && tab === 'captions' && <CaptionResult key={result.id} result={result} />}
                {result && tab === 'design' && <DesignResult design={result} />}
                {result && tab === 'video script' && <ScriptResult script={result} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIContent
