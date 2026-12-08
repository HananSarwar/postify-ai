import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPasswordAPI } from '../../services/authService'
import AuthCard, { Message } from '../../components/common/AuthCard'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await forgotPasswordAPI(email)
      setStatus({ type: 'success', text: data.message })
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Could not send reset link' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Forgot password?" subtitle="We'll email you a link to reset it">
      <Message type={status.type} text={status.text} />

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label className="label">Email address</label>
          <input className="input-field" type="email" placeholder="hanan@postifyai.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '13px', marginTop: '20px' }}>
        <Link to="/login" className="link">Back to login</Link>
      </p>
    </AuthCard>
  )
}

export default ForgotPassword
