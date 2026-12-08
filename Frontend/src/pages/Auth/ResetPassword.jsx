import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { resetPasswordAPI } from '../../services/authService'
import AuthCard, { Message } from '../../components/common/AuthCard'

const ResetPassword = () => {
  const { token } = useParams()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) return setStatus({ type: 'error', text: 'Password must be at least 8 characters' })
    if (form.password !== form.confirm) return setStatus({ type: 'error', text: 'Passwords do not match' })

    setLoading(true)
    try {
      const data = await resetPasswordAPI(token, form.password)
      setStatus({ type: 'success', text: data.message })
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Could not reset password' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Set a new password" subtitle="Choose a password with at least 8 characters">
      <Message type={status.type} text={status.text} />

      {status.type !== 'success' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label className="label">New password</label>
            <input className="input-field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input className="input-field" type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Reset Password'}
          </button>
        </form>
      )}

      <p style={{ textAlign: 'center', fontSize: '13px', marginTop: '20px' }}>
        <Link to="/login" className="link">Back to login</Link>
      </p>
    </AuthCard>
  )
}

export default ResetPassword
