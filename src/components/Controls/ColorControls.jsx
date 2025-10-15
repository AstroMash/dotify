import InfoHint from '../InfoHint.jsx'
import ColorPicker from '../ColorPicker.jsx'

function ColorControls({ config, updateConfig, onReset }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Color & Blend
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-white/70 hover:text-white transition"
        >
          Reset
        </button>
      </div>

      <div>
        <div className="text-xs font-medium text-white mb-2">Fill Mode</div>
        <div className="toggle-group">
          {['solid', 'gradient'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => updateConfig('colorMode', mode)}
              className={`toggle-option ${config.colorMode === mode ? 'active' : ''}`}
            >
              {mode === 'solid' ? 'Solid' : 'Gradient'}
            </button>
          ))}
        </div>
      </div>

      {config.colorMode === 'solid' ? (
        <ColorPicker
          label="Dot Color"
          value={config.solidColor}
          onChange={(value) => updateConfig('solidColor', value)}
        />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <ColorPicker
              label="Start Color"
              value={config.gradientStartColor}
              onChange={(value) => updateConfig('gradientStartColor', value)}
            />
            <ColorPicker
              label="End Color"
              value={config.gradientEndColor}
              onChange={(value) => updateConfig('gradientEndColor', value)}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
              <div className="flex items-center gap-2">
                <span>Gradient Angle</span>
                <InfoHint text="Aim the gradient across the pattern to set color direction." />
              </div>
              <span className="opacity-90">{config.colorGradientAngle}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              value={config.colorGradientAngle}
              onChange={(e) =>
                updateConfig('colorGradientAngle', parseInt(e.target.value, 10))
              }
              className="custom-slider w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
              <div className="flex items-center gap-2">
                <span>Gradient Offset</span>
                <InfoHint text="Controls where the blend morphs between both colors." />
              </div>
              <span className="opacity-90">{config.gradientOffset}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={config.gradientOffset}
              onChange={(e) =>
                updateConfig('gradientOffset', parseInt(e.target.value, 10))
              }
              className="custom-slider w-full"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ColorControls
