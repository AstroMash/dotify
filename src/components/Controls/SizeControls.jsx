import InfoHint from '../InfoHint.jsx'

function SizeControls({ config, updateConfig, onReset }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Dot Styling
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
            <span>Max Dot Size</span>
            <span className="opacity-90">{config.maxSize}px</span>
          </div>
          <input
            type="range"
            min="5"
            max="40"
            value={config.maxSize}
            onChange={(e) =>
              updateConfig('maxSize', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Min Dot Size</span>
            <span className="opacity-90">{config.minSize}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="20"
            value={config.minSize}
            onChange={(e) =>
              updateConfig('minSize', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
          <div className="flex items-center gap-2">
            <span>Corner Radius</span>
            <InfoHint text="Slide toward 0 for sharp squares or toward 100 for soft circles." />
          </div>
          <span className="opacity-90">{config.cornerRadius}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={config.cornerRadius}
          onChange={(e) =>
            updateConfig('cornerRadius', parseInt(e.target.value, 10))
          }
          className="custom-slider w-full"
        />
      </div>
    </div>
  )
}

export default SizeControls
