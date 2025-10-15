import InfoHint from '../InfoHint.jsx'

function GridControls({ config, updateConfig, randomize, onReset }) {
  const removalSeedDisplay = Number.isFinite(config.seed)
    ? Math.round(config.seed * 10000)
    : 0

  const handleSeedChange = (event) => {
    const rawValue = event.target.value
    const parsedValue = parseInt(rawValue || '0', 10)
    const clampedValue = Math.max(0, Math.min(9999, Number.isNaN(parsedValue) ? 0 : parsedValue))
    updateConfig('seed', clampedValue / 10000)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Grid & Randomness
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
        <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
          <div className="flex items-center gap-2">
            <span>Grid Size</span>
            <InfoHint text="Controls the spacing between dot centers." />
          </div>
          <span className="opacity-90">{config.gridSize}px</span>
        </div>
        <input
          type="range"
          min="10"
          max="50"
          value={config.gridSize}
          onChange={(e) =>
            updateConfig('gridSize', parseInt(e.target.value, 10))
          }
          className="custom-slider w-full"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
          <div className="flex items-center gap-2">
            <span>Pattern Angle</span>
            <InfoHint text="Rotate the gradient direction to shift the energy." />
          </div>
          <span className="opacity-90">{config.gradientAngle}°</span>
        </div>
        <input
          type="range"
          min="0"
          max="360"
          value={config.gradientAngle}
          onChange={(e) =>
            updateConfig('gradientAngle', parseInt(e.target.value, 10))
          }
          className="custom-slider w-full"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
          <div className="flex items-center gap-2">
            <span>Checkerboard Threshold</span>
            <InfoHint text="Determines when the grid shifts into the alternating pattern." />
          </div>
          <span className="opacity-90">{config.checkerboardThreshold}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={config.checkerboardThreshold}
          onChange={(e) =>
            updateConfig('checkerboardThreshold', parseInt(e.target.value, 10))
          }
          className="custom-slider w-full"
        />
      </div>

      <section className="rounded-xl border border-white/15 bg-white/10 p-4 space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-white/80">
          <span>Random Removal Pattern</span>
          <InfoHint text="Tweak how many dots disappear and lock in a repeatable pattern with a seed." />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Removal Amount</span>
            <span className="opacity-90">{config.randomRemoval}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            value={config.randomRemoval}
            onChange={(e) =>
              updateConfig('randomRemoval', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 text-xs font-medium text-white">
            Pattern Seed
            <InfoHint text="Use the same seed to reproduce identical removal layouts." />
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max="9999"
              step="1"
              value={removalSeedDisplay}
              onChange={handleSeedChange}
              className="w-20 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-400/70"
            />
            <button
              type="button"
              onClick={randomize}
              title="Randomize the seed to change the removal pattern"
              aria-label="Randomize seed"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-base text-white transition hover:bg-white/20"
            >
              ↻
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default GridControls
