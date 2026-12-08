const actions = [
  { label: 'Generate caption', icon: '✦' },
  { label: 'Schedule post', icon: '◷' },
  { label: 'View analytics', icon: '◫' },
]

const QuickActions = () => {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '0.5px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
    }}>
      <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '12px' }}>
        ⚡ Quick actions
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {actions.map((a) => (
          <button key={a.label} style={{
            background: 'var(--bg-input)',
            border: '0.5px solid var(--border)',
            borderRadius: '8px',
            padding: '12px 8px',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'background 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--border)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-input)'}
          >
            <div style={{ fontSize: '20px', color: 'var(--text-primary)', marginBottom: '4px' }}>{a.icon}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{a.label}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default QuickActions