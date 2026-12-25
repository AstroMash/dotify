const TOOLS = [
  { id: 'select', label: 'Select (V)', icon: 'M6 3.5 18.5 10l-5.4 1.9-2.6 5.4z' },
  {
    id: 'pan',
    label: 'Pan (H)',
    icon: 'M8 12V6.2a1.4 1.4 0 0 1 2.8 0V11V4.7a1.4 1.4 0 0 1 2.8 0V11V5.7a1.4 1.4 0 0 1 2.8 0V12V8.2a1.4 1.4 0 0 1 2.8 0v6.1c0 3.7-2.5 6.2-6.1 6.2-2.6 0-4.3-1-5.6-3.1l-2.7-4.3a1.4 1.4 0 0 1 2.3-1.6L8 13z',
  },
  { id: 'zoom', label: 'Zoom (Z)', icon: 'M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM15 15l5 5M8 10.5h5M10.5 8v5' },
  { id: 'artboard', label: 'Artboard (R)', icon: 'M7 3v14h14M3 7h14v14' },
]

/** The column of tool buttons on the left of the preview. */
function ToolPalette({ currentTool, onToolChange }) {
  return (
    <div className="tool-palette">
      {TOOLS.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onToolChange(id)}
          title={label}
          aria-label={label}
          aria-pressed={currentTool === id}
          className={`tool-button ${currentTool === id ? 'active' : ''}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={icon} />
          </svg>
        </button>
      ))}
    </div>
  )
}

export default ToolPalette
