/**
 * Export SVG content as downloadable file.
 */
export function downloadSVG(svgContent, canvasWidth, canvasHeight, canvasBgColor, filename = 'dotify-halftone.svg') {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${canvasWidth}" height="${canvasHeight}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${canvasBgColor}"/>
  ${svgContent}
</svg>`

  const blob = new Blob([svg], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
