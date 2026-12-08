import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import { getConnectedAccounts, connectPlatform, disconnectAccount } from '../../services/socialService'
import { PLATFORMS } from '../../assets/icons.jsx'

const REASONS = {
  no_page: 'No Facebook Page found. Create a Page, then connect again.',
  no_instagram: 'No Instagram Business account is linked to your Facebook Page. Switch Instagram to a Professional account and link it to the Page.',
}

// Public profile link for a connected account (LinkedIn's API gives no public URL)
const profileUrl = (account) => {
  if (account.platform === 'facebook') return `https://www.facebook.com/${account.platformUserId}`
  if (account.platform === 'instagram') return `https://www.instagram.com/${account.name}`
  if (account.platform === 'twitter') return `https://x.com/${account.name.replace('@', '')}`
  return ''
}

const Connected = () => {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionMsg, setMsg] = useState('')
  const location = useLocation()

  // Result of a connect attempt, sent back by the backend in the URL
  const params = new URLSearchParams(location.search)
  const returned = PLATFORMS[params.get('platform')]?.name
  const urlMsg = !returned ? '' : params.get('status') === 'success'
    ? `${returned} connected successfully!`
    : REASONS[params.get('reason')] || `Failed to connect ${returned}. Try again.`
  const msg = actionMsg || urlMsg

  useEffect(() => {
    getConnectedAccounts()
      .then((data) => setAccounts(data.accounts))
      .catch(() => setMsg('Could not load connected accounts'))
      .finally(() => setLoading(false))
  }, [])

  const handleDisconnect = async (platform) => {
    try {
      await disconnectAccount(platform)
      setAccounts((prev) => prev.filter((a) => a.platform !== platform))
      setMsg(`${PLATFORMS[platform].name} disconnected successfully!`)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not disconnect')
    }
  }

  const handleConnect = async (platform) => {
    try {
      await connectPlatform(platform)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not start connection')
    }
  }


  return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1 }}>
        <TopBar title="Connected Accounts" />
        <div style={{ padding: '80px 24px 24px' }}>

          {/* Message */}
          {msg && (
            <div style={{
              background: msg.includes('success') ? 'var(--success-bg)' : 'var(--error-bg)',
              color: msg.includes('success') ? 'var(--success)' : 'var(--error)',
              border: `0.5px solid ${msg.includes('success') ? 'var(--success)' : 'var(--error)'}`,
              borderRadius: '8px',
              padding: '10px 16px',
              fontSize: '13px',
              marginBottom: '20px',
            }}>
              {msg}
            </div>
          )}

          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Connect your social media accounts to publish posts directly from Postify AI.
            Facebook and Instagram connect together through your Facebook Page.
          </div>

          {/* Platform Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {Object.entries(PLATFORMS).map(([key, platform]) => {
              const { name, description, color, Icon, available } = platform
              const account = accounts.find((a) => a.platform === key)
              const connected = Boolean(account)

              return (
                <div key={key} style={{
                  background: 'var(--bg-card)',
                  border: `0.5px solid ${connected ? color : 'var(--border)'}`,
                  borderRadius: '10px',
                  padding: '20px',
                  opacity: available ? 1 : 0.5,
                  transition: 'border 0.2s',
                }}>
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                    <div style={{
                      width: '42px', height: '42px',
                      borderRadius: '10px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--bg-input)',
                    }}>
                      <Icon size={26} />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{description}</div>
                    </div>
                  </div>

                  {/* Status */}
                  {loading ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>Checking...</div>
                  ) : connected ? (
                    <div style={{
                      background: 'var(--success-bg)',
                      color: 'var(--success)',
                      fontSize: '11px',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginBottom: '10px',
                    }}>
                      ✓ Connected — {account?.name}
                    </div>
                  ) : (
                    <div style={{
                      background: 'var(--border)',
                      color: 'var(--text-secondary)',
                      fontSize: '11px',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      display: 'inline-block',
                      marginBottom: '10px',
                    }}>
                      {available ? 'Not connected' : 'Coming soon'}
                    </div>
                  )}

                  {account && profileUrl(account) && (
                    <a href={profileUrl(account)} target="_blank" rel="noreferrer"
                      style={{ display: 'block', fontSize: '12px', color: 'var(--accent)', marginBottom: '8px' }}>
                      View on {name} ↗
                    </a>
                  )}

                  {/* Button */}
                  {available ? (
                    connected ? (
                      <button
                        onClick={() => handleDisconnect(key)}
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: '0.5px solid var(--error)',
                          color: 'var(--error)',
                          borderRadius: '8px',
                          padding: '8px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          marginTop: '4px',
                        }}>
                        Disconnect
                      </button>
                    ) : (
                      <button
                        onClick={() => handleConnect(key)}
                        style={{
                          width: '100%',
                          background: color,
                          border: 'none',
                          color: 'var(--text-primary)',
                          borderRadius: '8px',
                          padding: '8px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          fontWeight: '500',
                          marginTop: '4px',
                        }}>
                        Connect {name}
                      </button>
                    )
                  ) : (
                    <button disabled style={{
                      width: '100%',
                      background: 'var(--border)',
                      border: 'none',
                      color: 'var(--text-muted)',
                      borderRadius: '8px',
                      padding: '8px',
                      fontSize: '12px',
                      cursor: 'not-allowed',
                      marginTop: '4px',
                    }}>
                      Connect {name}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Connected