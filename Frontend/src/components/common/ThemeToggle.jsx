import { useState } from 'react'

// Switches between dark and light theme; the choice is remembered in localStorage
const ThemeToggle = () => {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    localStorage.setItem('theme', next)
    setTheme(next)
  }

  return (
    <button className="btn-outline" onClick={toggle} title="Switch theme" style={{ padding: '7px 14px', fontSize: '12px' }}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

export default ThemeToggle
