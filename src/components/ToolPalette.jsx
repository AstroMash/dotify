/**
 * ToolPalette - Vertical toolbar for workspace tools
 * Tools: Select (V), Pan (H), Zoom (Z), Artboard (R)
 */
function ToolPalette({ currentTool, onToolChange }) {
  const tools = [
    { id: 'select', icon: '⌖', label: 'Select (V)', shortcut: 'V' },
    { id: 'pan', icon: '🖐️', label: 'Pan (H)', shortcut: 'H' },
    { id: 'zoom', icon: '🔍', label: 'Zoom (Z)', shortcut: 'Z' },
    { id: 'artboard', icon: '⬚', label: 'Artboard (R)', shortcut: 'R' },
  ]

  return (
    <div
      className="tool-palette"
      style={{
        position: 'absolute',
        left: '20px',
        top: '50%',
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 10,
      }}
    >
      {tools.map((tool) => (
        <button
          key={tool.id}
          type="button"
          onClick={() => onToolChange(tool.id)}
          title={tool.label}
          className={`
            tool-button
            ${currentTool === tool.id ? 'active' : ''}
          `}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '8px',
            border: currentTool === tool.id 
              ? '2px solid rgba(59, 130, 246, 0.8)' 
              : '1px solid rgba(255,255,255,0.1)',
            background: currentTool === tool.id
              ? 'rgba(59, 130, 246, 0.2)'
              : 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            color: 'white',
            fontSize: '20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {tool.icon}
        </button>
      ))}
    </div>
  )
}

export default ToolPalette
