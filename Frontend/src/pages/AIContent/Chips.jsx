// Row of pill buttons, used for platform, tone, goal and tab pickers
const Chips = ({ options, value, onChange }) => (
  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
    {options.map((option) => (
      <button
        key={option}
        type="button"
        onClick={() => onChange(option)}
        style={{
          padding: '5px 12px',
          borderRadius: '20px',
          fontSize: '12px',
          cursor: 'pointer',
          border: '0.5px solid var(--border)',
          background: value === option ? 'var(--accent)' : 'var(--bg-input)',
          color: value === option ? 'var(--on-accent)' : 'var(--text-secondary)',
          textTransform: 'capitalize',
        }}>
        {option}
      </button>
    ))}
  </div>
)

export default Chips
