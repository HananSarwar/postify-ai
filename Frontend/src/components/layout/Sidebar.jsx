import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { PostifyLogo } from '../../assets/icons'

const navItems = [
  { label: 'Dashboard', icon: '⊞', path: '/dashboard' },
  { label: 'AI Content', icon: '✦', path: '/ai-content' },
  { label: 'AI Router', icon: '⇄', path: '/ai-router', adminOnly: true },
  { label: 'Design Editor', icon: '◈', path: '/design-editor' },
  { label: 'Schedule', icon: '◷', path: '/schedule' },
  { label: 'Analytics', icon: '◫', path: '/analytics' },
]

const manageItems = [
  { label: 'Team', icon: '◉', path: '/team' },
  { label: 'Brand Kit', icon: '❖', path: '/brand-kit' },
  { label: 'Connected', icon: '⌘', path: '/connected' },
  { label: 'Trends', icon: '↗', path: '/trends' },
  { label: 'Admin', icon: '⛨', path: '/admin', adminOnly: true },
  { label: 'Settings', icon: '⚙', path: '/settings' },
]

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth)
  // admin-only links are hidden from other roles
  const visible = (item) => !item.adminOnly || user?.role === 'admin'

  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '9px 12px',
    borderRadius: '8px',
    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
    background: isActive ? 'var(--accent-soft)' : 'transparent',
    borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
    textDecoration: 'none',
    fontSize: '13px',
    marginBottom: '2px',
    transition: 'all 0.2s',
  })

  return (
    <div style={{
      width: '200px',
      background: 'var(--bg-secondary)',
      borderRight: '0.5px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '0.5px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <PostifyLogo size={30} />
          <div>
            <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>
              Postify AI
            </div>
            <div style={{ fontSize: '11px', color: 'var(--accent)', marginTop: '2px' }}>
              Social Media Manager
            </div>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <div style={{ padding: '12px 8px', flex: 1, overflowY: 'auto' }}>
        {navItems.filter(visible).map((item) => (
          <NavLink key={item.path} to={item.path} style={linkStyle}>
            <span style={{ fontSize: '15px' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <div style={{
          fontSize: '10px',
          color: 'var(--text-muted)',
          padding: '12px 10px 4px',
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
        }}>
          Manage
        </div>

        {manageItems
          .filter(visible)
          .map((item) => (
          <NavLink key={item.path} to={item.path} style={linkStyle}>
            <span style={{ fontSize: '15px' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </div>

      {/* User avatar */}
      <div style={{
        padding: '12px 16px',
        borderTop: '0.5px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--on-accent)',
            fontSize: '11px',
            fontWeight: '600',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>{user?.name}</div>
            <div style={{ fontSize: '10px', color: 'var(--accent)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar