const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')
const css = fs.readFileSync(path.join(__dirname, '../css/layout.css'), 'utf8')
const app = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8')

for (const pageIndex of [1, 2, 4, 5]) {
  const pageStart = html.indexOf(
    `<section\n            class="page"\n            data-page="${pageIndex}"`
  )
  const nextPageStart = html.indexOf('\n          </section>', pageStart)
  assert.ok(pageStart >= 0, `Missing regional sea page ${pageIndex}`)
  const page = html.slice(
    pageStart,
    nextPageStart
  )
  assert.strictEqual(
    (page.match(/<figure class="card">/g) || []).length,
    4,
    `Regional sea page ${pageIndex} must contain four cards`
  )
}

assert.match(app, /REGIONAL_INLINE_ZOOM_MAX_SCALE\s*=\s*3/)
assert.match(app, /REGIONAL_INLINE_ZOOM_WHEEL_STEP\s*=\s*0\.18/)
assert.match(app, /REGIONAL_INLINE_ZOOM_TAP_SCALE\s*=\s*2/)
assert.match(
  app,
  /function isSeaReportPageWithInlineZoom \(pageIndex\) \{\s*return \(\s*pageIndex === BODEN_SEEWETTER_PAGE_INDEX \|\|/
)
assert.match(
  app,
  /SEA_INLINE_ZOOM_CARD_SELECTOR\s*=\s*'\.nordatlantik-grid \.card, \.sea-region-grid \.card, \.boden-seewetter-analysis-card, \.boden-seewetter-grid \.card'/
)
assert.match(app, /resetRegionalSeaInlineZooms/)
assert.match(app, /ensureRegionalSeaInlineZoomCard/)
assert.match(app, /function zoomRegionalSeaInlineAtPoint/)
assert.match(
  app,
  /zoomRegionalSeaInlineAtPoint\(\s*cardElement,\s*event\.clientX,\s*event\.clientY,\s*state\.scale \+ zoomDelta/
)
assert.match(
  app,
  /pinchStartOffsetX:\s*0,[\s\S]*?pinchStartX:\s*0/
)
assert.match(
  app,
  /zoomRegionalSeaInlineAtPoint\(\s*cardElement,\s*\(firstTouch\.clientX \+ secondTouch\.clientX\) \/ 2,[\s\S]*?scale:\s*state\.pinchStartScale,[\s\S]*?clientX:\s*state\.pinchStartX/
)

assert.match(
  css,
  /\.nordatlantik-grid \.card img,\s*\.sea-region-grid \.card img\s*\{[^}]*object-fit:\s*contain;[^}]*object-position:\s*center center;/s
)
assert.match(
  css,
  /\.nordatlantik-grid \.card:focus:not\(:focus-visible\),\s*\.sea-region-grid \.card:focus:not\(:focus-visible\)\s*\{[^}]*outline:\s*none;/s
)
assert.match(
  css,
  /\.nordatlantik-grid \.card:focus-visible,\s*\.sea-region-grid \.card:focus-visible\s*\{[^}]*outline:\s*3px solid #ffd45a;[^}]*outline-offset:\s*2px;/s
)
assert.match(
  css,
  /\.nordatlantik-grid \.card\.is-inline-zoomed,\s*\.sea-region-grid \.card\.is-inline-zoomed/
)
assert.match(
  css,
  /overflow:\s*visible/
)
assert.match(
  css,
  /\.nordatlantik-grid \.card\.is-inline-zoomed \.nordatlantik-card__label,\s*\.sea-region-grid \.card\.is-inline-zoomed \.sea-region-card__label\s*\{[^}]*visibility:\s*hidden/s
)
assert.doesNotMatch(app, /sea-region-inline-controls/)
assert.match(app, /isDoubleTap/)
assert.match(app, /addEventListener\('dblclick'/)

const helperMatch = app.match(
  /function clampRegionalSeaInlineScale \([\s\S]*?\n  \}/
)
assert.ok(helperMatch, 'Regional inline zoom scale helper is missing')

const context = vm.createContext({
  REGIONAL_INLINE_ZOOM_MIN_SCALE: 1,
  REGIONAL_INLINE_ZOOM_MAX_SCALE: 3
})
vm.runInContext(helperMatch[0], context)

assert.strictEqual(context.clampRegionalSeaInlineScale(0.5), 1)
assert.strictEqual(context.clampRegionalSeaInlineScale(2), 2)
assert.strictEqual(context.clampRegionalSeaInlineScale(4), 3)

const zoomState = { scale: 1, offsetX: 0, offsetY: 0 }
const zoomCard = {
  getBoundingClientRect: () => ({
    left: 100,
    top: 50,
    width: 200,
    height: 100
  })
}
context.getRegionalSeaInlineZoomState = () => zoomState
context.clampRegionalSeaInlineScale = scale =>
  Math.min(3, Math.max(1, scale))
context.applyRegionalSeaInlineZoom = () => {}
const zoomAtPointMatch = app.match(
  /function zoomRegionalSeaInlineAtPoint \([\s\S]*?\n  \}/
)
assert.ok(zoomAtPointMatch, 'Inline zoom focal-point helper is missing')
vm.runInContext(zoomAtPointMatch[0], context)

context.zoomRegionalSeaInlineAtPoint(zoomCard, 140, 65, 2)
assert.strictEqual(
  (140 - 100 - 100 - zoomState.offsetX) / zoomState.scale,
  -60,
  'Zooming at a point must keep that image point under the pointer'
)
assert.strictEqual(
  (65 - 50 - 50 - zoomState.offsetY) / zoomState.scale,
  -35,
  'Zooming at a point must keep that image point under the pointer'
)

const pinchOrigin = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  clientX: 140,
  clientY: 65
}
context.zoomRegionalSeaInlineAtPoint(zoomCard, 150, 80, 2.5, pinchOrigin)
assert.strictEqual(
  (150 - 100 - 100 - zoomState.offsetX) / zoomState.scale,
  -60,
  'Pinch zoom must follow the moving midpoint without shifting its image point'
)
assert.strictEqual(
  (80 - 50 - 50 - zoomState.offsetY) / zoomState.scale,
  -35,
  'Pinch zoom must follow the moving midpoint without shifting its image point'
)

const clampMatch = app.match(
  /function clampRegionalSeaInlinePan \([\s\S]*?\n  \}/
)
assert.ok(clampMatch, 'Inline zoom pan clamp is missing')
context.clampValue = (value, min, max) => Math.min(max, Math.max(min, value))
vm.runInContext(clampMatch[0], context)
const panState = { scale: 2, offsetX: 1000, offsetY: -1000 }
context.clampRegionalSeaInlinePan(zoomCard, panState)
assert.strictEqual(panState.offsetX, 100)
assert.strictEqual(panState.offsetY, -50)

assert.match(
  app,
  /if \(cardElement\?\.matches\(SEA_INLINE_ZOOM_CARD_SELECTOR\)\) \{\s*event\.preventDefault\(\)\s*event\.stopPropagation\(\)\s*return/
)

console.log('US-033 regional inline zoom regression checks passed')
