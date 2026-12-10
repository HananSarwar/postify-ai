const posts = [
  { id: 1, title: 'Summer sale announcement', time: 'Today, 3:00 PM', platform: 'Instagram', status: 'Scheduled' },
  { id: 2, title: 'Product demo reel', time: 'Tomorrow, 10:00 AM', platform: 'Facebook', status: 'Scheduled' },
  { id: 3, title: 'Industry insight article', time: 'Draft · LinkedIn', platform: 'LinkedIn', status: 'Draft' },
  { id: 4, title: 'Customer testimonial post', time: 'May 10, 9:00 AM', platform: 'All platforms', status: 'Published' },
]

const statusStyle = (status) => {
  if (status === 'Scheduled') return { background: 'var(--accent-soft)', color: 'var(--accent)' }
  if (status === 'Published') return { background: 'var(--success-bg)', color: 'var(--success)' }
  if (status === 'Draft') return { background: 'var(--border)', color: 'var(--text-secondary)' }
}

const UpcomingPosts = () => {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '0.5px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
    }}>
      <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '12px' }}>
        ◷ Upcoming posts
      </div>
      {posts.map((post, i) => (
        <div key={post.id} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 0',
          borderBottom: i !== posts.length - 1 ? '0.5px solid var(--border)' : 'none',
        }}>
          <div style={{
            width: '34px', height: '34px',
            borderRadius: '6px',
            background: 'var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-secondary)', fontSize: '14px', flexShrink: 0,
          }}>
            ◫
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '12px', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {post.title}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {post.time} · {post.platform}
            </div>
          </div>
          <span style={{
            fontSize: '10px',
            padding: '2px 8px',
            borderRadius: '20px',
            fontWeight: '500',
            ...statusStyle(post.status),
          }}>
            {post.status}
          </span>
        </div>
      ))}
    </div>
  )
}

export default UpcomingPosts