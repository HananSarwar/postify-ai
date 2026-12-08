import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { PostifyLogo } from '../../assets/icons'
import { features } from './featuresData'

// Short blog page opened from "Learn more" on the landing page
const FeatureDetail = () => {
  const { slug } = useParams()
  const { token } = useSelector((state) => state.auth)
  const feature = features.find((f) => f.slug === slug)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  if (!feature) return <Navigate to="/" />

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 28px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <PostifyLogo size={30} />
          <span style={{ fontSize: '16px', fontWeight: '700' }}>Postify AI</span>
        </Link>
        <Link to="/" style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>← Back to home</Link>
      </nav>

      <article style={{ maxWidth: '720px', margin: '0 auto', padding: '48px 20px 64px' }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '26px', background: 'var(--bg-card)', border: `1px solid ${feature.color}`,
        }}>
          {feature.icon}
        </div>
        <h1 style={{ fontSize: '34px', fontWeight: '800', margin: '18px 0 12px' }}>{feature.title}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.7 }}>{feature.intro}</p>

        <h2 style={{ fontSize: '20px', fontWeight: '700', margin: '32px 0 14px' }}>What you get</h2>
        <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', listStyle: 'none' }}>
          {feature.points.map((point) => (
            <li key={point} style={{ display: 'flex', gap: '10px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              <span style={{ color: feature.color }}>✓</span>
              {point}
            </li>
          ))}
        </ul>

        <h2 style={{ fontSize: '20px', fontWeight: '700', margin: '32px 0 14px' }}>How it works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          {feature.steps.map((step, i) => (
            <div key={step} className="card">
              <div style={{ color: feature.color, fontWeight: '700', marginBottom: '6px' }}>Step {i + 1}</div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{step}</div>
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: '36px', textAlign: 'center', padding: '28px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '14px' }}>Try {feature.title} today</h3>
          <Link to={token ? '/dashboard' : '/signup'} className="btn-primary">
            {token ? 'Go to Dashboard →' : 'Create Free Account →'}
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '28px' }}>
          {features.filter((f) => f.slug !== slug).map((f) => (
            <Link key={f.slug} to={`/features/${f.slug}`} style={{ color: f.color, fontSize: '13px' }}>
              {f.icon} {f.title} →
            </Link>
          ))}
        </div>
      </article>
    </div>
  )
}

export default FeatureDetail
