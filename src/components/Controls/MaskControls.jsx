import InfoHint from '../InfoHint.jsx'

function MaskControls({
  config,
  updateConfig,
  clipPath,
  clipFileName,
  showClipOutline,
  onSVGUpload,
  onClearClip,
  onToggleOutline,
  onReset,
}) {
  const clipScaleDisplay = Number.isFinite(config.clipScale)
    ? config.clipScale.toFixed(1)
    : '0.0'
  const clipOffsetXDisplay = Number.isFinite(config.clipOffsetX)
    ? Math.round(config.clipOffsetX)
    : 0
  const clipOffsetYDisplay = Number.isFinite(config.clipOffsetY)
    ? Math.round(config.clipOffsetY)
    : 0

  const nudgeOffset = (key, delta) => {
    const currentValue = Number(config[key]) || 0
    updateConfig(key, currentValue + delta)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Mask Controls
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-white/70 hover:text-white transition"
        >
          Reset
        </button>
      </div>

      {!clipPath ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Upload SVG</span>
            <InfoHint text="Load a vector shape to mask the dots." />
          </div>
          <div className="file-upload-area">
            <input
              type="file"
              accept=".svg"
              onChange={onSVGUpload}
              className="file-input"
              id="svgUpload"
            />
            <label htmlFor="svgUpload" className="file-upload-label">
              <div className="text-3xl mb-2">📁</div>
              <div className="text-sm font-medium text-white">Click to upload</div>
              <div className="text-xs opacity-70 mt-1 text-white">or drag and drop</div>
              <div className="text-xs opacity-50 mt-1 text-white">SVG files only</div>
            </label>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm backdrop-blur-sm">
            <span className="truncate text-white">{clipFileName}</span>
            <button
              onClick={onClearClip}
              className="rounded border border-white/30 bg-white/10 px-2 py-1 text-xs text-white transition hover:bg-white/20"
            >
              Remove
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
              <div className="flex items-center gap-2">
                <span>Clip Scale</span>
                <InfoHint text="Resize the mask without changing the pattern." />
              </div>
              <span className="opacity-90">{clipScaleDisplay}x</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="50"
              step="0.1"
              value={config.clipScale}
              onChange={(e) => {
                const nextValue = Math.round(parseFloat(e.target.value) * 10) / 10
                updateConfig('clipScale', nextValue)
              }}
              className="custom-slider w-full"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
                <div className="flex items-center gap-2">
                  <span>Clip X</span>
                  <InfoHint text="Shift the mask left or right." />
                </div>
                <span className="opacity-90">{clipOffsetXDisplay}px</span>
              </div>
              <input
                type="range"
                min="-2000"
                max="2000"
                step="1"
                value={config.clipOffsetX}
                onChange={(e) =>
                  updateConfig('clipOffsetX', parseInt(e.target.value, 10))
                }
                className="custom-slider w-full"
              />
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => nudgeOffset('clipOffsetX', -1)}
                  className="control-pill"
                >
                  −1px
                </button>
                <button
                  type="button"
                  onClick={() => updateConfig('clipOffsetX', 0)}
                  className="control-pill"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => nudgeOffset('clipOffsetX', 1)}
                  className="control-pill"
                >
                  +1px
                </button>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
                <div className="flex items-center gap-2">
                  <span>Clip Y</span>
                  <InfoHint text="Shift the mask up or down." />
                </div>
                <span className="opacity-90">{clipOffsetYDisplay}px</span>
              </div>
              <input
                type="range"
                min="-2000"
                max="2000"
                step="1"
                value={config.clipOffsetY}
                onChange={(e) =>
                  updateConfig('clipOffsetY', parseInt(e.target.value, 10))
                }
                className="custom-slider w-full"
              />
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => nudgeOffset('clipOffsetY', -1)}
                  className="control-pill"
                >
                  −1px
                </button>
                <button
                  type="button"
                  onClick={() => updateConfig('clipOffsetY', 0)}
                  className="control-pill"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => nudgeOffset('clipOffsetY', 1)}
                  className="control-pill"
                >
                  +1px
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={showClipOutline}
                onChange={(e) => onToggleOutline(e.target.checked)}
                className="custom-checkbox"
              />
              <span className="flex items-center gap-2">
                Show clip outline
                <InfoHint text="Reveal a red outline to confirm mask placement." />
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  )
}

export default MaskControls
