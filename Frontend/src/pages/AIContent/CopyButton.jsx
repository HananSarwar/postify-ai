import { useState } from 'react'

// Copies text to the clipboard and shows "Copied" for 2 seconds
const CopyButton = ({ text, label = 'Copy', className = 'btn-primary' }) => {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button className={className} onClick={copy} style={{ fontSize: '13px' }}>
      {copied ? '✓ Copied' : label}
    </button>
  )
}

export default CopyButton
