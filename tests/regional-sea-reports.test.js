const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

class FakeElement {
  constructor (html) {
    this.html = html
  }

  get textContent () {
    return this.html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&ouml;/gi, 'ö')
      .replace(/&auml;/gi, 'ä')
      .replace(/&uuml;/gi, 'ü')
      .replace(/&szlig;/gi, 'ß')
      .replace(/\s+/g, ' ')
      .trim()
  }

  querySelectorAll (selector) {
    const tags = selector.split(',').map(tag => tag.trim())
    if (!tags.every(tag => /^[a-z]+$/i.test(tag))) {
      return []
    }

    return tags.flatMap(tag => {
      const regex = new RegExp(
        `<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`,
        'gi'
      )
      return Array.from(this.html.matchAll(regex), match => new FakeElement(match[1]))
    })
  }
}

class FakeDOMParser {
  parseFromString (html) {
    const body = new FakeElement(html)
    return {
      body,
      querySelectorAll: selector => body.querySelectorAll(selector)
    }
  }
}

const source = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8')
const css = fs.readFileSync(path.join(__dirname, '../css/layout.css'), 'utf8')
const filterHelpers = source.match(
  /function saveSeaAreaFilterState \([\s\S]*?(?=\n  function captureSeaAreaView)/
)
assert.ok(filterHelpers, 'Missing sea area filter state helpers')
assert.match(
  source,
  /<div class="sea-area-filter__heading"><h3>Sichtbare Seegebiete<\/h3><button type="button" class="sea-area-filter__all">Alle anzeigen<\/button><\/div>/
)
assert.match(css, /\.sea-area-filter__panel\s*\{[^}]*width:\s*min\(64rem,\s*calc\(100vw - var\(--safe-left\) - var\(--safe-right\) - 2 \* var\(--space-3\)\)\);/)
assert.match(css, /@media \(min-width:\s*56rem\)\s*\{\s*\.sea-area-filter__options\s*\{[^}]*min\(100%,\s*22rem\)/)
assert.match(css, /\.sea-area-filter__heading\s*\{[^}]*display:\s*flex;[^}]*justify-content:\s*space-between;/)
assert.match(css, /\.sea-area-filter__heading h3\s*\{[^}]*font-weight:\s*700;/)
assert.match(css, /\.sea-area-filter__option\s*\{[^}]*display:\s*flex;[^}]*justify-content:\s*flex-start;/)
assert.match(css, /\.sea-area-filter__panel label\s*\{[^}]*width:\s*fit-content;[^}]*max-width:\s*calc\(100% - 8rem\);/)
assert.match(source, /<legend class="sea-area-filter__legend">Sichtbare Seegebiete<\/legend>/)
assert.match(css, /\.sea-area-filter__legend\s*\{[^}]*clip:\s*rect\(0,\s*0,\s*0,\s*0\);/)
const storedFilters = new Map()
const filterContext = vm.createContext({
  SEA_AREA_FILTER_STORAGE_KEY_PREFIX: 'filter:',
  seaAreaFilterStates: new Map(),
  localStorage: {
    getItem: key => storedFilters.get(key) || null,
    setItem: (key, value) => storedFilters.set(key, value)
  },
  console: { warn: () => {} }
})
vm.runInContext(filterHelpers[0], filterContext)
const areas = (...names) => names.map(areaName => ({ areaName }))
let selection = filterContext.getSeaAreaFilterState('ostsee', areas('A', 'B'))
assert.deepStrictEqual(Array.from(selection.excluded), [])
selection.excluded = ['A']
filterContext.saveSeaAreaFilterState('ostsee', selection)
filterContext.seaAreaFilterStates.clear()
selection = filterContext.getSeaAreaFilterState('ostsee', areas('A', 'B', 'C'))
assert.deepStrictEqual(Array.from(selection.excluded), ['A'])
assert.deepStrictEqual(Array.from(selection.known), ['A', 'B', 'C'])
assert.deepStrictEqual(
  Array.from(filterContext.getSeaAreaFilterState('nordatlantik', areas('A', 'B')).excluded),
  []
)
selection = filterContext.getSeaAreaFilterState('ostsee', areas('A', 'D'))
assert.deepStrictEqual(Array.from(selection.excluded), [])
assert.strictEqual(selection.resetNotice, true)
filterContext.localStorage.setItem = () => { throw new Error('Storage unavailable') }
selection.excluded = ['A']
filterContext.saveSeaAreaFilterState('ostsee', selection)
assert.strictEqual(selection.storageWarning, true)
assert.deepStrictEqual(Array.from(selection.excluded), ['A'])

const updateWeatherTextMatch = source.match(
  /function updateSeaRegionWeatherText \(reportElement\) \{[\s\S]*?\n  \}/
)
assert.ok(updateWeatherTextMatch, 'Missing mobile weather-text preview helper')
const weatherTextClasses = new Set()
const weatherTextStyle = new Map()
const weatherText = {
  scrollHeight: 384,
  style: {
    removeProperty: property => weatherTextStyle.delete(property),
    setProperty: (property, value) => weatherTextStyle.set(property, value)
  },
  classList: {
    add: name => weatherTextClasses.add(name),
    remove: name => weatherTextClasses.delete(name)
  }
}
const weatherButtonAttributes = new Map([['aria-expanded', 'false']])
const weatherButton = {
  hidden: true,
  textContent: 'Weiterlesen',
  getAttribute: name => weatherButtonAttributes.get(name),
  setAttribute: (name, value) => weatherButtonAttributes.set(name, value)
}
const weatherSituation = {
  open: true,
  querySelector: selector => ({
    '.sea-region-report__situation-text': weatherText,
    '.sea-region-report__more': weatherButton
  })[selector]
}
const timeseries = {
  getBoundingClientRect: () => ({
    height: Number.parseFloat(
      weatherTextStyle.get('--sea-region-weather-preview-height') || '0'
    ) <= 144 ? 32 : 0
  })
}
const weatherReport = {
  querySelector: selector => ({
    '.sea-region-report__situation': weatherSituation,
    '.sea-region-report__timeseries': timeseries
  })[selector]
}
const weatherTextContext = vm.createContext({
  window: {
    matchMedia: () => ({ matches: true }),
    getComputedStyle: () => ({ lineHeight: '24px' })
  }
})
vm.runInContext(updateWeatherTextMatch[0], weatherTextContext)
weatherTextContext.updateSeaRegionWeatherText(weatherReport)
assert.strictEqual(weatherButton.hidden, false)
assert.strictEqual(weatherTextClasses.has('is-collapsed'), true)
assert.strictEqual(
  weatherTextStyle.get('--sea-region-weather-preview-height'),
  '144px',
  'Weather preview should adapt to preserve visible timeseries space'
)
weatherButtonAttributes.set('aria-expanded', 'true')
weatherTextContext.updateSeaRegionWeatherText(weatherReport)
assert.strictEqual(weatherTextClasses.has('is-collapsed'), false)
assert.strictEqual(
  weatherTextStyle.has('--sea-region-weather-preview-height'),
  false,
  'Expanded weather text should not keep the preview height limit'
)
weatherText.scrollHeight = 100
weatherButtonAttributes.set('aria-expanded', 'false')
weatherTextContext.updateSeaRegionWeatherText(weatherReport)
assert.strictEqual(weatherButton.hidden, true, 'Short weather text should not show a toggle')

const helpersMatch = source.match(
  /function normalizeInlineText \([\s\S]*?function fetchSeaTimeseriesPayload \([\s\S]*?\n {2}\}/
)
assert.ok(helpersMatch, 'Could not extract regional DWD parser helpers')

const statusLabelMatch = source.match(
  /function getSeaReportStatusLabel \(payload, status\) \{[\s\S]*?\n  \}/
)
assert.ok(statusLabelMatch, 'Could not find sea report status label helper')
const statusContext = vm.createContext({})
for (const name of ['formatSeaReportAge', 'getCompactSeaReportStatusLabel']) {
  const helper = source.match(new RegExp(`function ${name} \\([\\s\\S]*?\\n  \\}`))
  assert.ok(helper, `Could not find ${name}`)
  vm.runInContext(helper[0], statusContext)
}
vm.runInContext(statusLabelMatch[0], statusContext)
const statusPayload = {
  issuedAt: '29.11.2026, 11.00 UTC',
  updatedAt: Date.now()
}
const currentStatusLabel = statusContext.getSeaReportStatusLabel(
  statusPayload,
  'current'
)
assert.strictEqual(currentStatusLabel, 'DWD: 29.11.2026 11:00 UTC · Abruf: vor 0 Min.')
assert.strictEqual(statusContext.getSeaReportStatusLabel(statusPayload, 'cached'), currentStatusLabel)
assert.strictEqual(statusContext.getSeaReportStatusLabel(statusPayload, 'offline'), `Offline · ${currentStatusLabel}`)
assert.strictEqual(statusContext.getSeaReportStatusLabel(statusPayload, 'stale'), `Aktualisierung nicht möglich · ${currentStatusLabel}`)
assert.strictEqual(statusContext.getSeaReportStatusLabel(statusPayload, 'storageWarning'), `Offline-Speicherung nicht verfügbar · ${currentStatusLabel}`)
assert.strictEqual(
  statusContext.getSeaReportStatusLabel({ ...statusPayload, updatedAt: null }, 'offline'),
  'Offline · DWD: 29.11.2026 11:00 UTC · Abruf: unbekannt'
)

const context = vm.createContext({
  Array,
  Map,
  NORDATLANTIK_MAP_FORECAST_HOURS: [0, 36, 60, 84],
  HOUR_IN_MS: 60 * 60 * 1000,
  RegExp,
  String,
  DOMParser: FakeDOMParser
})
vm.runInContext(helpersMatch[0], context)

const northSeaFixture = fs.readFileSync(
  path.join(__dirname, 'fixtures/dwd/regional-nordsee-forecast.html'),
  'utf8'
)
const balticSeaFixture = fs.readFileSync(
  path.join(__dirname, 'fixtures/dwd/regional-ostsee-forecast.html'),
  'utf8'
)
const mediterraneanFixture = fs.readFileSync(
  path.join(__dirname, 'fixtures/dwd/regional-mediterranean-forecast.html'),
  'utf8'
)

const regionalConfigs = [
  {
    key: 'nordsee',
    label: 'Nordsee',
    reportTitle: 'Seewettervorhersagen Nordsee',
    source: northSeaFixture,
    expectedIssuedAt: '27.11.2026, 11.00 UTC',
    expectedForecastPeriod: 'Fr, 27.11.2026 00',
    expectedForecastStartAt: Date.UTC(2026, 10, 27, 0),
    expectedFirstRow: {
      slotKey: 'Fr00',
      day: 'Fr',
      hour: '00',
      windDirection: 'E-SE',
      windBft: '4-5',
      gustBft: '6',
      waveM: '1',
      weather: 'RAIN'
    }
  },
  {
    key: 'ostsee',
    label: 'Ostsee',
    reportTitle: 'Seewettervorhersagen Ostsee',
    source: balticSeaFixture,
    expectedIssuedAt: '29.11.2026, 11.00 UTC',
    expectedForecastPeriod: 'So, 29.11.2026 00',
    expectedForecastStartAt: Date.UTC(2026, 10, 29, 0),
    expectedWeatherSituation:
      'Ein Hoch über der Ukraine wandert unter Abschwächung nach Ungarn.',
    expectedArea: {
      areaName: 'Skagerrak',
      position: '58.30N 9.80E',
      waterTemp: '9 C'
    },
    expectedFirstRow: {
      slotKey: 'So06',
      day: 'So',
      hour: '06',
      windDirection: 'S',
      windBft: '5-6',
      gustBft: '7',
      waveM: '2.5',
      weather: ''
    }
  },
  {
    key: 'mittelmeer-west',
    label: 'Westliches Mittelmeer',
    reportTitle: 'Seewettervorhersagen Mittelmeer Westteil',
    source: mediterraneanFixture,
    expectedIssuedAt: '27.11.2026, 09.00 UTC',
    expectedForecastPeriod: 'Fr, 27.11.2026 00',
    expectedForecastStartAt: Date.UTC(2026, 10, 27, 0),
    expectedFirstRow: {
      slotKey: 'Fr00',
      day: 'Fr',
      hour: '00',
      windDirection: 'NW',
      windBft: '3',
      gustBft: '5',
      waveM: '1',
      weather: 'SH'
    }
  },
  {
    key: 'mittelmeer-ost',
    label: 'Östliches Mittelmeer',
    reportTitle: 'Seewettervorhersagen Mittelmeer Ostteil',
    source: mediterraneanFixture,
    expectedIssuedAt: '27.11.2026, 09.00 UTC',
    expectedForecastPeriod: 'Fr, 27.11.2026 00',
    expectedForecastStartAt: Date.UTC(2026, 10, 27, 0),
    expectedFirstRow: {
      slotKey: 'Fr00',
      day: 'Fr',
      hour: '00',
      windDirection: 'NW',
      windBft: '3',
      gustBft: '5',
      waveM: '1',
      weather: 'SH'
    }
  }
]

const regionalMapHorizons = [0, 24, 48, 72]

const missingPositionReport = mediterraneanFixture.replace('</table>', [
  '<tr><td colspan="07">Adria-Mitte WT: 17 C</td></tr>',
  '<tr><td>Fr</td><td>06</td><td>NE</td><td>2</td><td>4</td><td>0.5</td><td>SH</td></tr>',
  '<tr><td colspan="07">Adria-Sued (unlesbar) WT: 18 C</td></tr>',
  '<tr><td>Fr</td><td>06</td><td>E</td><td>3</td><td>5</td><td>1</td><td>RAIN</td></tr></table>'
].join(''))
for (const config of regionalConfigs) {
  const parsedAreas = context.parseRegionalSeaForecastFromHtml(missingPositionReport, config).areas
  assert.deepStrictEqual(Array.from(parsedAreas, area => [
    area.areaName, area.position, area.waterTemp, area.rows.length, area.rows[0].windDirection
  ]), [
    ['Seegebiet Nord', '44.10N 14.00E', '16 C', 2, 'NW'],
    ['Adria-Mitte', '', '17 C', 1, 'NE'],
    ['Adria-Sued', 'unlesbar', '18 C', 1, 'E']
  ], `${config.key}: areas without positions must remain in the report`)
}
assert.strictEqual(context.extractSeaTimeseriesAreaHeader('Adria-Mitte WT: 17 C'), null)
assert.strictEqual(context.extractSeaTimeseriesAreaHeader('Adria-Mitte', true), null)

for (const config of regionalConfigs) {
  const report = context.parseRegionalSeaForecastFromHtml(
    config.source,
    config
  )
  assert.strictEqual(report.reportTitle, config.reportTitle)
  assert.strictEqual(report.issuedAt, config.expectedIssuedAt)
  assert.strictEqual(report.forecastPeriod, config.expectedForecastPeriod)
  assert.strictEqual(
    report.forecastStartAt,
    config.expectedForecastStartAt
  )
  assert.ok(report.weatherSituation.length > 0)
  if (config.expectedWeatherSituation) {
    assert.strictEqual(
      report.weatherSituation,
      config.expectedWeatherSituation
    )
  }
  assert.strictEqual(report.areas.length, 1)
  if (config.expectedArea) {
    assert.deepStrictEqual(
      JSON.parse(JSON.stringify({
        areaName: report.areas[0].areaName,
        position: report.areas[0].position,
        waterTemp: report.areas[0].waterTemp
      })),
      config.expectedArea
    )
  }
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(report.areas[0].rows[0])),
    config.expectedFirstRow
  )

  const slotTimestamps = context.getStreckenwetterSlotTimestamps(report)
  const mapMatches = context.getSeaReportMapSlotMatches(
    report,
    regionalMapHorizons
  )
  for (const { horizon, slotIndex } of mapMatches) {
    assert.strictEqual(
      slotTimestamps[slotIndex],
      report.forecastStartAt + horizon * 60 * 60 * 1000,
      `${config.key} +${horizon}h must align with its forecast start`
    )
  }
  const firstSlotAt = slotTimestamps[0]
  assert.strictEqual(
    context.getCurrentStreckenwetterSlotIndex(report, firstSlotAt - 1),
    -1,
    `${config.key} should not mark a time before its first forecast slot`
  )
  assert.strictEqual(
    context.getCurrentStreckenwetterSlotIndex(report, firstSlotAt),
    0,
    `${config.key} should mark its first forecast slot at the exact UTC boundary`
  )

  const syntheticMapPayload = {
    forecastStartAt: report.forecastStartAt,
    slots: Array.from({ length: 13 }, (_, index) => {
      const forecastAt = new Date(
        report.forecastStartAt + index * 6 * 60 * 60 * 1000
      )
      const weekdays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
      const day = weekdays[forecastAt.getUTCDay()]
      const hour = String(forecastAt.getUTCHours()).padStart(2, '0')
      return { key: `${day}${hour}` }
    })
  }
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(
      context.getSeaReportMapSlotMatches(
        syntheticMapPayload,
        regionalMapHorizons
      )
    )),
    [
      { horizon: 0, slotIndex: 0 },
      { horizon: 24, slotIndex: 4 },
      { horizon: 48, slotIndex: 8 },
      { horizon: 72, slotIndex: 12 }
    ],
    `${config.key} maps horizons from its dynamic forecast start`
  )
}

assert.throws(
  () => context.parseRegionalSeaForecastFromHtml(
    northSeaFixture.replace('Vorhersagen von', 'Vorhersage ab'),
    regionalConfigs[0]
  ),
  /hat ein unbekanntes Format/
)
assert.throws(
  () => context.parseRegionalSeaForecastFromHtml(
    northSeaFixture.replace('Wetterlage und -entwicklung:', 'Wetter:'),
    regionalConfigs[0]
  ),
  /Wetterlage für Nordsee nicht gefunden/
)

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')
for (const [pageIndex, region, paths] of [
  [1, 'nordsee', ['nordsa_00.png', 'nordsa_24.png', 'nordsa_48.png', 'nordsa_72.png']],
  [2, 'ostsee', ['ostsa_00.png', 'ostsa_24.png', 'ostsa_48.png', 'ostsa_72.png']],
  [4, 'mittelmeer-west', ['wmitme_00.png', 'wmitme_24.png', 'wmitme_48.png', 'wmitme_72.png']],
  [5, 'mittelmeer-ost', ['omitme_00.png', 'omitme_24.png', 'omitme_48.png', 'omitme_72.png']]
]) {
  const pageStart = html.indexOf(
    `<section\n            class="page"\n            data-page="${pageIndex}"`
  )
  const nextPageStart = html.indexOf('\n          </section>', pageStart)
  assert.ok(pageStart >= 0, `Missing integrated ${region} page`)
  const page = html.slice(
    pageStart,
    nextPageStart
  )
  assert.deepStrictEqual(
    Array.from(page.matchAll(/data-path="([^"]+)"/g), ([, imagePath]) => imagePath),
    paths
  )
  assert.ok(
    page.includes(`id="regionalSeaReport-${region}"`),
    `Missing ${region} report panel`
  )
}

const interactionStart = source.indexOf(
  '  function isRegionalSeaReportInteraction ('
)
const interactionEnd = source.indexOf(
  '\n\n  function isSeaReportInteraction',
  interactionStart
)
assert.ok(interactionStart >= 0 && interactionEnd > interactionStart)
const interactionContext = vm.createContext({
  currentPageIndex: 1,
  getRegionalSeaReportConfigForPageIndex: pageIndex =>
    pageIndex === 1 ? regionalConfigs[0] : null
})
vm.runInContext(
  source.slice(interactionStart, interactionEnd),
  interactionContext
)
assert.strictEqual(
  interactionContext.isRegionalSeaReportInteraction({
    closest: selector =>
      selector ===
        '.sea-region-report__situation, .sea-area-filter, .sea-region-report__timeseries .ostsee-ts-wrap'
        ? {}
        : null
  }),
  true
)
assert.strictEqual(
  interactionContext.isRegionalSeaReportInteraction({
    closest: () => null
  }),
  false
)
interactionContext.currentPageIndex = 4
assert.strictEqual(
  interactionContext.isRegionalSeaReportInteraction({
    closest: () => ({})
  }),
  false
)

function extractPrefetchFunction (name) {
  const match = source.match(
    new RegExp(`  (?:async )?function ${name} \\([\\s\\S]*?\\n  \\}`)
  )
  assert.ok(match, `Missing ${name}`)
  return match[0]
}

const prefetchFunctions = [
  'getLastRegionalSeaMapPrefetchWindow',
  'setLastRegionalSeaMapPrefetchWindow',
  'preloadRegionalSeaMapsInBackground',
  'preloadRegionalSeaDataInBackground'
]
  .map(extractPrefetchFunction)
  .join('\n')

function createRegionalPrefetchHarness ({
  activeWindow = '2026-11-27-07',
  online = true,
  failingPaths = new Set()
} = {}) {
  const configs = regionalConfigs.map((config, index) => ({
    ...config,
    pageIndex: [1, 2, 4, 5][index],
    mapForecastHours: [0, 24, 48, 72]
  }))
  const imagesByPage = new Map(
    configs.map(config => [
      config.pageIndex,
      config.mapForecastHours.map(hour => ({
        dataset: {
          base: 'WX_SEE',
          path: `${config.key}-${hour}.png`
        }
      }))
    ])
  )
  const storage = new Map()
  const reportCalls = []
  const mapCalls = []
  const warnings = []
  const context = vm.createContext({
    URL,
    IMAGE_BASE_URLS: {
      WX_SEE: 'https://www.dwd.de/DWD/wetter/wv_spez/seewetter'
    },
    REGIONAL_SEA_MAP_PREFETCH_WINDOW_KEY:
      'dwdRegionalSeaMapPrefetchWindow',
    REGIONAL_SEA_REPORT_CONFIGS: configs,
    regionalSeaMapPrefetchRequest: null,
    lastRegionalSeaMapPrefetchWindow: null,
    navigator: { onLine: online },
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    },
    getActiveSeegangRefreshWindowId: () => activeWindow,
    getPageImages: pageIndex => imagesByPage.get(pageIndex) || [],
    ensureRegionalSeaReportContent: async (config, force) => {
      reportCalls.push({ key: config.key, force })
    },
    fetch: async (url, options) => {
      mapCalls.push({ url, options })
      if (failingPaths.has(url)) {
        throw new Error(`Network failure for ${url}`)
      }
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'image/png' },
        blob: async () => ({})
      }
    },
    console: {
      warn: (...args) =>
        warnings.push(args.map(value => value?.message || value))
    }
  })
  vm.runInContext(prefetchFunctions, context)
  return { context, mapCalls, reportCalls, storage, warnings }
}

async function testRegionalDataPrefetchPolicy () {
  const harness = createRegionalPrefetchHarness()
  await harness.context.preloadRegionalSeaDataInBackground(true)

  assert.deepStrictEqual(
    harness.reportCalls.map(({ key, force }) => [key, force]),
    regionalConfigs.map(({ key }) => [key, true]),
    JSON.stringify(harness.warnings)
  )
  assert.strictEqual(
    harness.mapCalls.length,
    16,
    JSON.stringify(harness.warnings)
  )
  assert.ok(
    harness.mapCalls.every(
      ({ url, options }) =>
        !url.includes('?') &&
        options.cache === 'no-cache' &&
        options.credentials === 'omit' &&
        options.mode === 'cors'
    )
  )
  assert.strictEqual(
    harness.storage.get('dwdRegionalSeaMapPrefetchWindow'),
    '2026-11-27-07'
  )

  await harness.context.preloadRegionalSeaMapsInBackground()
  assert.strictEqual(harness.mapCalls.length, 16)

  const outsideWindow = createRegionalPrefetchHarness({ activeWindow: null })
  await outsideWindow.context.preloadRegionalSeaDataInBackground()
  assert.strictEqual(outsideWindow.reportCalls.length, 4)
  assert.strictEqual(outsideWindow.mapCalls.length, 0)

  const offline = createRegionalPrefetchHarness({ online: false })
  await offline.context.preloadRegionalSeaDataInBackground(true)
  assert.strictEqual(offline.reportCalls.length, 0)
  assert.strictEqual(offline.mapCalls.length, 0)

  const failingPath =
    'https://www.dwd.de/DWD/wetter/wv_spez/seewetter/nordsee-0.png'
  const partialFailure = createRegionalPrefetchHarness({
    failingPaths: new Set([failingPath])
  })
  await partialFailure.context.preloadRegionalSeaMapsInBackground()
  assert.strictEqual(partialFailure.mapCalls.length, 16)
  assert.strictEqual(
    partialFailure.storage.has('dwdRegionalSeaMapPrefetchWindow'),
    false
  )
  assert.strictEqual(partialFailure.warnings.length, 1)
}

function testRegionalPrefetchTriggers () {
  const pullRefreshStart = source.indexOf('  function finishPullRefresh (')
  const pullRefreshEnd = source.indexOf(
    '\n\n  IMAGE_ELEMENTS.forEach',
    pullRefreshStart
  )
  assert.ok(pullRefreshStart >= 0 && pullRefreshEnd > pullRefreshStart)
  assert.ok(
    source
      .slice(pullRefreshStart, pullRefreshEnd)
      .includes('void preloadRegionalSeaDataInBackground(true)')
  )

  const onlineStart = source.indexOf("window.addEventListener('online'")
  const offlineStart = source.indexOf(
    "\n\n  window.addEventListener('offline'",
    onlineStart
  )
  assert.ok(onlineStart >= 0 && offlineStart > onlineStart)
  assert.ok(
    source
      .slice(onlineStart, offlineStart)
      .includes('void preloadRegionalSeaDataInBackground(true)')
  )
  assert.match(
    source,
    /goToPage\(getInitialCarouselPageIndex\(\)\)[\s\S]*?void preloadRegionalSeaDataInBackground\(true\)/
  )
  assert.strictEqual(
    (source.match(/void preloadRegionalSeaDataInBackground\(true\)/g) || [])
      .length,
    3
  )
}

Promise.resolve()
  .then(testRegionalDataPrefetchPolicy)
  .then(testRegionalPrefetchTriggers)
  .then(() =>
    console.log(
      'Regional sea report parsing, page contracts and background prefetch passed'
    )
  )
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
