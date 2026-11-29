const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')
const css = fs.readFileSync(path.join(__dirname, '../css/layout.css'), 'utf8')
const app = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8')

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
assert.match(app, /REGIONAL_INLINE_ZOOM_TAP_SCALE\s*=\s*1\.5/)
assert.match(app, /isRegionalSeaReportPageIndex/)
assert.match(app, /resetRegionalSeaInlineZooms/)
assert.match(app, /ensureRegionalSeaInlineZoomCard/)
assert.match(app, /function zoomRegionalSeaInlineAtPoint/)

assert.match(
  css,
  /\.sea-region-grid \.card img\s*\{[^}]*object-fit:\s*contain;[^}]*object-position:\s*center center;/s
)
assert.match(
  css,
  /\.sea-region-grid \.card\.is-inline-zoomed/
)
assert.match(
  css,
  /overflow:\s*visible/
)
assert.match(
  css,
  /\.sea-region-grid \.card\.is-inline-zoomed \.sea-region-card__label\s*\{[^}]*visibility:\s*hidden/s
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
assert.strictEqual(context.clampRegionalSeaInlineScale(1.5), 1.5)
assert.strictEqual(context.clampRegionalSeaInlineScale(4), 3)

assert.match(
  app,
  /if \(isRegionalSeaReportPageIndex\(getImagePageIndex\(imageElement\)\)\) \{\s*event\.preventDefault\(\)\s*event\.stopPropagation\(\)\s*return/
)

console.log('US-033 regional inline zoom regression checks passed')
