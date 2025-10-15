function Toolbar({ interactionMode, onModeChange, hasClipPath }) {
  return (
    <div className="absolute top-4 right-4 z-20 flex gap-2">
      <div className="toggle-group compact">
        <button
          className={`toggle-option ${interactionMode === 'pan' ? 'active' : ''}`}
          onClick={() => onModeChange('pan')}
          title="Pan pattern around"
        >
          🖐️
        </button>
        <button
          className={`toggle-option ${interactionMode === 'mask' ? 'active' : ''}`}
          onClick={() => onModeChange('mask')}
          disabled={!hasClipPath}
          style={{
            opacity: hasClipPath ? 1 : 0.5,
            cursor: hasClipPath ? 'pointer' : 'not-allowed',
          }}
          title="Edit mask position and size"
        >
          ✏️
        </button>
      </div>
    </div>
  )
}

export default Toolbar
