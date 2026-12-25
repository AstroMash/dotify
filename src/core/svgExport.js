/** Wrap pattern markup in a complete SVG file, with or without the artboard's background. */
export function buildSVG(markup, { artboardWidth, artboardHeight, artboardBgColor }, includeBackground) {
  const size = `width="${artboardWidth}" height="${artboardHeight}"`

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${artboardWidth} ${artboardHeight}">`,
    includeBackground && `<rect ${size} fill="${artboardBgColor}"/>`,
    markup,
    '</svg>',
    '',
  ]
    .filter((line) => line !== false)
    .join('\n')
}

/** Save an SVG to the visitor's computer. */
export function downloadSVG(svg, filename = 'dotify-halftone.svg') {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()

  // Some browsers are still reading the file when click() returns
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
