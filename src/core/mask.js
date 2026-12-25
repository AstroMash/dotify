import { round } from './geometry.js'

const SHAPES = 'path, circle, rect, ellipse, polygon, polyline'

// Shapes inside these are building blocks, not part of the drawing
const DEFINITIONS = 'defs, clipPath, mask, symbol, pattern, marker'

// Nothing else is copied from an uploaded file, so nothing else in it can reach the page
const GEOMETRY = ['d', 'points', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r']

/**
 * Read the shapes out of an uploaded SVG so they can be used as a mask.
 * Returns the shapes and the size of the drawing they came from.
 */
export function parseSVGMask(svgText) {
  const svg = new DOMParser()
    .parseFromString(svgText, 'image/svg+xml')
    .querySelector('svg')

  if (!svg) {
    throw new Error('That file is not an SVG.')
  }

  const all = [...svg.querySelectorAll(SHAPES)]
  const drawn = all.filter((shape) => !shape.closest(DEFINITIONS))
  const visible = drawn.filter(isVisible)
  const found = [visible, drawn, all].find((shapes) => shapes.length > 0)

  if (!found) {
    throw new Error('No shapes found in that SVG. Text and pictures need to be converted to paths first.')
  }

  const viewBox = readViewBox(svg)

  return {
    shapes: found.map((shape) => readShape(shape, svg, viewBox)),
    viewBox: { width: viewBox.width, height: viewBox.height },
  }
}

/** Write mask shapes as SVG, moved and scaled to where the mask sits on the artboard. */
export function maskToSVG(shapes, { clipOffsetX, clipOffsetY, clipScale }) {
  const position = `translate(${round(clipOffsetX)} ${round(clipOffsetY)}) scale(${round(clipScale, 5)})`

  return shapes
    .map(
      ({ tag, attributes, transform }) =>
        `<${tag} ${attributes} transform="${`${position} ${transform}`.trim()}"/>`
    )
    .join('')
}

/** Size and origin of the drawing, from its viewBox or else its width and height. */
function readViewBox(svg) {
  const [x, y, width, height] = (svg.getAttribute('viewBox') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)

  if (width > 0 && height > 0) {
    return { x, y, width, height }
  }

  return {
    x: 0,
    y: 0,
    width: readLength(svg.getAttribute('width')) || 100,
    height: readLength(svg.getAttribute('height')) || 100,
  }
}

function readLength(value) {
  return value && !value.includes('%') ? parseFloat(value) : 0
}

function readShape(shape, svg, viewBox) {
  const attributes = GEOMETRY.filter((name) => shape.hasAttribute(name)).map(
    (name) => `${name}="${escapeAttribute(shape.getAttribute(name))}"`
  )

  // Keeps the holes in shapes that rely on this rule
  if (readStyle(shape, 'fill-rule') === 'evenodd') {
    attributes.push('clip-rule="evenodd"')
  }

  // A shape can be moved by its own transform and by every group it sits in
  const transforms = []
  for (let el = shape; el && el !== svg; el = el.parentElement) {
    if (el.hasAttribute('transform')) {
      transforms.unshift(escapeAttribute(el.getAttribute('transform')))
    }
  }
  if (viewBox.x || viewBox.y) {
    transforms.unshift(`translate(${-viewBox.x} ${-viewBox.y})`)
  }

  return {
    tag: shape.localName,
    attributes: attributes.join(' '),
    transform: transforms.join(' '),
  }
}

/** Icon files often include an invisible box that would otherwise cover the whole mask. */
function isVisible(shape) {
  if (shape.closest('[display="none"], [style*="display:none"], [style*="display: none"]')) {
    return false
  }

  const hasFill = readStyle(shape, 'fill') !== 'none'
  const hasStroke = (readStyle(shape, 'stroke') ?? 'none') !== 'none'
  return hasFill || hasStroke
}

/** A shape's fill, stroke and so on can be set on the shape or on any group around it. */
function readStyle(shape, name) {
  for (let el = shape; el; el = el.parentElement) {
    const value = el.style?.getPropertyValue(name) || el.getAttribute(name)
    if (value) return value.trim()
  }
  return null
}

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
