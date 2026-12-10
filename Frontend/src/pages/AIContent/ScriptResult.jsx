// FE-6: video script shown as a storyboard, one card per scene
const ScriptResult = ({ script }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{script.title}</div>
      <span className="badge badge-neutral">{script.duration}s · {script.scenes.length} scenes</span>
    </div>

    {script.scenes.map((scene, i) => (
      <div key={i} className="card" style={{ padding: '12px', fontSize: '12px', display: 'grid', gridTemplateColumns: '70px 1fr', gap: '10px' }}>
        <div style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Scene {i + 1}
          <div style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{scene.start}s – {scene.start + scene.seconds}s</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: 'var(--text-secondary)' }}>
          <div><b style={{ color: 'var(--text-primary)' }}>Visual:</b> {scene.visual}</div>
          <div><b style={{ color: 'var(--text-primary)' }}>Voiceover:</b> {scene.voiceover}</div>
          {scene.onScreenText && <div><b style={{ color: 'var(--text-primary)' }}>On screen:</b> {scene.onScreenText}</div>}
        </div>
      </div>
    ))}

    {script.cta && <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}><b style={{ color: 'var(--text-primary)' }}>Ending CTA:</b> {script.cta}</div>}
  </div>
)

export default ScriptResult
