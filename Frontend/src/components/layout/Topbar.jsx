import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { logout } from '../../redux/slices/authSlice'
import { logoutAPI } from '../../services/authService'
import ThemeToggle from '../common/ThemeToggle'

const TopBar = ({ title }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = async () => {
    await logoutAPI().catch(() => {})
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div style={{
      height: '56px',
      background: 'var(--bg-secondary)',
      borderBottom: '0.5px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'fixed',
      top: 0,
      left: '200px',
      right: 0,
      zIndex: 99,
    }}>
      <div style={{ fontSize: '15px', fontWeight: '500', color: 'var(--text-primary)' }}>
        {title || `Good morning, ${user?.name?.split(' ')[0]} 👋`}
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <ThemeToggle />
      <button style={{
        background: 'var(--accent)',
        color: 'var(--on-accent)',
        border: 'none',
        padding: '7px 16px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
      }}>
        + New Post
      </button>
      <button onClick={handleLogout} className="btn-outline" style={{ padding: '7px 16px', fontSize: '12px' }}>
        Logout
      </button>
      </div>
    </div>
  )
}

export default TopBar