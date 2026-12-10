// FE-4: design suggestion with a live preview drawn in the brand colours
const directions = {
  'centered': 'column',
  'text-top': 'column',
  'text-bottom': 'column-reverse',
  'text-left': 'row',
}

const DesignResult = ({ design }) => {
  const { colors } = design

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{
        aspectRatio: design.size.replace('x', ' / '),
        width: '100%',
        maxWidth: '420px',
        background: colors.background,
        borderRadius: '8px',
        padding: '24px',
        display: 'flex',
        flexDirection: directions[design.layout],
        justifyContent: design.layout === 'centered' ? 'center' : 'space-between',
        alignItems: design.layout === 'centered' ? 'center' : 'stretch',
        textAlign: design.layout === 'centered' ? 'center' : 'left',
        gap: '12px',
        fontFamily: `${design.font}, Inter, sans-serif`,
        position: 'relative',
      }}>
        {design.logoUrl && (
          <img src={design.logoUrl} alt="Logo" style={{ position: 'absolute', top: '12px', right: '12px', width: '40px', height: '40px', objectFit: 'contain' }} />
        )}
        <div style={{ flex: design.layout === 'text-left' ? 1 : 'none' }}>
          <div style={{ color: colors.text, fontSize: '22px', fontWeight: 700 }}>{design.headline}</div>
          {design.subtext && <div style={{ color: colors.text, opacity: 0.8, fontSize: '13px', marginTop: '6px' }}>{design.subtext}</div>}
          <div style={{ display: 'inline-block', marginTop: '12px', background: colors.accent, color: colors.background, padding: '6px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 600 }}>
            Call to action
          </div>
        </div>
        {design.layout !== 'centered' && (
          <div style={{ flex: 1, minHeight: '60px', border: `1px dashed ${colors.accent}`, borderRadius: '6px', color: colors.text, opacity: 0.6, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px' }}>
            Image goes here
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px' }}>
        {[
          ['Template', design.template],
          ['Layout', design.layout],
          ['Font', design.font],
          ['Size', `${design.size} px`],
        ].map(([label, value]) => (
          <div key={label} className="card" style={{ padding: '8px' }}>
            <div style={{ color: 'var(--text-muted)' }}>{label}</div>
            <div style={{ color: 'var(--text-primary)', textTransform: 'capitalize' }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        {Object.entries(colors).map(([name, hex]) => (
          <div key={name} style={{ flex: 1, fontSize: '11px', color: 'var(--text-secondary)' }}>
            <div style={{ height: '28px', background: hex, borderRadius: '6px', border: '0.5px solid var(--border)' }} />
            {name} {hex}
          </div>
        ))}
      </div>

      {design.imageIdea && <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}><b style={{ color: 'var(--text-primary)' }}>Image idea:</b> {design.imageIdea}</div>}
      {design.reason && <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}><b style={{ color: 'var(--text-primary)' }}>Why:</b> {design.reason}</div>}
    </div>
  )
}

export default DesignResult
