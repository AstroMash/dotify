import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitMask, getMaskBounds, resizeArtboard, resizeMask, sizeWithRatio } from '../src/core/geometry.js'
import { generatePattern } from '../src/core/generatePattern.js'
import { maskToSVG } from '../src/core/mask.js'
import { renderPattern } from '../src/core/renderPattern.js'
import { randomSeed } from '../src/core/seededRandom.js'
import { buildSVG } from '../src/core/svgExport.js'
import { DEFAULT_CONFIG } from '../src/state/configSchema.js'

const count = (text, piece) => text.split(piece).length - 1

test('the same seed always gives the same pattern', () => {
  const config = { ...DEFAULT_CONFIG, seed: 1234 }
  assert.deepEqual(generatePattern(config), generatePattern({ ...config }))
  assert.notDeepEqual(generatePattern(config), generatePattern({ ...config, seed: 1235 }))
})

test('random seeds are numbers the seed box can show', () => {
  for (let i = 0; i < 1000; i++) {
    const seed = randomSeed()
    assert.ok(Number.isInteger(seed) && seed >= 0 && seed <= 9999)
  }
})

test('the checkerboard removes half the dots and nothing else does', () => {
  const config = { ...DEFAULT_CONFIG, randomRemoval: 0 }
  assert.equal(generatePattern({ ...config, checkerboardThreshold: 100 }).length, 900)
  assert.equal(generatePattern({ ...config, checkerboardThreshold: 0 }).length, 450)
})

test('the preview and the download have the same dots', () => {
  const config = { ...DEFAULT_CONFIG, cornerRadius: 40 }
  const dots = generatePattern(config).length
  assert.equal(count(renderPattern(config), 'M'), dots)
  assert.equal(count(renderPattern(config, null, { separateDots: true }), '<rect'), dots)
})

test('the download keeps its size, scales, and only has a background when asked', () => {
  const file = buildSVG('<g/>', DEFAULT_CONFIG, false)
  assert.match(file, /width="600" height="600" viewBox="0 0 600 600"/)
  assert.equal(count(file, '<rect'), 0)
  assert.equal(count(buildSVG('<g/>', DEFAULT_CONFIG, true), '<rect'), 1)
})

test('a mask starts centered on the artboard', () => {
  const viewBox = { width: 24, height: 12 }
  const bounds = getMaskBounds(viewBox, fitMask(viewBox, DEFAULT_CONFIG))
  assert.deepEqual(bounds, { x: 60, y: 180, width: 480, height: 240 })
})

test('a mask shape keeps its own transform', () => {
  const shapes = [{ tag: 'rect', attributes: 'width="5"', transform: 'rotate(45)' }]
  assert.equal(
    maskToSVG(shapes, { clipOffsetX: 10, clipOffsetY: 20, clipScale: 2 }),
    '<rect width="5" transform="translate(10 20) scale(2) rotate(45)"/>'
  )
})

test('resizing a mask leaves the opposite corner in place', () => {
  const bounds = { x: 100, y: 50, width: 200, height: 100 }

  for (const corner of ['tl', 'tr', 'bl', 'br']) {
    const pullX = corner.includes('l') ? -200 : 200
    const pullY = corner.includes('t') ? -100 : 100
    const { clipScale, clipOffsetX, clipOffsetY } = resizeMask(corner, bounds, 1, pullX, pullY)

    assert.equal(clipScale, 2)
    assert.equal(clipOffsetX, corner.includes('l') ? -100 : 100)
    assert.equal(clipOffsetY, corner.includes('t') ? -50 : 50)
  }
})

test('every artboard handle follows the pointer', () => {
  const start = { artboardWidth: 600, artboardHeight: 400 }
  const size = (handle, dx, dy) => Object.values(resizeArtboard(handle, start, dx, dy, null))

  assert.deepEqual(size('r', 50, 99), [650, 400])
  assert.deepEqual(size('l', 50, 99), [550, 400])
  assert.deepEqual(size('b', 99, 50), [600, 450])
  assert.deepEqual(size('tl', -50, -50), [650, 450])
  assert.deepEqual(size('br', 5000, -5000), [2000, 100])
})

test('a locked ratio holds, even at the size limits', () => {
  assert.deepEqual(sizeWithRatio(1000, 2), { artboardWidth: 1000, artboardHeight: 500 })
  assert.deepEqual(sizeWithRatio(9999, 0.5), { artboardWidth: 1000, artboardHeight: 2000 })
  assert.deepEqual(sizeWithRatio(1, 2), { artboardWidth: 200, artboardHeight: 100 })
})
