/**
 * Export SVG content as downloadable file.
 * Only exports content within artboard bounds.
 * 
 * @param {string} svgContent - Generated SVG content
 * @param {number} artboardWidth - Artboard width
 * @param {number} artboardHeight - Artboard height
 * @param {string} artboardBgColor - Artboard background color
 * @param {boolean} includeBackground - Whether to include background in export
 * @param {string} filename - Output filename
 */
export function downloadSVG(
  svgContent, 
  artboardWidth, 
  artboardHeight, 
  artboardBgColor, 
  includeBackground = false,
  filename = 'dotify-halftone.svg'
) {
  // Build background rect (optional)
  const backgroundRect = includeBackground
    ? `<rect width="100%" height="100%" fill="${artboardBgColor}"/>`
    : ''

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${artboardWidth}" height="${artboardHeight}" xmlns="http://www.w3.org/2000/svg">
  ${backgroundRect}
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
