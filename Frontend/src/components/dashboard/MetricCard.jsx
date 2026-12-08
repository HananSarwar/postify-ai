const MetricCard = ({ label, value, delta, deltaType }) => {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '0.5px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
    }}>
      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
        {label}
      </div>
      <div style={{ fontSize: '22px', fontWeight: '600', color: 'var(--text-primary)' }}>
        {value}
      </div>
      {delta && (
        <div style={{
          fontSize: '11px',
          marginTop: '4px',
          color: deltaType === 'up' ? 'var(--success)' : deltaType === 'down' ? 'var(--error)' : 'var(--text-secondary)',
        }}>
          {deltaType === 'up' ? '↑' : deltaType === 'down' ? '↓' : ''} {delta}
        </div>
      )}
    </div>
  )
}

export default MetricCard