import { useState, useEffect } from 'react'
import Sidebar from '../../components/layout/Sidebar'
import TopBar from '../../components/layout/TopBar'
import { saveBrandAPI, getBrandAPI, uploadLogoAPI } from '../../services/brandService'

const tones = ['formal', 'casual', 'witty', 'inspirational']

const BrandKit = () => {
  const [form, setForm] = useState({
    brandName: '',
    industry: '',
    brandDescription: '',
    targetAudience: '',
    tone: 'casual',
    colors: {
      primary: '#FFFFFF',
      secondary: '#000000',
      accent: '#534AB7',
    },
    logoUrl: '',
  })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    const fetchBrand = async () => {
      try {
        const data = await getBrandAPI()
        if (data.brand) setForm(data.brand)
      } catch {
        // No brand yet — use defaults
      } finally {
        setFetching(false)
      }
    }
    fetchBrand()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleColorChange = (colorKey, value) => {
    setForm({ ...form, colors: { ...form.colors, [colorKey]: value } })
  }

  const handleLogo = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setMsg('')
    try {
      const data = await uploadLogoAPI(file)
      setForm({ ...form, logoUrl: data.logoUrl })
      setMsg('Logo uploaded successfully!')
    } catch (err) {
      setMsg(err.response?.data?.message || 'Logo upload failed')
    }
  }

  const handleSave = async () => {
    setLoading(true)
    setMsg('')
    try {
      await saveBrandAPI(form)
      setMsg('Brand kit saved successfully!')
    } catch {
      setMsg('Failed to save. Try again!')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'var(--bg-input)',
    border: '0.5px solid var(--border)',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '13px',
    color: 'var(--text-primary)',
    outline: 'none',
  }

  const labelStyle = {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginBottom: '6px',
    display: 'block',
  }

  if (fetching) return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        Loading brand kit...
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '200px', flex: 1 }}>
        <TopBar title="Brand Kit" />
        <div style={{ padding: '80px 24px 24px' }}>

          {msg && (
            <div style={{
              background: msg.includes('success') ? 'var(--success-bg)' : 'var(--error-bg)',
              color: msg.includes('success') ? 'var(--success)' : 'var(--error)',
              border: `0.5px solid ${msg.includes('success') ? 'var(--success)' : 'var(--error)'}`,
              borderRadius: '8px',
              padding: '10px 16px',
              fontSize: '13px',
              marginBottom: '16px',
            }}>
              {msg}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

            {/* LEFT — Brand Info */}
            <div style={{
              background: 'var(--bg-card)',
              border: '0.5px solid var(--border)',
              borderRadius: '10px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                ❖ Brand Identity
              </div>

              <div>
                <label style={labelStyle}>Brand Name</label>
                <input name="brandName" value={form.brandName} onChange={handleChange} placeholder="e.g. Postify AI" style={inputStyle}/>
              </div>

              <div>
                <label style={labelStyle}>Industry</label>
                <input name="industry" value={form.industry} onChange={handleChange} placeholder="e.g. Digital Marketing" style={inputStyle}/>
              </div>

              <div>
                <label style={labelStyle}>Brand Description</label>
                <textarea
                  name="brandDescription"
                  value={form.brandDescription}
                  onChange={handleChange}
                  placeholder="Describe your brand in a few sentences..."
                  style={{ ...inputStyle, height: '80px', resize: 'none' }}
                />
              </div>

              <div>
                <label style={labelStyle}>Target Audience</label>
                <input name="targetAudience" value={form.targetAudience} onChange={handleChange} placeholder="e.g. Young professionals 25-35" style={inputStyle}/>
              </div>

              <div>
                <label style={labelStyle}>Tone of Voice</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {tones.map(t => (
                    <button
                      key={t}
                      onClick={() => setForm({ ...form, tone: t })}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        border: '0.5px solid',
                        borderColor: form.tone === t ? 'var(--text-primary)' : 'var(--border)',
                        background: form.tone === t ? 'var(--accent)' : 'var(--bg-input)',
                        color: form.tone === t ? 'var(--on-accent)' : 'var(--text-secondary)',
                        textTransform: 'capitalize',
                      }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT — Colors + Logo */}
            <div style={{
              background: 'var(--bg-card)',
              border: '0.5px solid var(--border)',
              borderRadius: '10px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                ◈ Brand Colors & Logo
              </div>

              {/* Colors */}
              {['primary', 'secondary', 'accent'].map((colorKey) => (
                <div key={colorKey} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input
                    type="color"
                    value={form.colors[colorKey]}
                    onChange={(e) => handleColorChange(colorKey, e.target.value)}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      border: '0.5px solid var(--border)',
                      cursor: 'pointer',
                      background: 'none',
                      padding: '2px',
                    }}
                  />
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                      {colorKey} Color
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{form.colors[colorKey]}</div>
                  </div>
                </div>
              ))}

              {/* Color Preview */}
              <div>
                <label style={labelStyle}>Color Preview</label>
                <div style={{
                  background: form.colors.primary,
                  border: `3px solid ${form.colors.accent}`,
                  borderRadius: '8px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <div style={{
                    width: '32px', height: '32px',
                    borderRadius: '6px',
                    background: form.colors.accent,
                  }}/>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: form.colors.secondary }}>
                      {form.brandName || 'Your Brand'}
                    </div>
                    <div style={{ fontSize: '11px', color: form.colors.secondary, opacity: 0.7 }}>
                      {form.industry || 'Your Industry'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Logo upload */}
              <div>
                <label style={labelStyle}>Logo (JPG, PNG or WEBP, max 2 MB)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {form.logoUrl && (
                    <img
                      src={form.logoUrl}
                      alt="Brand logo"
                      style={{ width: '60px', height: '60px', objectFit: 'contain', borderRadius: '8px', border: '0.5px solid var(--border)' }}
                    />
                  )}
                  <label className="btn-outline">
                    {form.logoUrl ? 'Change logo' : 'Upload logo'}
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogo} hidden />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={loading}
            style={{
              marginTop: '16px',
              background: loading ? 'var(--border-light)' : 'var(--accent)',
              color: loading ? 'var(--text-secondary)' : 'var(--on-accent)',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 32px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}>
            {loading ? 'Saving...' : '✓ Save Brand Kit'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default BrandKit