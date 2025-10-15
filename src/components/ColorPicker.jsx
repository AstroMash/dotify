function ColorPicker({ value, onChange, label }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
        <span>{label}</span>
        <span className="opacity-70 font-mono text-xs">{value}</span>
      </div>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="color-picker"
      />
    </div>
  )
}

export default ColorPicker
