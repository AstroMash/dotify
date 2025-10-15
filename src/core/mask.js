/**
 * Parse and extract shapes from uploaded SVG file.
 * Returns cleaned shapes for clipPath and original shapes for outline.
 */
export function parseSVGMask(svgText) {
  const parser = new DOMParser()
  const svgDoc = parser.parseFromString(svgText, 'image/svg+xml')
  const svgElement = svgDoc.querySelector('svg')

  if (!svgElement) {
    throw new Error('Invalid SVG file')
  }

  // Extract viewBox dimensions
  const viewBox = svgElement.getAttribute('viewBox')
  let clipViewBox = { width: 100, height: 100 }

  if (viewBox) {
    const [, , w, h] = viewBox.split(/\s+/).map(parseFloat)
    if (w && h) {
      clipViewBox = { width: w, height: h }
    }
  }

  // Extract and clean shapes
  const { cleanedShapes, originalShapes } = extractShapes(svgElement)

  if (cleanedShapes.length === 0) {
    throw new Error('No shapes found in SVG. The file might be empty or use unsupported elements.')
  }

  return {
    clipPath: cleanedShapes.join('\n      '),
    clipPathOriginal: originalShapes.join('\n      '),
    clipViewBox,
  }
}

/**
 * Extract shapes from SVG element.
 */
function extractShapes(svgElement) {
  const cleanedShapes = []
  const originalShapes = []

  // Query all supported shape types
  const paths = svgElement.querySelectorAll('path')
  const circles = svgElement.querySelectorAll('circle')
  const rects = svgElement.querySelectorAll('rect')
  const ellipses = svgElement.querySelectorAll('ellipse')
  const polygons = svgElement.querySelectorAll('polygon')
  const polylines = svgElement.querySelectorAll('polyline')
  const groups = svgElement.querySelectorAll('g')

  // Process each shape type
  paths.forEach((p) => {
    cleanedShapes.push(cleanShapeForClip(p))
    originalShapes.push(p.outerHTML)
  })
  
  circles.forEach((c) => {
    cleanedShapes.push(cleanShapeForClip(c))
    originalShapes.push(c.outerHTML)
  })
  
  rects.forEach((r) => {
    cleanedShapes.push(cleanShapeForClip(r))
    originalShapes.push(r.outerHTML)
  })
  
  ellipses.forEach((e) => {
    cleanedShapes.push(cleanShapeForClip(e))
    originalShapes.push(e.outerHTML)
  })
  
  polygons.forEach((p) => {
    cleanedShapes.push(cleanShapeForClip(p))
    originalShapes.push(p.outerHTML)
  })
  
  polylines.forEach((p) => {
    cleanedShapes.push(cleanShapeForClip(p))
    originalShapes.push(p.outerHTML)
  })

  // If no shapes found, try groups (fallback)
  if (cleanedShapes.length === 0 && groups.length > 0) {
    groups.forEach((g) => {
      cleanedShapes.push(cleanShapeForClip(g))
      originalShapes.push(g.outerHTML)
    })
  }

  return { cleanedShapes, originalShapes }
}

/**
 * Remove visual attributes from shape for clipPath usage.
 */
function cleanShapeForClip(element) {
  const clone = element.cloneNode(true)
  
  // Remove all visual styling attributes
  clone.removeAttribute('fill')
  clone.removeAttribute('stroke')
  clone.removeAttribute('stroke-width')
  clone.removeAttribute('opacity')
  clone.removeAttribute('fill-opacity')
  clone.removeAttribute('stroke-opacity')
  clone.removeAttribute('style')
  clone.removeAttribute('xmlns')
  clone.removeAttribute('xmlns:xlink')

  let html = clone.outerHTML
  
  // Clean up any remaining namespace declarations
  html = html.replace(/\s*xmlns="[^"]*"/g, '')
  html = html.replace(/\s*xmlns:xlink="[^"]*"/g, '')

  return html
}
