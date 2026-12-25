import { sizeWithRatio } from '../../core/geometry.js'
import { DEFAULT_CONFIG } from '../../state/configSchema.js'
import ColorPicker from '../ColorPicker.jsx'
import InfoHint from '../InfoHint.jsx'

const ARTBOARD_PRESETS = [
  { name: 'Custom', width: null, height: null },
  { name: 'Square 600×600', width: 600, height: 600 },
  { name: 'Instagram Post', width: 1080, height: 1080 },
  { name: 'Instagram Story', width: 1080, height: 1920 },
  { name: 'Twitter Post', width: 1200, height: 675 },
  { name: 'Facebook Post', width: 1200, height: 630 },
  { name: 'YouTube Thumbnail', width: 1280, height: 720 },
]

function ArtboardControls({
  config,
  updateConfig,
  setArtboardSize,
  workspace,
  updateWorkspace,
  onReset,
}) {
  const { artboardWidth, artboardHeight } = config
  const { lockedRatio } = workspace

  const currentPreset =
    ARTBOARD_PRESETS.find(
      ({ width, height }) => width === artboardWidth && height === artboardHeight
    ) ?? ARTBOARD_PRESETS[0]

  const handlePresetChange = (e) => {
    const { width, height } = ARTBOARD_PRESETS.find(({ name }) => name === e.target.value)
    if (width) setArtboardSize(width, height)
  }

  const handleSizeChange = (side, value) => {
    if (!lockedRatio) {
      updateConfig(side, value)
      return
    }

    const width = side === 'artboardWidth' ? value : value * lockedRatio
    const size = sizeWithRatio(width, lockedRatio)
    updateConfig('artboardWidth', size.artboardWidth)
    updateConfig('artboardHeight', size.artboardHeight)
  }

  const handleReset = () => {
    onReset()
    updateWorkspace({ lockedRatio: null })
    setArtboardSize(DEFAULT_CONFIG.artboardWidth, DEFAULT_CONFIG.artboardHeight)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Artboard & Position
        </h3>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-medium text-white/70 hover:text-white transition"
        >
          Reset
        </button>
      </div>

      {/* Artboard Presets */}
      <div>
        <label htmlFor="artboardPreset" className="block text-xs font-medium text-white mb-2">
          Preset Size
        </label>
        <select
          id="artboardPreset"
          value={currentPreset.name}
          onChange={handlePresetChange}
          className="custom-input w-full"
        >
          {ARTBOARD_PRESETS.map(preset => (
            <option key={preset.name} value={preset.name}>
              {preset.name}
            </option>
          ))}
        </select>
      </div>

      {/* Aspect Ratio Lock */}
      <div>
        <label className="flex items-center gap-2 text-xs font-medium text-white cursor-pointer">
          <input
            type="checkbox"
            checked={lockedRatio !== null}
            onChange={(e) =>
              updateWorkspace({
                lockedRatio: e.target.checked ? artboardWidth / artboardHeight : null,
              })
            }
            className="w-4 h-4 rounded border-white/20 bg-white/10 text-blue-500 focus:ring-2 focus:ring-blue-500/50"
          />
          <span>Lock Aspect Ratio</span>
          <InfoHint text="Maintain proportions when resizing with sliders or Artboard tool (R)." />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Artboard Width</span>
            <span className="opacity-90">{artboardWidth}px</span>
          </div>
          <input
            type="range"
            min="100"
            max="2000"
            value={artboardWidth}
            onChange={(e) =>
              handleSizeChange('artboardWidth', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Artboard Height</span>
            <span className="opacity-90">{artboardHeight}px</span>
          </div>
          <input
            type="range"
            min="100"
            max="2000"
            value={artboardHeight}
            onChange={(e) =>
              handleSizeChange('artboardHeight', parseInt(e.target.value, 10))
            }
            className="custom-slider w-full"
          />
        </div>
      </div>

      <ColorPicker
        label="Artboard Background"
        value={config.artboardBgColor}
        onChange={(value) => updateConfig('artboardBgColor', value)}
      />

      {/* Export options */}
      <div>
        <label className="flex items-center gap-2 text-xs font-medium text-white cursor-pointer">
          <input
            type="checkbox"
            checked={workspace.includeBackgroundInExport}
            onChange={(e) =>
              updateWorkspace({ includeBackgroundInExport: e.target.checked })
            }
            className="w-4 h-4 rounded border-white/20 bg-white/10 text-blue-500 focus:ring-2 focus:ring-blue-500/50"
          />
          <span>Include Background in Export</span>
        </label>
      </div>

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
              <InfoHint text="Shift the pattern horizontally across the artboard." />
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
              <InfoHint text="Shift the pattern vertically across the artboard." />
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

export default ArtboardControls
