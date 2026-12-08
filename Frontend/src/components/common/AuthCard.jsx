import { Link } from 'react-router-dom'
import { PostifyLogo } from '../../assets/icons'

// Shared frame for login, register, forgot and reset password screens
const AuthCard = ({ title, subtitle, children }) => (
  <div style={{
    minHeight: '100vh',
    background: 'radial-gradient(circle at 15% 20%, rgba(233,69,96,0.08), transparent 40%), radial-gradient(circle at 85% 80%, rgba(15,52,96,0.35), transparent 45%), var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
  }}>
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: '20px',
      padding: '36px 30px',
      width: '100%',
      maxWidth: '420px',
    }}>
      <Link to="/" title="Back to home" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '14px' }}>
        <PostifyLogo size={40} />
        <div>
          <div style={{ fontSize: '20px', fontWeight: '700' }}>Postify AI</div>
          <div style={{ fontSize: '12px', color: 'var(--accent)' }}>Social Media Manager</div>
        </div>
      </Link>

      <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: '700' }}>{title}</h1>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px', margin: '4px 0 22px' }}>
        {subtitle}
      </p>

      {children}
    </div>
  </div>
)

export const Message = ({ type = 'error', text }) => text ? (
  <div style={{
    background: `var(--${type}-bg)`,
    color: `var(--${type})`,
    border: `1px solid var(--${type})`,
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '13px',
    marginBottom: '14px',
  }}>
    {text}
  </div>
) : null

export default AuthCard
