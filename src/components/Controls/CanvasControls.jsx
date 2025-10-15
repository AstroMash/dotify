import InfoHint from '../InfoHint.jsx'
import ColorPicker from '../ColorPicker.jsx'

function CanvasControls({ config, updateConfig, onReset }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Canvas & Position
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-white/70 hover:text-white transition"
        >
          Reset
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Canvas Width</span>
            <span className="opacity-90">{config.canvasWidth}px</span>
          </div>
          <input
            type="range"
            min="100"
            max="2000"
            value={config.canvasWidth}
            onChange={(e) =>
              updateConfig('canvasWidth', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Canvas Height</span>
            <span className="opacity-90">{config.canvasHeight}px</span>
          </div>
          <input
            type="range"
            min="100"
            max="2000"
            value={config.canvasHeight}
            onChange={(e) =>
              updateConfig('canvasHeight', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
      </div>

      <ColorPicker
        label="Canvas Background"
        value={config.canvasBgColor}
        onChange={(value) => updateConfig('canvasBgColor', value)}
      />

      <div>
        <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
          <div className="flex items-center gap-2">
            <span>Pattern Scale</span>
            <InfoHint text="Scale affects every dot uniformly." />
          </div>
          <span className="opacity-90">{config.patternScale.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={config.patternScale}
          onChange={(e) => updateConfig('patternScale', parseFloat(e.target.value))}
          className="custom-slider w-full"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <div className="flex items-center gap-2">
              <span>Offset X</span>
              <InfoHint text="Shift the pattern horizontally across the canvas." />
            </div>
            <span className="opacity-90">{config.patternOffsetX}px</span>
          </div>
          <input
            type="range"
            min="-500"
            max="500"
            value={config.patternOffsetX}
            onChange={(e) =>
              updateConfig('patternOffsetX', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <div className="flex items-center gap-2">
              <span>Offset Y</span>
              <InfoHint text="Shift the pattern vertically across the canvas." />
            </div>
            <span className="opacity-90">{config.patternOffsetY}px</span>
          </div>
          <input
            type="range"
            min="-500"
            max="500"
            value={config.patternOffsetY}
            onChange={(e) =>
              updateConfig('patternOffsetY', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
      </div>
    </div>
  )
}

export default CanvasControls
