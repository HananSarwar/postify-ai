import { useState } from 'react'
import PlatformPicker from './PlatformPicker'
import { platforms } from './emptyBrief'
import { errorBox } from './styles'
import { resizeImageAPI } from '../../services/aiService'

const MAX_MB = 10
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

// FE-3: upload one image, get a correctly sized copy for each chosen platform
const ImageResize = () => {
  const [chosen, setChosen] = useState(platforms)
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const pick = (e) => {
    const picked = e.target.files[0]
    setResult(null)
    setError('')
    if (!picked) return setFile(null)
    if (!TYPES.includes(picked.type)) return setError('Please choose a JPG, PNG or WEBP image')
    if (picked.size > MAX_MB * 1024 * 1024) return setError(`Image must be ${MAX_MB} MB or less`)
    setFile(picked)
  }

  const handleResize = async () => {
    if (!chosen.length) return setError('Pick at least one platform')
    setLoading(true)
    setError('')
    try {
      setResult(await resizeImageAPI(file, chosen))
    } catch (err) {
      setError(err.response?.data?.message || 'Resize failed, please try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div data-testid="image-resize" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <b style={{ color: 'var(--text-primary)', fontSize: '14px' }}>🖼 Optimize image for each platform</b>
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Upload one image and get the right size for every platform.</div>
      <PlatformPicker value={chosen} onChange={setChosen} />
      <input type="file" accept={TYPES.join(',')} onChange={pick} data-testid="image-input" style={{ color: 'var(--text-secondary)', fontSize: '12px' }} />
      {error && <div style={errorBox}>{error}</div>}
      <button className="btn-primary" onClick={handleResize} disabled={!file || loading}>
        {loading ? '⏳ Resizing...' : 'Resize image'}
      </button>

      {result && (
        <>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Original: {result.original.width} x {result.original.height} {result.original.format}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px' }}>
            {result.images.map((img) => (
              <div key={img.platform} data-testid={`image-${img.platform}`} style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                <img src={img.dataUrl} alt={img.platform} style={{ width: '100%', aspectRatio: `${img.width} / ${img.height}`, objectFit: 'cover', borderRadius: '6px', border: '0.5px solid var(--border)' }} />
                <div style={{ textTransform: 'capitalize', color: 'var(--text-primary)' }}>{img.platform}</div>
                <div>{img.width} x {img.height} · {Math.round(img.bytes / 1024)} KB</div>
                {img.upscaled && <div style={{ color: 'var(--warning)' }}>⚠ Image was smaller, may look blurry</div>}
                <a className="link" href={img.dataUrl} download={`${img.platform}-${img.width}x${img.height}.jpg`}>Download</a>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default ImageResize
