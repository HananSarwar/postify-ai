import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import ClassifyTester from './ClassifyTester'
import Benchmark from './Benchmark'
import { errorBox } from '../AIContent/styles'
import { getRouterStatsAPI } from '../../services/aiService'
import { cell, usd, seconds } from './format'

const OUTCOME_BADGE = { ok: 'badge-success', low_quality: 'badge-warning', error: 'badge-error' }

// 7.5: which model answered each AI step, what it cost and how long it took
const AIRouter = () => {
  const { user } = useSelector((state) => state.auth)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    getRouterStatsAPI()
      .then(setStats)
      .catch((err) => setError(err.response?.data?.message || 'Could not load router stats'))
  }, [])

  useEffect(load, [load])

  const totals = stats?.totals

  return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1 }}>
        <TopBar title="AI Model Router" />
        <div style={{ padding: '80px 24px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {error && <div style={errorBox}>{error}</div>}

          {totals && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
              {[
                ['AI calls', totals.calls],
                ['Answered locally', `${totals.localShare}%`],
                ['Escalated to cloud', totals.escalations],
                ['Total cost', usd(totals.cost)],
                ['Avg time per call', seconds(totals.avgLatencyMs)],
              ].map(([label, value]) => (
                <div className="card" key={label}>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{label}</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, marginTop: '6px' }}>{value}</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
            <ClassifyTester />
            {user?.role === 'admin' && <Benchmark onDone={load} />}
          </div>

          {stats && (
            <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
              <div style={{ padding: '14px 16px', fontWeight: 600 }}>Recent AI calls</div>
              {stats.recent.length === 0 ? (
                <div style={{ padding: '0 16px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>No AI calls yet. Generate some content first.</div>
              ) : (
                <table data-testid="recent" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: 'var(--text-secondary)' }}>
                      {['Time', 'Task', 'Level', 'Model', 'Result', 'Tokens', 'Cost', 'Time taken'].map((h) => <th key={h} style={cell}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent.map((log) => (
                      <tr key={log._id} title={log.error || log.reason}>
                        <td style={cell}>{new Date(log.createdAt).toLocaleTimeString()}</td>
                        <td style={cell}>{log.task}</td>
                        <td style={cell}>{log.level}</td>
                        <td style={cell}>{log.model} {log.escalated && <span className="badge badge-warning">escalated</span>}</td>
                        <td style={cell}><span className={`badge ${OUTCOME_BADGE[log.outcome]}`}>{log.outcome.replace('_', ' ')}</span></td>
                        <td style={cell}>{log.tokensIn + log.tokensOut}</td>
                        <td style={cell}>{usd(log.cost)}</td>
                        <td style={cell}>{seconds(log.latencyMs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AIRouter
