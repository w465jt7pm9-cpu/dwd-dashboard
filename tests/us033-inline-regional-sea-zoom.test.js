const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')
const css = fs.readFileSync(path.join(__dirname, '../css/layout.css'), 'utf8')
const app = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8')

assert.match(app, /function initializeSeaMapPlayback/)
assert.match(app, /Prognosehorizont \$\{horizonLabels\[activeIndex\]\}/)
assert.match(app, /setInterval\([\s\S]*?\}, 2000\)/)
assert.match(app, /sea-region-playback__overview/)
assert.match(app, /is-sea-map-transitioning/)
assert.match(css, /\.sea-region-grid\.is-sea-map-single-view/)
assert.match(css, /transition:\s*opacity 240ms ease/)
assert.match(css, /\.sea-region-grid \.card\[hidden\]\s*\{\s*display:\s*none;/)

for (const pageIndex of [7, 8, 9, 10]) {
  const pageStart = html.indexOf(
    `<section\n            class="page"\n            data-page="${pageIndex}"`
  )
  const nextPageStart = html.indexOf(
    '<section\n            class="page"',
    pageStart + 1
  )
  assert.ok(pageStart >= 0, `Missing regional sea page ${pageIndex}`)
  const page = html.slice(
    pageStart,
    nextPageStart < 0 ? html.length : nextPageStart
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
  /function isSeaReportPageWithInlineZoom \(pageIndex\) \{\s*return \(\s*pageIndex === NORDATLANTIK_PAGE_INDEX/
)
assert.match(
  app,
  /SEA_INLINE_ZOOM_CARD_SELECTOR\s*=\s*'\.nordatlantik-grid \.card, \.sea-region-grid \.card'/
)
assert.match(app, /resetRegionalSeaInlineZooms/)
assert.match(app, /ensureRegionalSeaInlineZoomCard/)
assert.match(app, /function zoomRegionalSeaInlineAtPoint/)

assert.match(
  css,
  /\.nordatlantik-grid \.card img,\s*\.sea-region-grid \.card img\s*\{[^}]*object-fit:\s*contain;[^}]*object-position:\s*center center;/s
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
assert.match(
  app,
  /if \(isSeaReportPageWithInlineZoom\(getImagePageIndex\(imageElement\)\)\) \{\s*event\.preventDefault\(\)\s*event\.stopPropagation\(\)\s*return/
)

console.log('US-033 regional inline zoom regression checks passed')
