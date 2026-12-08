const AIAdvisorTip = () => {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '0.5px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
      marginTop: '12px',
    }}>
      <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '8px' }}>
        ✦ AI advisor tip
      </div>
      <div style={{
        background: 'var(--bg-input)',
        border: '0.5px solid var(--border)',
        borderRadius: '8px',
        padding: '10px 12px',
        fontSize: '12px',
        color: 'var(--text-secondary)',
        lineHeight: '1.6',
      }}>
        Post reels on Instagram between <span style={{ color: 'var(--text-primary)' }}>6–8 PM</span> for{' '}
        <span style={{ color: 'var(--text-primary)' }}>34% higher engagement</span> based on your last 30 days.
      </div>
    </div>
  )
}

export default AIAdvisorTip