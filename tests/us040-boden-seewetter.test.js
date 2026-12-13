const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const root = path.join(__dirname, '..')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const css = fs.readFileSync(path.join(root, 'css/layout.css'), 'utf8')
const source = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8')

const pageStart = html.indexOf('data-page="0"')
const nextPageStart = html.indexOf('data-page="1"', pageStart)
assert.ok(pageStart >= 0 && nextPageStart > pageStart, 'Wetterlage & Seewetter should be the start page')
const page = html.slice(pageStart, nextPageStart)
assert.match(page, /id="bodenSeewetterPage"/)
assert.match(page, /data-path="bwk_bodendruck_na_ana\.png"/)
assert.deepStrictEqual(
  Array.from(
    page.matchAll(/data-path="(ico_tkboden_na_[^"]+\.png)"/g),
    ([, imagePath]) => imagePath
  ),
  [
    'ico_tkboden_na_v36.png',
    'ico_tkboden_na_036.png',
    'ico_tkboden_na_060.png',
    'ico_tkboden_na_084.png',
    'ico_tkboden_na_108.png'
  ]
)
assert.match(page, /H\+36 · Lauf 12 UTC/)
assert.match(page, /H\+36 · Lauf 00 UTC/)
assert.match(page, /id="bodenSeewetterCurrent"/)
assert.match(page, /id="bodenSeewetterMidterm"/)
assert.match(page, /class="card boden-seewetter-analysis-card"/)
assert.match(
  source,
  /SEA_INLINE_ZOOM_CARD_SELECTOR\s*=\s*'\.nordatlantik-grid \.card, \.sea-region-grid \.card, \.boden-seewetter-analysis-card, \.boden-seewetter-grid \.card'/
)
assert.match(
  source,
  /function isSeaReportPageWithInlineZoom \(pageIndex\) \{\s*return \(\s*pageIndex === BODEN_SEEWETTER_PAGE_INDEX/
)
assert.match(
  source,
  /if \(cardElement\?\.matches\(SEA_INLINE_ZOOM_CARD_SELECTOR\)\) \{\s*event\.preventDefault\(\)\s*event\.stopPropagation\(\)\s*return/
)
assert.match(
  css,
  /\.boden-seewetter-grid\s*\{[^}]*display:\s*none/s
)
assert.match(
  css,
  /\.boden-seewetter-page\.is-sea-playback-active\s+\.boden-seewetter-grid\s*\{[^}]*display:\s*grid/s
)
assert.match(css, /\.page\[data-page='0'\][^{]*\{[^}]*overflow-y:\s*auto/s)
function extractFunction (name) {
  const match = source.match(
    new RegExp(`  function ${name} \\([\\s\\S]*?\\n  \\}`)
  )
  assert.ok(match, `Missing ${name}`)
  return match[0]
}

function decodeHtml (htmlFragment) {
  return htmlFragment
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

class FixtureDomParser {
  parseFromString (htmlFragment) {
    const body = { textContent: decodeHtml(htmlFragment) }
    const preMatches = Array.from(
      htmlFragment.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi),
      ([, innerHTML]) => ({
        innerHTML,
        textContent: decodeHtml(innerHTML)
      })
    )
    return {
      body,
      querySelectorAll: selector => selector === 'pre' ? preMatches : []
    }
  }
}

const functions = [
  'normalizeInlineText',
  'extractHtmlFragmentText',
  'getBodenReportPreHtml',
  'splitBodenReportSections',
  'parseBodenReportIssue',
  'getBodenForecastAreaGroup',
  'parseBodenSeewetterberichtFromHtml',
  'parseBodenMittelfristberichtFromHtml',
  'parseBodenReportIssuedAtTimestamp',
  'isBodenReportStale',
  'formatSeaReportAge',
  'getCompactSeaReportStatusLabel',
  'getBodenReportStatusLabel'
].map(extractFunction)
const context = vm.createContext({
  DOMParser: FixtureDomParser,
  HOUR_IN_MS: 60 * 60 * 1000,
  BODEN_SEEWETTER_PAGE_INDEX: 0,
  currentPageIndex: 0,
  isNordatlantikReportInteraction: () => false,
  isRegionalSeaReportInteraction: () => false
})
vm.runInContext([
  ...functions,
  extractFunction('isBodenSeewetterReportInteraction'),
  extractFunction('isSeaReportInteraction')
].join('\n'), context)

const currentReport = context.parseBodenSeewetterberichtFromHtml(`
  <pre>
    <b>Seewetterbericht für Nord- und Ostsee</b><br>
    herausgegeben vom Deutschen Wetterdienst<br>
    am 06.12.2026, 12:30 MEZ<br>
    <b>Aktuelle Wetterlage</b><br>
    Ein Hoch liegt über dem Nordatlantik.<br>
    <b>Vorhersage für Montag bis Dienstag</b><br>
    <b>Südwestliche Nordsee</b><br>
    <b>Montag</b><br>
    Westliche Winde 5 bis 6.<br>
    <b>Deutsche Bucht</b><br>
    <b>Dienstag:</b><br>
    Südwestliche Winde 4 bis 5.<br>
    <b>Skagerrak</b><br>
    <b>Montag</b><br>
    Südliche Winde 3 bis 4.
  </pre>
`)
assert.strictEqual(currentReport.issuedAt, '06.12.2026, 12:30 MEZ')
assert.strictEqual(
  currentReport.weatherSituation,
  'Ein Hoch liegt über dem Nordatlantik.'
)
assert.deepStrictEqual(
  Array.from(currentReport.areas, area => [area.areaName, area.group]),
  [
    ['Südwestliche Nordsee', 'Nordsee'],
    ['Deutsche Bucht', 'Nordsee'],
    ['Skagerrak', 'Ostsee']
  ]
)
assert.deepStrictEqual(
  Array.from(currentReport.areas[1].forecasts, forecast => forecast.day),
  ['Dienstag']
)

const midtermReport = context.parseBodenMittelfristberichtFromHtml(`
  <pre>
    <b>Mittelfrist-Seewetterbericht für Nord- und Ostsee</b><br>
    herausgegeben vom Deutschen Wetterdienst<br>
    am 06.12.2026, 23.06 UTC.<br>
    <b>Wetterlage und -entwicklung:</b><br>
    Ein Hoch verlagert sich zum Atlantik.<br>
    <b>Vorhersagen für die Nordsee:</b><br>
    <b>Mittwoch:</b><br>
    Westliche Winde 5 bis 6.<br>
    <b>Meeresoberflächentemperaturen:</b><br>
    Norden 8 bis 10 Grad.<br>
    <b>Vorhersagen für die Ostsee einschl. Skagerrak und Kattegat:</b><br>
    <b>Donnerstag:</b><br>
    Nordwestliche Winde 6.<br>
    <b>Meeresoberflächentemperaturen:</b><br>
    Osten 5 bis 8 Grad.
  </pre>
`)
assert.strictEqual(midtermReport.issuedAt, '06.12.2026, 23:06 UTC')
assert.strictEqual(midtermReport.sections.length, 7)
assert.strictEqual(
  midtermReport.sections[midtermReport.sections.length - 1].text,
  'Osten 5 bis 8 Grad.'
)

const utcTimestamp = context.parseBodenReportIssuedAtTimestamp(
  '06.12.2026, 12:30 UTC'
)
assert.strictEqual(
  context.parseBodenReportIssuedAtTimestamp('06.12.2026, 13:30 MEZ'),
  utcTimestamp
)
assert.strictEqual(
  context.parseBodenReportIssuedAtTimestamp('06.12.2026, 14:30 MESZ'),
  utcTimestamp
)
assert.strictEqual(
  context.isBodenReportStale(
    { issuedAt: '06.12.2026, 12:30 UTC' },
    60 * 60 * 1000,
    utcTimestamp + 60 * 60 * 1000 + 1
  ),
  true
)
const statusPayload = { issuedAt: '06.12.2026, 12:30 MEZ', updatedAt: Date.now() }
const freshConfig = { staleAfterMs: Infinity }
const compactStatus = 'DWD: 06.12.2026 12:30 MEZ · Abruf: vor 0 Min.'
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'current', freshConfig), compactStatus)
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'cached', freshConfig), compactStatus)
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'offline', freshConfig), `Offline · ${compactStatus}`)
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'stale', freshConfig), `Aktualisierung nicht möglich · ${compactStatus}`)
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'storageWarning', freshConfig), `Offline-Speicherung nicht verfügbar · ${compactStatus}`)
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'current', { staleAfterMs: -Infinity }), `VERALTET · ${compactStatus}`)
assert.strictEqual(context.getBodenReportStatusLabel(statusPayload, 'offline', { staleAfterMs: -Infinity }), `Offline · VERALTET · ${compactStatus}`)
assert.strictEqual(
  context.getBodenReportStatusLabel({ ...statusPayload, updatedAt: null }, 'offline', freshConfig),
  'Offline · DWD: 06.12.2026 12:30 MEZ · Abruf: unbekannt'
)
assert.strictEqual(context.formatSeaReportAge(undefined), 'unbekannt')
assert.strictEqual(context.formatSeaReportAge(''), 'unbekannt')
assert.strictEqual(context.formatSeaReportAge('invalid'), 'unbekannt')
assert.strictEqual(context.formatSeaReportAge(Date.now() - 3 * 60 * 60 * 1000), 'vor 3 Std.')
assert.strictEqual(context.formatSeaReportAge(Date.now() - 3 * 24 * 60 * 60 * 1000), 'vor 3 Tagen')
assert.strictEqual(
  context.isSeaReportInteraction({
    closest: selector => selector === '#bodenSeewetterCurrent, #bodenSeewetterMidterm, .boden-seewetter-front-legend'
      ? {}
      : null
  }),
  true
)
context.currentPageIndex = 1
assert.strictEqual(
  context.isBodenSeewetterReportInteraction({
    closest: () => ({})
  }),
  false
)

const legendTimeContext = vm.createContext({ HOUR_IN_MS: 60 * 60 * 1000 })
vm.runInContext([
  extractFunction('getBerlinUtcOffsetHours'),
  extractFunction('formatBodenLegendTimeHint')
].join('\n'), legendTimeContext)
for (const [isoTime, expected] of [
  ['2026-12-13T12:00:00Z', 'Karte UTC · jetzt MEZ: 12\u00a0UTC = 13\u00a0Uhr\u00a0MEZ'],
  ['2026-07-01T12:00:00Z', 'Karte UTC · jetzt MESZ: 12\u00a0UTC = 14\u00a0Uhr\u00a0MESZ'],
  ['2026-03-29T00:59:00Z', 'Karte UTC · jetzt MEZ: 12\u00a0UTC = 13\u00a0Uhr\u00a0MEZ'],
  ['2026-03-29T01:00:00Z', 'Karte UTC · jetzt MESZ: 12\u00a0UTC = 14\u00a0Uhr\u00a0MESZ'],
  ['2026-10-25T00:59:00Z', 'Karte UTC · jetzt MESZ: 12\u00a0UTC = 14\u00a0Uhr\u00a0MESZ'],
  ['2026-10-25T01:00:00Z', 'Karte UTC · jetzt MEZ: 12\u00a0UTC = 13\u00a0Uhr\u00a0MEZ']
]) {
  assert.strictEqual(
    legendTimeContext.formatBodenLegendTimeHint(new Date(isoTime)),
    expected,
    `Legend time hint should follow German time at ${isoTime}`
  )
}

console.log('US-040 Wetterlage & Seewetter checks passed')
