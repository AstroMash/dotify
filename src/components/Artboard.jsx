import { getMaskBounds } from '../core/geometry.js'
import { maskToSVG } from '../core/mask.js'

// Handles are named after the sides they move: l(eft), r(ight), t(op), b(ottom)
const CORNERS = ['tl', 'tr', 'bl', 'br']
const EDGES = ['l', 'r', 't', 'b']

const HANDLE_CURSORS = {
  tl: 'nwse-resize',
  br: 'nwse-resize',
  tr: 'nesw-resize',
  bl: 'nesw-resize',
  l: 'ew-resize',
  r: 'ew-resize',
  t: 'ns-resize',
  b: 'ns-resize',
}

/**
 * The artboard, with the handles for the current tool on top.
 *
 * The pattern is drawn twice: once cut off at the edges, which is what gets downloaded, and
 * once faded behind it, to show what falls outside.
 */
function Artboard({ config, workspace, pattern, mask, showOutline }) {
  const { artboardWidth: width, artboardHeight: height, artboardBgColor } = config
  const { zoom, panX, panY, currentTool } = workspace

  // Size of one screen pixel on the artboard, so handles stay the same size at any zoom
  const px = 1 / zoom

  return (
    <div
      className="artboard"
      style={{
        width,
        height,
        transform: `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoom})`,
      }}
    >
      <div className="artboard-size" style={{ transform: `scale(${px})` }}>
        {width} × {height}px
      </div>

      <svg
        className="artboard-overflow"
        width={width}
        height={height}
        dangerouslySetInnerHTML={{ __html: pattern }}
      />
      <svg
        className="artboard-page"
        width={width}
        height={height}
        style={{ background: artboardBgColor }}
        dangerouslySetInnerHTML={{ __html: pattern }}
      />

      <svg className="artboard-tools" width={width} height={height}>
        {mask && showOutline && (
          <g
            className="mask-outline"
            strokeWidth={2 * px}
            dangerouslySetInnerHTML={{ __html: maskToSVG(mask.shapes, config) }}
          />
        )}
        {mask && currentTool === 'select' && (
          <MaskHandles bounds={getMaskBounds(mask.viewBox, config)} px={px} />
        )}
        {currentTool === 'artboard' && <ArtboardHandles width={width} height={height} px={px} />}
      </svg>
    </div>
  )
}

function MaskHandles({ bounds, px }) {
  return (
    <>
      <rect
        {...bounds}
        data-handle="move"
        fill="transparent"
        stroke="#3b82f6"
        strokeWidth={2 * px}
        strokeDasharray={`${5 * px} ${5 * px}`}
        style={{ cursor: 'move' }}
      />
      {CORNERS.map((name) => (
        <Handle key={name} name={name} bounds={bounds} size={8 * px} color="#3b82f6" px={px} />
      ))}
    </>
  )
}

function ArtboardHandles({ width, height, px }) {
  const bounds = { x: 0, y: 0, width, height }

  return (
    <>
      {/* The whole edge can be grabbed, not only the handle in the middle */}
      {EDGES.map((name) => {
        const { x, y } = getHandlePosition(name, bounds)
        const isSide = name === 'l' || name === 'r'
        return (
          <rect
            key={name}
            data-handle={name}
            x={isSide ? x - 8 * px : 0}
            y={isSide ? 0 : y - 8 * px}
            width={isSide ? 16 * px : width}
            height={isSide ? height : 16 * px}
            fill="transparent"
            style={{ cursor: HANDLE_CURSORS[name] }}
          />
        )
      })}
      {[...EDGES, ...CORNERS].map((name) => (
        <Handle key={name} name={name} bounds={bounds} size={12 * px} color="#10b981" px={px} />
      ))}
    </>
  )
}

/** A small square to drag, inside a larger invisible one that is easier to hit. */
function Handle({ name, bounds, size, color, px }) {
  const { x, y } = getHandlePosition(name, bounds)
  const reach = 12 * px

  return (
    <g>
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={color} stroke="white" strokeWidth={1.5 * px} />
      <rect
        data-handle={name}
        x={x - reach}
        y={y - reach}
        width={reach * 2}
        height={reach * 2}
        fill="transparent"
        style={{ cursor: HANDLE_CURSORS[name] }}
      />
    </g>
  )
}

function getHandlePosition(name, { x, y, width, height }) {
  return {
    x: name.includes('l') ? x : name.includes('r') ? x + width : x + width / 2,
    y: name.includes('t') ? y : name.includes('b') ? y + height : y + height / 2,
  }
}

export default Artboard
