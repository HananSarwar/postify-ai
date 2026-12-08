import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import { Message } from '../../components/common/AuthCard'
import { getUsersAPI, updateUserAPI } from '../../services/adminService'

const ROLES = ['admin', 'creator', 'reviewer', 'viewer']

const cell = { padding: '12px', borderBottom: '1px solid var(--border)', fontSize: '13px', textAlign: 'left' }

const Admin = () => {
  const { user: me } = useSelector((state) => state.auth)
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    getUsersAPI()
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.response?.data?.message || 'Could not load users'))
  }, [])

  const changeUser = async (id, changes) => {
    try {
      const data = await updateUserAPI(id, changes)
      setUsers(users.map((u) => (u._id === id ? { ...u, ...data.user } : u)))
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    }
  }

  const activeCount = users.filter((u) => u.isActive).length

  return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1 }}>
        <TopBar title="Admin Panel" />
        <div style={{ padding: '80px 24px 24px' }}>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
            {[
              ['Total members', users.length],
              ['Active', activeCount],
              ['Suspended', users.length - activeCount],
            ].map(([label, value]) => (
              <div className="card" key={label}>
                <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{label}</div>
                <div style={{ fontSize: '24px', fontWeight: '700', marginTop: '6px' }}>{value}</div>
              </div>
            ))}
          </div>

          <Message text={error} />

          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <div style={{ padding: '14px 16px', background: 'var(--bg-hover)', borderRadius: '10px 10px 0 0', fontWeight: '600' }}>
              User Management
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ color: 'var(--text-secondary)' }}>
                  {['Name', 'Email', 'Role', 'Connected', 'Last login', 'Status'].map((h) => (
                    <th key={h} style={{ ...cell, fontWeight: '500' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isMe = u._id === me?._id
                  return (
                    <tr key={u._id}>
                      <td style={cell}>{u.name}{isMe && <span style={{ color: 'var(--accent)' }}> (you)</span>}</td>
                      <td style={{ ...cell, color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td style={cell}>
                        <select
                          className="input-field"
                          style={{ padding: '6px 8px', width: 'auto', textTransform: 'capitalize' }}
                          value={u.role}
                          disabled={isMe}
                          onChange={(e) => changeUser(u._id, { role: e.target.value })}
                        >
                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </td>
                      <td style={{ ...cell, textTransform: 'capitalize' }}>{u.platforms.join(', ') || '—'}</td>
                      <td style={{ ...cell, color: 'var(--text-secondary)' }}>
                        {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                      </td>
                      <td style={cell}>
                        <button
                          className={`badge ${u.isActive ? 'badge-success' : 'badge-error'}`}
                          style={{ border: 'none', cursor: isMe ? 'default' : 'pointer' }}
                          disabled={isMe}
                          title={isMe ? '' : u.isActive ? 'Click to suspend' : 'Click to activate'}
                          onClick={() => changeUser(u._id, { isActive: !u.isActive })}
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Admin
