import InfoHint from '../InfoHint.jsx'

function MaskControls({
  config,
  updateConfig,
  mask,
  maskError,
  onMaskUpload,
  onMaskRemove,
  onMaskFit,
  showOutline,
  setShowOutline,
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">
          Mask Controls
        </h3>
        {mask && (
          <button
            type="button"
            onClick={onMaskFit}
            className="text-xs font-medium text-white/70 hover:text-white transition"
          >
            Reset
          </button>
        )}
      </div>

      {mask ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm backdrop-blur-sm">
          <span className="truncate text-white">{mask.name}</span>
          <button
            type="button"
            onClick={onMaskRemove}
            className="rounded border border-white/30 bg-white/10 px-2 py-1 text-xs text-white transition hover:bg-white/20"
          >
            Remove
          </button>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
            <span>Upload SVG</span>
            <InfoHint text="Load a vector shape to mask the dots." />
          </div>
          <div className="relative">
            <input
              type="file"
              accept=".svg,image/svg+xml"
              onChange={(e) => {
                onMaskUpload(e.target.files[0])
                e.target.value = '' // so the same file can be picked again
              }}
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
      )}

      {maskError && (
        <p role="alert" className="rounded-lg bg-red-500/25 px-3 py-2 text-xs text-white">
          {maskError}
        </p>
      )}

      {mask && (
        <>
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
              <div className="flex items-center gap-2">
                <span>Clip Scale</span>
                <InfoHint text="Resize the mask without changing the pattern." />
              </div>
              <span className="opacity-90">{config.clipScale.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="50"
              step="0.1"
              value={config.clipScale}
              onChange={(e) => updateConfig('clipScale', parseFloat(e.target.value))}
              className="custom-slider w-full"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <OffsetControl
              label="Clip X"
              hint="Shift the mask left or right."
              value={config.clipOffsetX}
              onChange={(value) => updateConfig('clipOffsetX', value)}
            />
            <OffsetControl
              label="Clip Y"
              hint="Shift the mask up or down."
              value={config.clipOffsetY}
              onChange={(value) => updateConfig('clipOffsetY', value)}
            />
          </div>

          <div className="flex items-center gap-2 text-sm text-white">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showOutline}
                onChange={(e) => setShowOutline(e.target.checked)}
                className="custom-checkbox"
              />
              Show clip outline
            </label>
            <InfoHint text="Reveal a red outline to confirm mask placement. It is never part of the download." />
          </div>
        </>
      )}
    </div>
  )
}

function OffsetControl({ label, hint, value, onChange }) {
  // Dragging the mask can leave it between two pixels
  const offset = Math.round(value)

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-medium text-white mb-2">
        <div className="flex items-center gap-2">
          <span>{label}</span>
          <InfoHint text={hint} />
        </div>
        <span className="opacity-90">{offset}px</span>
      </div>
      <input
        type="range"
        min="-2000"
        max="2000"
        value={offset}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="custom-slider w-full"
      />
      <div className="mt-2 flex items-center gap-1">
        <button type="button" onClick={() => onChange(offset - 1)} className="control-pill">
          −1px
        </button>
        <button type="button" onClick={() => onChange(0)} className="control-pill">
          Reset
        </button>
        <button type="button" onClick={() => onChange(offset + 1)} className="control-pill">
          +1px
        </button>
      </div>
    </div>
  )
}

export default MaskControls
