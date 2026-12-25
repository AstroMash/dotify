import { generatePattern } from './generatePattern.js'
import { round } from './geometry.js'
import { generateGradientDef } from './gradients.js'
import { maskToSVG } from './mask.js'

/**
 * Write a pattern as SVG markup. The preview and the downloaded file both come from here.
 *
 * The preview puts every dot in one path, because a browser draws that far faster than
 * thousands of separate shapes. With separateDots, each dot is its own shape, which is
 * easier to edit in a drawing app.
 */
export function renderPattern(config, maskShapes, { separateDots = false } = {}) {
  const { colorMode, solidColor, patternOffsetX, patternOffsetY } = config

  const dots = generatePattern(config).map((dot) => ({
    x: round(dot.x + patternOffsetX),
    y: round(dot.y + patternOffsetY),
    size: round(dot.size),
    radius: round(dot.radius),
  }))

  const defs = []
  let attributes = `fill="${solidColor}"`

  if (colorMode === 'gradient') {
    defs.push(generateGradientDef(config))
    attributes = 'fill="url(#patternGradient)"'
  }

  if (maskShapes) {
    defs.push(`<clipPath id="patternMask">${maskToSVG(maskShapes, config)}</clipPath>`)
    attributes += ' clip-path="url(#patternMask)"'
  }

  return [
    defs.length > 0 && `<defs>\n${defs.join('\n')}\n</defs>`,
    `<g ${attributes}>`,
    separateDots ? dots.map(dotToRect).join('\n') : `<path d="${dots.map(dotToPath).join('')}"/>`,
    '</g>',
  ]
    .filter(Boolean)
    .join('\n')
}

function dotToRect({ x, y, size, radius }) {
  const corners = radius > 0 ? ` rx="${radius}"` : ''
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}"${corners}/>`
}

function dotToPath({ x, y, size, radius: r }) {
  if (r <= 0) {
    return `M${x} ${y}h${size}v${size}h${-size}z`
  }

  const side = round(size - r * 2)
  return (
    `M${round(x + r)} ${y}h${side}a${r} ${r} 0 0 1 ${r} ${r}` +
    `v${side}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `h${-side}a${r} ${r} 0 0 1 ${-r} ${-r}` +
    `v${-side}a${r} ${r} 0 0 1 ${r} ${-r}z`
  )
}
