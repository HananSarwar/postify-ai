import { useState } from 'react'
import Chips from './Chips'

const box = {
  background: 'var(--bg-input)',
  border: '0.5px solid var(--border)',
  borderRadius: '8px',
  padding: '12px',
  fontSize: '13px',
  color: 'var(--text-primary)',
  lineHeight: '1.6',
  whiteSpace: 'pre-wrap',
}

// FE-2 + FE-3: pipeline stages, 3 caption variants and ranked hashtags
const CaptionResult = ({ result }) => {
  const [version, setVersion] = useState('V1')
  const [showStages, setShowStages] = useState(false)
  const [copied, setCopied] = useState(false)

  const variant = result.variants[Number(version[1]) - 1]
  const topTags = result.hashtags.slice(0, result.recommendedHashtags)

  const copy = () => {
    const tags = topTags.map((h) => `#${h.tag}`).join(' ')
    navigator.clipboard.writeText(`${variant.caption}\n\n${tags}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <Chips options={['V1', 'V2', 'V3']} value={version} onChange={setVersion} />
          <span className={`badge ${variant.withinLimit ? 'badge-success' : 'badge-error'}`}>
            {variant.length} / {result.limit} chars
          </span>
        </div>
        <div style={box}>{variant.caption}</div>
        {!variant.withinLimit && (
          <div style={{ fontSize: '12px', color: 'var(--error)', marginTop: '6px' }}>
            This caption is longer than the platform allows. Pick another version or regenerate.
          </div>
        )}
      </div>

      <div>
        <div className="label">Hashtags, ranked (top {result.recommendedHashtags} are used for this platform)</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {result.hashtags.map((h, i) => (
            <span key={h.tag} className={i < result.recommendedHashtags ? 'badge badge-success' : 'badge badge-neutral'}>
              #{h.tag} · {h.score}
            </span>
          ))}
        </div>
      </div>

      <div>
        <button className="link" onClick={() => setShowStages(!showStages)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', padding: 0 }}>
          {showStages ? '▾ Hide' : '▸ Show'} how the AI built this (outline → drafts → final)
        </button>
        {showStages && (
          <div style={{ ...box, marginTop: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <b>1. Outline</b>{'\n'}Hook: {result.stages.outline.hook}{'\n'}Angle: {result.stages.outline.angle}{'\n'}
            Key messages: {(result.stages.outline.keyMessages || []).join(', ')}{'\n\n'}
            <b>2. Drafts</b>{'\n'}{result.stages.drafts.map((d, i) => `V${i + 1}: ${d}`).join('\n\n')}{'\n\n'}
            <b>3. Final</b>{'\n'}Polished to platform rules, shown above.
          </div>
        )}
      </div>

      <button className="btn-primary" onClick={copy} style={{ fontSize: '13px' }}>
        {copied ? '✓ Copied' : 'Copy caption + hashtags'}
      </button>
    </div>
  )
}

export default CaptionResult
