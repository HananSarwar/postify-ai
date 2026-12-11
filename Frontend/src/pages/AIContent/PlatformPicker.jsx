import Chips from './Chips'
import { platforms } from './emptyBrief'

// Pick one or more platforms; used by caption optimize and image resize
const PlatformPicker = ({ value, onChange }) => {
  const toggle = (platform) =>
    onChange(value.includes(platform) ? value.filter((p) => p !== platform) : [...value, platform])

  return (
    <div>
      <div className="label">Platforms</div>
      <Chips options={platforms} value={value} onChange={toggle} />
    </div>
  )
}

export default PlatformPicker
