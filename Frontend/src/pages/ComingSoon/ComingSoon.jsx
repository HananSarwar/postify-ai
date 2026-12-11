import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'

// One page for every sidebar item that is not built yet
const ComingSoon = ({ title, module, about }) => (
  <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
    <Sidebar />
    <div style={{ marginLeft: '200px', flex: 1 }}>
      <TopBar title={title} />
      <div style={{ padding: '80px 24px 24px', display: 'flex', justifyContent: 'center' }}>
        <div className="card" style={{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '40px 28px', marginTop: '40px' }}>
          <div style={{ fontSize: '40px' }}></div>
          <h2 style={{ fontSize: '20px', margin: '12px 0 6px', color: 'var(--text-primary)' }}>{title} is under development</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{about}</p>
          <span className="badge badge-neutral" style={{ display: 'inline-block', marginTop: '14px' }}>Coming soon · {module}</span>
        </div>
      </div>
    </div>
  </div>
)

export default ComingSoon
