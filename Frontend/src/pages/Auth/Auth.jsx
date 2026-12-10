import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { loginStart, loginSuccess, loginFail, clearError } from '../../redux/slices/authSlice'
import { loginAPI, signupAPI, googleLoginAPI } from '../../services/authService'
import AuthCard, { Message } from '../../components/common/AuthCard'

// One screen with Login / Register tabs, as in the auth mockup
const Auth = ({ mode = 'login' }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error, token } = useSelector((state) => state.auth)

  const isLogin = mode === 'login'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)

  // Already logged in: no need to see login/register again
  if (token) return <Navigate to="/dashboard" />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const switchTab = (path) => {
    dispatch(clearError())
    navigate(path)
  }

  const finishLogin = async (request) => {
    dispatch(loginStart())
    try {
      dispatch(loginSuccess(await request()))
      navigate('/dashboard')
    } catch (err) {
      dispatch(loginFail(err.response?.data?.message || 'Something went wrong'))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isLogin && form.password.length < 8) {
      dispatch(loginFail('Password must be at least 8 characters'))
      return
    }
    if (!isLogin && form.password !== form.confirmPassword) {
      dispatch(loginFail('Passwords do not match'))
      return
    }
    finishLogin(() => (isLogin ? loginAPI(form) : signupAPI(form)))
  }

  const tabStyle = (active) => ({
    flex: 1,
    padding: '9px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '15px',
    fontWeight: active ? '600' : '400',
    cursor: 'pointer',
    background: active ? 'var(--accent)' : 'transparent',
    color: active ? 'var(--on-accent)' : 'var(--text-secondary)',
  })

  return (
    <AuthCard
      title={isLogin ? 'Welcome back' : 'Create your account'}
      subtitle={isLogin ? 'Sign in to your account to continue' : 'Start creating smarter social posts'}
    >
      <div style={{ display: 'flex', background: 'var(--bg-primary)', borderRadius: '10px', padding: '4px', marginBottom: '22px' }}>
        <button type="button" style={tabStyle(isLogin)} onClick={() => switchTab('/login')}>Login</button>
        <button type="button" style={tabStyle(!isLogin)} onClick={() => switchTab('/signup')}>Register</button>
      </div>

      <Message text={error} />

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {!isLogin && (
          <div>
            <label className="label">Full name</label>
            <input className="input-field" name="name" placeholder="Hanan Sarwar" value={form.name} onChange={handleChange} required />
          </div>
        )}

        <div>
          <label className="label">Email address</label>
          <input className="input-field" type="email" name="email" placeholder="hanan@postifyai.com" value={form.email} onChange={handleChange} required />
        </div>

        <div>
          <label className="label">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              className="input-field"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'}
              value={form.password}
              onChange={handleChange}
              required
              style={{ paddingRight: '60px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer' }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {!isLogin && (
          <div>
            <label className="label">Confirm password</label>
            <input
              className="input-field"
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Type the password again"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        )}

        {isLogin && (
          <div style={{ textAlign: 'right' }}>
            <Link to="/forgot-password" className="link">Forgot password?</Link>
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Please wait...' : isLogin ? 'Sign In →' : 'Create Account →'}
        </button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '20px 0 14px', color: 'var(--text-muted)', fontSize: '12px' }}>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        or continue with
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <GoogleLogin
          theme="filled_black"
          shape="pill"
          text="continue_with"
          onSuccess={(res) => finishLogin(() => googleLoginAPI(res.credential))}
          onError={() => dispatch(loginFail('Google sign-in failed'))}
        />
      </div>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <Link to={isLogin ? '/signup' : '/login'} className="link" onClick={() => dispatch(clearError())}>
          {isLogin ? 'Create one free' : 'Sign in'}
        </Link>
      </p>
    </AuthCard>
  )
}

export default Auth
