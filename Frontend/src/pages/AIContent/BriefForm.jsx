import { useEffect, useState } from 'react'
import Chips from './Chips'
import emptyBrief from './emptyBrief'
import { getBriefsAPI, createBriefAPI, updateBriefAPI, deleteBriefAPI } from '../../services/aiService'

const platforms = ['instagram', 'facebook', 'linkedin', 'twitter']
const tones = ['casual', 'formal', 'witty', 'inspirational']
const goals = ['engagement', 'awareness', 'sales', 'traffic']
const languages = ['English', 'Urdu', 'Roman Urdu', 'Arabic']

// FE-1: content brief form with saved briefs
const BriefForm = ({ brief, setBrief, briefId, setBriefId, setError }) => {
  const [briefs, setBriefs] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getBriefsAPI().then((data) => setBriefs(data.briefs)).catch(() => {})
  }, [])

  const change = (key, value) => setBrief({ ...brief, [key]: value })

  const pickBrief = (id) => {
    const saved = briefs.find((b) => b._id === id)
    setBriefId(saved ? id : '')
    setBrief(saved ? { ...emptyBrief, ...saved } : emptyBrief)
  }

  const saveBrief = async () => {
    if (!brief.title.trim() || !brief.topic.trim()) {
      setError('Give the brief a title and a topic before saving')
      return
    }
    setSaving(true)
    setError('')
    try {
      const data = briefId ? await updateBriefAPI(briefId, brief) : await createBriefAPI(brief)
      setBriefs([data.brief, ...briefs.filter((b) => b._id !== data.brief._id)])
      setBriefId(data.brief._id)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save brief')
    } finally {
      setSaving(false)
    }
  }

  const removeBrief = async () => {
    try {
      await deleteBriefAPI(briefId)
      setBriefs(briefs.filter((b) => b._id !== briefId))
      pickBrief('')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete brief')
    }
  }

  const field = (key, label, placeholder, rows) => (
    <div>
      <div className="label">{label}</div>
      {rows ? (
        <textarea className="input-field" rows={rows} value={brief[key]} placeholder={placeholder}
          onChange={(e) => change(key, e.target.value)} style={{ resize: 'vertical', fontSize: '13px' }} />
      ) : (
        <input className="input-field" value={brief[key]} placeholder={placeholder}
          onChange={(e) => change(key, e.target.value)} style={{ fontSize: '13px' }} />
      )}
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <div className="label">Saved briefs</div>
        <select className="input-field" value={briefId} onChange={(e) => pickBrief(e.target.value)} style={{ fontSize: '13px' }}>
          <option value="">+ New brief</option>
          {briefs.map((b) => <option key={b._id} value={b._id}>{b.title}</option>)}
        </select>
      </div>

      {field('title', 'Brief name', 'e.g. Summer sale campaign')}
      {field('topic', 'Topic / product *', 'e.g. Summer sale, 40% off all clothing', 2)}

      <div>
        <div className="label">Platform</div>
        <Chips options={platforms} value={brief.platform} onChange={(v) => change('platform', v)} />
      </div>
      <div>
        <div className="label">Tone</div>
        <Chips options={tones} value={brief.tone} onChange={(v) => change('tone', v)} />
      </div>
      <div>
        <div className="label">Goal</div>
        <Chips options={goals} value={brief.goal} onChange={(v) => change('goal', v)} />
      </div>

      {field('audience', 'Target audience', 'e.g. young adults 18-35 in Pakistan')}
      {field('keyPoints', 'Key points', 'e.g. free delivery, sale ends Sunday', 2)}
      {field('cta', 'Call to action', 'e.g. Shop now, link in bio')}

      <div>
        <div className="label">Language</div>
        <select className="input-field" value={brief.language} onChange={(e) => change('language', e.target.value)} style={{ fontSize: '13px' }}>
          {languages.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button className="btn-outline" onClick={saveBrief} disabled={saving} style={{ flex: 1 }}>
          {saving ? 'Saving...' : briefId ? 'Update brief' : 'Save brief'}
        </button>
        {briefId && (
          <button className="btn-outline" onClick={removeBrief} style={{ color: 'var(--error)' }}>Delete</button>
        )}
      </div>
    </div>
  )
}

export default BriefForm
