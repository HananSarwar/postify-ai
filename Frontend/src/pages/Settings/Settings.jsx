import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import { Message } from '../../components/common/AuthCard'
import { updateUser } from '../../redux/slices/authSlice'
import { updateProfileAPI, changePasswordAPI } from '../../services/authService'

const Settings = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  const [profile, setProfile] = useState({ name: user?.name || '', avatar_url: user?.avatar_url || '' })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' })
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' })

  const saveProfile = async (e) => {
    e.preventDefault()
    try {
      const data = await updateProfileAPI(profile)
      dispatch(updateUser(data.user))
      setProfileMsg({ type: 'success', text: 'Profile updated' })
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Could not update profile' })
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    try {
      const data = await changePasswordAPI(passwords)
      setPasswords({ currentPassword: '', newPassword: '' })
      setPasswordMsg({ type: 'success', text: data.message })
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.message || 'Could not change password' })
    }
  }

  return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1 }}>
        <TopBar title="Settings" />
        <div style={{ padding: '80px 24px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>

          <form className="card" onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '15px' }}>Profile</h3>
            <Message type={profileMsg.type} text={profileMsg.text} />
            <div>
              <label className="label">Full name</label>
              <input className="input-field" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Email (cannot be changed)</label>
              <input className="input-field" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
            </div>
            <div>
              <label className="label">Avatar URL</label>
              <input className="input-field" placeholder="https://..." value={profile.avatar_url} onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })} />
            </div>
            <div>
              <label className="label">Role</label>
              <div style={{ textTransform: 'capitalize', color: 'var(--accent)' }}>{user?.role}</div>
            </div>
            <button className="btn-primary" type="submit">Save Profile</button>
          </form>

          <form className="card" onSubmit={savePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '15px' }}>Change Password</h3>
            <Message type={passwordMsg.type} text={passwordMsg.text} />
            <div>
              <label className="label">Current password</label>
              <input className="input-field" type="password" placeholder="Leave empty if you signed up with Google" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
            </div>
            <div>
              <label className="label">New password</label>
              <input className="input-field" type="password" placeholder="At least 8 characters" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required />
            </div>
            <button className="btn-primary" type="submit">Update Password</button>
          </form>

        </div>
      </div>
    </div>
  )
}

export default Settings
