// Row of pill buttons, used for platform, tone, goal and tab pickers.
// value is one option, or a list of options when several can be picked
const Chips = ({ options, value, onChange }) => (
  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
    {options.map((option) => {
      const on = Array.isArray(value) ? value.includes(option) : value === option
      return (
        <button
          key={option}
          type="button"
          aria-pressed={on}
          onClick={() => onChange(option)}
          style={{
            padding: '5px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            cursor: 'pointer',
            border: '0.5px solid var(--border)',
            background: on ? 'var(--accent)' : 'var(--bg-input)',
            color: on ? 'var(--on-accent)' : 'var(--text-secondary)',
            textTransform: 'capitalize',
          }}>
          {option}
        </button>
      )
    })}
  </div>
)

export default Chips
