const platforms = [
  { name: 'Facebook', pct: 78, color: '#4267B2' },
  { name: 'Instagram', pct: 62, color: '#C13584' },
  { name: 'LinkedIn', pct: 45, color: '#0077B5' },
]

const PlatformPerformance = () => {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '0.5px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
    }}>
      <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '12px' }}>
        ◫ Platform performance
      </div>
      {platforms.map((p, i) => (
        <div key={p.name} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '7px 0',
          borderBottom: i !== platforms.length - 1 ? '0.5px solid var(--border)' : 'none',
        }}>
          <div style={{ fontSize: '12px', color: 'var(--text-primary)', minWidth: '72px' }}>
            {p.name}
          </div>
          <div style={{ flex: 1, height: '5px', background: 'var(--border)', borderRadius: '3px' }}>
            <div style={{ width: `${p.pct}%`, height: '5px', background: p.color, borderRadius: '3px' }} />
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', minWidth: '28px', textAlign: 'right' }}>
            {p.pct}%
          </div>
        </div>
      ))}
    </div>
  )
}

export default PlatformPerformance