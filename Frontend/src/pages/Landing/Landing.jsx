import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { PostifyLogo } from '../../assets/icons'
import { features } from './featuresData'


const platforms = ['LinkedIn', 'Instagram', 'Twitter / X', 'Facebook']

// Put your demo video at Frontend/public/demo.mp4
const DEMO_VIDEO = '/demo.mp4'

const Landing = () => {
  const { token } = useSelector((state) => state.auth)
  const [showVideo, setShowVideo] = useState(false)
  const startLink = token ? '/dashboard' : '/signup'

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', overflowX: 'hidden' }}>

      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
        padding: '12px 28px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <PostifyLogo size={30} />
          <div>
            <div style={{ fontSize: '16px', fontWeight: '700' }}>Postify AI</div>
            <div style={{ fontSize: '11px', color: 'var(--accent)' }}>Social Media Manager</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '28px', fontSize: '14px' }}>
          <a href="#features" style={{ color: 'var(--text-secondary)' }}>Features</a>
          <a href="#platforms" style={{ color: 'var(--text-secondary)' }}>Platforms</a>
          <a href="#get-started" style={{ color: 'var(--text-secondary)' }}>Get Started</a>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {token ? (
            <Link to="/dashboard" className="btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-outline" style={{ borderColor: 'var(--accent)', color: 'var(--accent)', padding: '8px 20px' }}>Log In</Link>
              <Link to="/signup" className="btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>Get Started Free</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        textAlign: 'center', padding: '64px 20px 40px',
        background: 'radial-gradient(circle at 10% 30%, rgba(233,69,96,0.10), transparent 35%), radial-gradient(circle at 85% 15%, rgba(15,52,96,0.45), transparent 35%)',
      }}>
        <div style={{ color: 'var(--accent)', fontSize: '13px', fontWeight: '600', marginBottom: '14px' }}>
          ▌ AI-Powered Social Media Platform
        </div>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 46px)', fontWeight: '800', lineHeight: 1.15 }}>
          Automate Your Social<br />
          <span style={{ color: 'var(--accent)' }}>Media Presence</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '440px', margin: '18px auto 26px' }}>
          Generate AI content, design visuals, schedule posts, and track performance — all from one intelligent dashboard.
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={startLink} className="btn-primary" style={{ padding: '14px 38px' }}>Start for Free →</Link>
          <button className="btn-outline" style={{ padding: '14px 48px', fontSize: '15px' }} onClick={() => setShowVideo(true)}>
            Watch Demo ▶
          </button>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '12px' }}>
          No credit card required · Free to get started
        </div>

        {/* Feature cards */}
        <div id="features" style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px',
          maxWidth: '980px', margin: '44px auto 0', textAlign: 'left',
        }}>
          {features.map((f) => (
            <div key={f.slug} className="card" style={{ background: 'var(--bg-secondary)', borderRadius: '14px', padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--bg-card)', border: `1px solid ${f.color}`,
                }}>
                  {f.icon}
                </div>
                <div style={{ fontWeight: '600', fontSize: '14px' }}>{f.title}</div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: 1.6 }}>{f.short}</p>
              <Link to={`/features/${f.slug}`} style={{ color: f.color, fontSize: '12px', display: 'inline-block', marginTop: '12px' }}>Learn more →</Link>
            </div>
          ))}
        </div>
      </section>

      {/* Platforms */}
      <section id="platforms" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap',
        padding: '14px 20px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
      }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Works with</span>
        {platforms.map((p) => (
          <span key={p} style={{ background: 'var(--bg-card)', color: 'var(--text-secondary)', fontSize: '12px', padding: '4px 30px', borderRadius: '6px' }}>
            ● {p}
          </span>
        ))}
      </section>

      {/* Call to action */}
      <section id="get-started" style={{ textAlign: 'center', padding: '40px 20px 56px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700' }}>Ready to transform your social media?</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 20px' }}>Join creators and brands. Start free today.</p>
        <Link to={startLink} className="btn-primary" style={{ padding: '10px 16px', fontSize: '14px' }}>Create Free Account →</Link>
      </section>

      {/* Demo video popup */}
      {showVideo && (
        <div
          onClick={() => setShowVideo(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '860px', position: 'relative' }}>
            <button
              onClick={() => setShowVideo(false)}
              style={{ position: 'absolute', top: '-36px', right: 0, background: 'none', border: 'none', color: 'var(--text-primary)', fontSize: '24px', cursor: 'pointer' }}
            >
              ✕
            </button>
            <video src={DEMO_VIDEO} controls autoPlay style={{ width: '100%', borderRadius: '12px', background: '#000' }} />
          </div>
        </div>
      )}
    </div>
  )
}

export default Landing
