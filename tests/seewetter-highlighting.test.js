const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

// Covers US-018/US-034 weatherlage highlighting and ensures Beaufort
// highlighting never applies to wave heights in meters.
function loadSeewetterHighlightingHelpers () {
  const source = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8')

  const escapeMatch = source.match(
    /function escapeHtml \([\s\S]*?function escapeRegExp \(value\) \{[\s\S]*?\n {2}\}/
  )
  const highlightMatch = source.match(
    /const WETTERLAGE_WEEKDAY_REGEX =[\s\S]*?function highlightBeaufortInWindLine \(lineText\) \{[\s\S]*?\n {2}\}/
  )
  const overlayMatch = source.match(
    /function buildWetterlageOverlayMarkup \(message\) \{[\s\S]*?\n {2}\}/
  )
  const normalizeMatch = source.match(
    /function normalizeWetterlageText \(text\) \{[\s\S]*?\n {2}\}/
  )
  const statusLabelMatch = source.match(
    /function getSeaReportStatusLabel \(payload, status\) \{[\s\S]*?\n {2}\}/
  )
  const regionalReportMatch = source.match(
    /function renderRegionalSeaReport \(config, payload, status\) \{[\s\S]*?\n {2}\}/
  )
  const atlanticReportMatch = source.match(
    /function renderNordatlantikReport \(payload, status\) \{[\s\S]*?\n {2}\}/
  )
  const bodenReportMatch = source.match(
    /function renderBodenSeewetterReport \(reportType, payload, status\) \{[\s\S]*?\n {2}\}/
  )
  const temperatureMatch = source.match(
    /function renderBodenSeaTemperatures \(text\) \{[\s\S]*?\n {2}\}/
  )
  const midtermForecastMatch = source.match(
    /function renderBodenMidtermForecast \(text\) \{[\s\S]*?\n {2}\}/
  )

  if (
    !escapeMatch ||
    !highlightMatch ||
    !overlayMatch ||
    !normalizeMatch ||
    !statusLabelMatch ||
    !regionalReportMatch ||
    !atlanticReportMatch ||
    !bodenReportMatch ||
    !temperatureMatch ||
    !midtermForecastMatch
  ) {
    throw new Error('Could not extract Seewetter highlighting helpers from app.js')
  }

  const context = vm.createContext({ String, RegExp })
  vm.runInContext(escapeMatch[0], context)
  vm.runInContext(highlightMatch[0], context)
  vm.runInContext(normalizeMatch[0], context)
  vm.runInContext(overlayMatch[0], context)
  vm.runInContext(statusLabelMatch[0], context)
  vm.runInContext(regionalReportMatch[0], context)
  vm.runInContext(atlanticReportMatch[0], context)
  vm.runInContext(temperatureMatch[0], context)
  vm.runInContext(midtermForecastMatch[0], context)
  vm.runInContext(bodenReportMatch[0], context)

  return {
    highlightSeewetterKeywords: context.highlightSeewetterKeywords,
    highlightSeewetterForecast: context.highlightSeewetterForecast,
    highlightBodenMidtermWind: context.highlightBodenMidtermWind,
    highlightBeaufortInWindLine: context.highlightBeaufortInWindLine,
    buildWetterlageOverlayMarkup: context.buildWetterlageOverlayMarkup,
    renderRegionalSeaReport: context.renderRegionalSeaReport,
    renderNordatlantikReport: context.renderNordatlantikReport,
    renderBodenSeewetterReport: context.renderBodenSeewetterReport,
    context
  }
}

const {
  highlightSeewetterKeywords,
  highlightSeewetterForecast,
  highlightBodenMidtermWind,
  highlightBeaufortInWindLine,
  buildWetterlageOverlayMarkup,
  renderRegionalSeaReport,
  renderNordatlantikReport,
  renderBodenSeewetterReport,
  context: regionalReportContext
} = loadSeewetterHighlightingHelpers()

// Weekdays and sea areas get highlighted anywhere in the text (US-018 AK "Struktur").
assert.strictEqual(
  highlightSeewetterKeywords('Am Montag Wind aus Deutsche Bucht'),
  'Am <span class="weatherlage-weekday">Montag</span> Wind aus <span class="weatherlage-sea-area">Deutsche Bucht</span>'
)

assert.strictEqual(
  highlightSeewetterKeywords(
    'Starkwindfeld, stürmische Böen und orkanartiger Sturm; Sturmflutwarnung'
  ),
  '<span class="weatherlage-wind-severity weatherlage-wind-severity--strong">Starkwindfeld</span>, <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">stürmische</span> Böen und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">orkanartiger</span> <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturm</span>; Sturmflutwarnung'
)

assert.strictEqual(
  highlightSeewetterKeywords(
    'Sturmtief, Sturmtiefs und Sturmzyklonen; Orkantief und Orkanzyklone. Sturmflutwarnung.'
  ),
  '<span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmtief</span>, <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmtiefs</span> und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmzyklonen</span>; <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Orkantief</span> und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Orkanzyklone</span>. Sturmflutwarnung.'
)
assert.strictEqual(
  highlightSeewetterKeywords(
    'Starker Wind, starke Winde und starken Winden; starker Regen, stärkere Strömung und Windstille.'
  ),
  '<span class="weatherlage-wind-severity weatherlage-wind-severity--strong">Starker Wind</span>, <span class="weatherlage-wind-severity weatherlage-wind-severity--strong">starke Winde</span> und <span class="weatherlage-wind-severity weatherlage-wind-severity--strong">starken Winden</span>; starker Regen, stärkere Strömung und Windstille.'
)
assert.strictEqual(
  highlightSeewetterKeywords('Gewitter, Gewitterböen und Gewitterneigung; Wetterlage.'),
  '<span class="weatherlage-thunderstorm">Gewitter</span>, <span class="weatherlage-thunderstorm">Gewitterböen</span> und <span class="weatherlage-thunderstorm">Gewitterneigung</span>; Wetterlage.'
)
assert.strictEqual(
  highlightSeewetterKeywords('Unwetter, Sturmflut, Gewitter 8 km und Sturmtief 8 m.'),
  'Unwetter, Sturmflut, <span class="weatherlage-thunderstorm">Gewitter</span> 8 km und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmtief</span> 8 m.'
)
assert.strictEqual(
  highlightSeewetterForecast('Wind: starker Wind. Sicht/Wetter: Gewitterböen.'),
  'Wind: <span class="weatherlage-wind-severity weatherlage-wind-severity--strong">starker Wind</span>. Sicht/Wetter: <span class="weatherlage-thunderstorm">Gewitterböen</span>.'
)
assert.strictEqual(
  highlightBodenMidtermWind('Wind 5. Wetter: Gewitterneigung und Sturmtief.'),
  'Wind 5. Wetter: <span class="weatherlage-thunderstorm">Gewitterneigung</span> und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmtief</span>.'
)
assert.ok(
  buildWetterlageOverlayMarkup('Wetterlage: Sturmtief und Gewitter.')
    .includes('<span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmtief</span> und <span class="weatherlage-thunderstorm">Gewitter</span>')
)

const regionalWeatherSituation =
  'Gültig bis Montag: Am Samstag und Sonntag muss mit stürmischen Winden oder Sturm gerechnet werden. Mittelwinde von 9 Bft und Orkanböen sind wahrscheinlich. Wellenhöhen von 4 m und bis zu 7 m werden erwartet.'
const highlightedRegionalWeatherSituation = highlightSeewetterKeywords(
  regionalWeatherSituation
)
assert.strictEqual(
  highlightedRegionalWeatherSituation,
  'Gültig bis <span class="weatherlage-weekday">Montag</span>: Am <span class="weatherlage-weekday">Samstag</span> und <span class="weatherlage-weekday">Sonntag</span> muss mit <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">stürmischen</span> Winden oder <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturm</span> gerechnet werden. Mittelwinde von <span class="weatherlage-bft weatherlage-bft--storm">9</span> Bft und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Orkanböen</span> sind wahrscheinlich. Wellenhöhen von 4 m und bis zu 7 m werden erwartet.'
)
assert.strictEqual(
  highlightSeewetterKeywords('6-7 Bft und 8-9 Beaufort'),
  '<span class="weatherlage-bft weatherlage-bft--strong">6</span>-<span class="weatherlage-bft weatherlage-bft--strong">7</span> Bft und <span class="weatherlage-bft weatherlage-bft--storm">8</span>-<span class="weatherlage-bft weatherlage-bft--storm">9</span> Beaufort'
)

const strong6 = '<span class="weatherlage-bft weatherlage-bft--strong">6</span>'
const strong7 = '<span class="weatherlage-bft weatherlage-bft--strong">7</span>'
const storm8 = '<span class="weatherlage-bft weatherlage-bft--storm">8</span>'
const storm9 = '<span class="weatherlage-bft weatherlage-bft--storm">9</span>'
const storm11 = '<span class="weatherlage-bft weatherlage-bft--storm">11</span>'
const storm12 = '<span class="weatherlage-bft weatherlage-bft--storm">12</span>'
assert.strictEqual(
  highlightSeewetterKeywords('Mittelwinde bis 9 Bft und orkanartigen Böen (Bft 11) erwartet.'),
  `Mittelwinde bis ${storm9} Bft und <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">orkanartigen</span> Böen (Bft ${storm11}) erwartet.`
)
for (const [input, expected] of [
  ['Westliche Winde 5 bis 6.', `Westliche Winde 5 bis ${strong6}.`],
  ['Winde 6 bis 8, Wassertemperatur 6 bis 8 °C; Seegang 6 bis 8 m.', `Winde ${strong6} bis ${storm8}, Wassertemperatur 6 bis 8 °C; Seegang 6 bis 8 m.`],
  ['Strichweise Böen 11.', `Strichweise Böen ${storm11}.`],
  ['Böen 11 Bft.', `Böen ${storm11} Bft.`],
  ['Böen von 11 oder 12 Bft.', `Böen von ${storm11} oder ${storm12} Bft.`],
  ['Winde 7 oder 8.', `Winde ${strong7} oder ${storm8}.`],
  ['Winde (7 bis 8 Bft, aus Südwest).', `Winde (${strong7} bis ${storm8} Bft, aus Südwest).`],
  ['Mistral mit 7 bis 8 Bft (etwa 30 bis 40 Knoten).', `Mistral mit ${strong7} bis ${storm8} Bft (etwa 30 bis 40 Knoten).`],
  ['West 7 (30 kn).', `West ${strong7} (30 kn).`],
  ['Winde 7 bis 12.', 'Winde <span class="weatherlage-bft weatherlage-bft--strong">7</span> bis <span class="weatherlage-bft weatherlage-bft--storm">12</span>.'],
  ['Wind von 8.', `Wind von ${storm8}.`],
  ['Winde 6 bis 8 Bft.', `Winde ${strong6} bis ${storm8} Bft.`],
  ['Wassertemperatur 6 bis 8 °C, Seegang 6 bis 8 m, Stand 06.12.2026 08 UTC.', 'Wassertemperatur 6 bis 8 °C, Seegang 6 bis 8 m, Stand 06.12.2026 08 UTC.'],
  ['Wind 6 bis 8 m/s.', 'Wind 6 bis 8 m/s.'],
  ['Wind 6 bis 8 °C.', 'Wind 6 bis 8 °C.'],
  ['Wind 6 bis 8 Grad.', 'Wind 6 bis 8 Grad.'],
  ['Wind 6,5 m/s.', 'Wind 6,5 m/s.'],
  ['Wind 6 bis 8 Uhr.', 'Wind 6 bis 8 Uhr.'],
  ['Wind 6 bis 13.', 'Wind 6 bis 13.'],
  ['West 7 (30 km).', 'West 7 (30 km).'],
  ['Seegang 7 (30 kn).', 'Seegang 7 (30 kn).'],
  ['Winde am 6. um 8 Uhr.', 'Winde am 6. um 8 Uhr.'],
  ['Seegang 6 bis 8 m und Wassertemperaturen 6 bis 8 Grad.', 'Seegang 6 bis 8 m und Wassertemperaturen 6 bis 8 Grad.']
]) {
  assert.strictEqual(highlightSeewetterKeywords(input), expected, input)
}

for (const [input, expected] of [
  [
    'Wind: West um 4, später zunehmend 5 bis 6. Sicht/Wetter: Regen. Seegang: 6 bis 8 Meter.',
    `Wind: West um 4, später zunehmend 5 bis ${strong6}. Sicht/Wetter: Regen. Seegang: 6 bis 8 Meter.`
  ],
  [
    'Wind: West bis Südwest 5 bis 6, Nordteil strichweise 7, nordwestdrehend. Sicht/Wetter: 8 km.',
    `Wind: West bis Südwest 5 bis ${strong6}, Nordteil strichweise <span class="weatherlage-bft weatherlage-bft--strong">7</span>, nordwestdrehend. Sicht/Wetter: 8 km.`
  ],
  [
    'Wind: West 6 bis 8, Wassertemperatur 6 bis 8 °C; Seegang 6 bis 8 m.',
    `Wind: West ${strong6} bis ${storm8}, Wassertemperatur 6 bis 8 °C; Seegang 6 bis 8 m.`
  ],
  [
    'Wind: West 7 oder 8 Bft.',
    `Wind: West ${strong7} oder ${storm8} Bft.`
  ],
  [
    'Wind: West 6 bis 8 m/s, um 6 Uhr, später 7. Seegang: 6 bis 8 m.',
    'Wind: West 6 bis 8 m/s, um 6 Uhr, später <span class="weatherlage-bft weatherlage-bft--strong">7</span>. Seegang: 6 bis 8 m.'
  ],
  [
    'Wind: West 6,5 m/s, Stand 06.12.2026 08:00 UTC. Wassertemperatur 6 bis 8 °C.',
    'Wind: West 6,5 m/s, Stand 06.12.2026 08:00 UTC. Wassertemperatur 6 bis 8 °C.'
  ]
]) {
  assert.strictEqual(highlightSeewetterForecast(input), expected, input)
}

for (const [input, expected] of [
  [
    'Südteil zeitweise wechselnde Richtungen 5 bis 7, sonst Nordwest bis Nord um 6, später strichweise 8.',
    `Südteil zeitweise wechselnde Richtungen 5 bis ${strong7}, sonst Nordwest bis Nord um ${strong6}, später strichweise ${storm8}.`
  ],
  [
    'Südliche Winde um 5, Nordteil zunehmend 7 bis 8 und strichweise Böen 11.',
    `Südliche Winde um 5, Nordteil zunehmend ${strong7} bis ${storm8} und strichweise Böen ${storm11}.`
  ],
  [
    'Nordwestliche Winde 7 oder 8, strichweise Böen 11 oder 12.',
    `Nordwestliche Winde ${strong7} oder ${storm8}, strichweise Böen ${storm11} oder ${storm12}.`
  ],
  ['Nordwest bis Nord um 7, abnehmend 4 bis 5.', `Nordwest bis Nord um ${strong7}, abnehmend 4 bis 5.`],
  ['Nordwestliche Winde um 4, rückdrehend auf Süd bis Südost, später strichweise 6.', `Nordwestliche Winde um 4, rückdrehend auf Süd bis Südost, später strichweise ${strong6}.`],
  ['Süd bis Südost um 5, Nordostteil zunehmend 7 bis 8, Südwestteil west- bis nordwestdrehend um 6.', `Süd bis Südost um 5, Nordostteil zunehmend ${strong7} bis ${storm8}, Südwestteil west- bis nordwestdrehend um ${strong6}.`],
  ['Ostteil wechselnde Richtungen 6 bis 8.', `Ostteil wechselnde Richtungen ${strong6} bis ${storm8}.`],
  ['Nördliche Winde um 4, Ostteil anfangs 5 bis 6.', `Nördliche Winde um 4, Ostteil anfangs 5 bis ${strong6}.`],
  ['Nördliche Winde 4 bis 5, zeitweise 6. Westteil später Südost drehend.', `Nördliche Winde 4 bis 5, zeitweise ${strong6}. Westteil später Südost drehend.`],
  ['Winde am 6. um 8 Uhr.', 'Winde am 6. um 8 Uhr.'],
  ['Nord um 6 Uhr, Wassertemperatur zunehmend 7 bis 8 Grad; Seegang zunehmend 6 bis 8 Meter.', 'Nord um 6 Uhr, Wassertemperatur zunehmend 7 bis 8 Grad; Seegang zunehmend 6 bis 8 Meter.'],
  ['Nord um 6, Wassertemperaturen zunehmend 7 bis 8 Grad, Seegang zunehmend 6 bis 8 Meter.', `Nord um ${strong6}, Wassertemperaturen zunehmend 7 bis 8 Grad, Seegang zunehmend 6 bis 8 Meter.`],
  ['Nord um 6, Wellenhöhe zunehmend 7 bis 8 Meter.', `Nord um ${strong6}, Wellenhöhe zunehmend 7 bis 8 Meter.`],
  ['Nord um 6 bis 8 m/s, später strichweise 6,5 m/s.', 'Nord um 6 bis 8 m/s, später strichweise 6,5 m/s.'],
  ['Nord um 6.12.2026 08:00 UTC.', 'Nord um 6.12.2026 08:00 UTC.'],
  ['Wassertemperatur zunehmend 6 bis 8 Bft.', 'Wassertemperatur zunehmend 6 bis 8 Bft.']
]) {
  assert.strictEqual(highlightBodenMidtermWind(input), expected, input)
}

const regionalReportElement = {
  innerHTML: '',
  querySelector: () => null,
  closest: () => null
}
regionalReportContext.document = {
  getElementById: id =>
    id === 'regionalSeaReport-mittelmeer-ost'
      ? regionalReportElement
      : null
}
regionalReportContext.window = {
  matchMedia: () => ({ matches: false })
}
regionalReportContext.regionalSeaReportPayloads = new Map()
regionalReportContext.seaMapPlaybackStates = new WeakMap()
regionalReportContext.getCompactSeaReportStatusLabel = () => 'DWD-Ausgabestand'
regionalReportContext.captureSeaAreaView = () => ({ open: false, scrollTop: 0, scrollLeft: 0 })
regionalReportContext.NORDATLANTIK_AREA_GROUPS = []
regionalReportContext.setupSeaAreaFilter = () => {}
regionalReportContext.activeSeaWeatherLegend = null
regionalReportContext.setupSeaWeatherLegend = () => {}
regionalReportContext.setupSeaRegionWeatherText = () => {}
regionalReportContext.setupSeaTimeseriesScrollHint = () => {}
regionalReportContext.updatePageSwitcherLocation = () => {}
regionalReportContext.buildSeaTimeseriesOverlayMarkup = () => '<table></table>'
regionalReportContext.getCurrentStreckenwetterSlotIndex = () => -1
regionalReportContext.getSeaReportMapSlotMatches = () => []
renderRegionalSeaReport(
  {
    key: 'mittelmeer-ost',
    label: 'Östliches Mittelmeer',
    mapForecastHours: [0, 24, 48, 72]
  },
  {
    reportTitle: 'Seewettervorhersagen Mittelmeer Ostteil',
    issuedAt: '29.11.2026, 09.00 UTC',
    updatedAt: 0,
    forecastPeriod: 'So, 29.11.2026 00',
    weatherSituation: regionalWeatherSituation
  },
  'cached'
)
assert.ok(
  regionalReportElement.innerHTML.includes(
    `<p id="seaRegionWeatherText-mittelmeer-ost" class="sea-region-report__situation-text">${highlightedRegionalWeatherSituation}</p>`
  ),
  'The regional report renderer must use the weatherlage highlighting'
)

const atlanticReportElement = {
  innerHTML: '',
  querySelector: () => null,
  closest: () => null
}
regionalReportContext.nordatlantikReportElement = atlanticReportElement
regionalReportContext.getNordatlantikMapSlotMatches = () => []
renderNordatlantikReport(
  {
    reportTitle: 'Streckenwetter',
    weatherSituation: 'Am Donnerstag zieht ein Sturmtief zur Deutsche Bucht; Sturm mit 8 Bft. Seegang 8 m. <img src=x>',
    forecastPeriod: 'Do, 03.12.2026 00'
  },
  'current'
)
assert.ok(
  atlanticReportElement.innerHTML.includes(
    '<p>Am <span class="weatherlage-weekday">Donnerstag</span> zieht ein <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturmtief</span> zur <span class="weatherlage-sea-area">Deutsche Bucht</span>; <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturm</span> mit <span class="weatherlage-bft weatherlage-bft--storm">8</span> Bft. Seegang 8 m. &lt;img src=x&gt;</p>'
  ),
  'The Nordatlantik weather situation should use shared highlights and escape source text'
)

const bodenCurrentReportElement = { innerHTML: '' }
const bodenMidtermReportElement = { innerHTML: '' }
regionalReportContext.BODEN_SEEWETTER_REPORT_CONFIGS = {
  current: { elementId: 'bodenSeewetterCurrent' },
  midterm: { elementId: 'bodenSeewetterMidterm' }
}
regionalReportContext.bodenSeewetterReportPayloads = new Map()
regionalReportContext.getBodenReportStatusLabel = () => 'DWD-Ausgabestand'
regionalReportContext.captureSeaAreaView = () => ({})
regionalReportContext.setupSeaAreaFilter = () => {}
regionalReportContext.document = {
  getElementById: id => ({
    bodenSeewetterCurrent: bodenCurrentReportElement,
    bodenSeewetterMidterm: bodenMidtermReportElement
  }[id] || null)
}
renderBodenSeewetterReport(
  'current',
  {
    issuedAt: '29.11.2026, 09.00 UTC',
    updatedAt: 0,
    weatherSituation: 'Am Montag Sturm in Deutsche Bucht mit 8 Bft.',
    forecastTitle: 'Vorhersage für Montag bis Dienstag',
    areas: [{
      areaName: 'Deutsche Bucht',
      forecasts: [{
        day: 'Montag',
        text: 'Stürmische Winde bei 8 Bft; <img src=x>'
      }]
    }]
  },
  'cached'
)
assert.ok(
  bodenCurrentReportElement.innerHTML.includes(
    'Am <span class="weatherlage-weekday">Montag</span> <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturm</span> in <span class="weatherlage-sea-area">Deutsche Bucht</span> mit <span class="weatherlage-bft weatherlage-bft--storm">8</span> Bft.'
  ),
  'The Bodendruck report renderer must highlight weather-situation text'
)
assert.ok(
  bodenCurrentReportElement.innerHTML.includes(
    '<h4><span class="weatherlage-sea-area">Deutsche Bucht</span></h4>'
  ),
  'The Bodendruck report renderer must highlight sea-area names'
)
assert.ok(
  bodenCurrentReportElement.innerHTML.includes(
    '<strong><span class="weatherlage-weekday">Montag</span>:</strong> <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Stürmische</span> Winde bei <span class="weatherlage-bft weatherlage-bft--storm">8</span> Bft; &lt;img src=x&gt;'
  ),
  'Forecast text must use the shared highlights and remain HTML-escaped'
)

renderBodenSeewetterReport(
  'midterm',
  {
    issuedAt: '29.11.2026, 09.00 UTC',
    updatedAt: 0,
    sections: [{
      heading: 'Vorhersagen für Nordsee:',
      text: 'Mittwoch: Sturm mit 8 Bft.'
    }]
  },
  'cached'
)
assert.ok(
  bodenMidtermReportElement.innerHTML.includes(
    '<h3>Vorhersagen für <span class="weatherlage-sea-area">Nordsee</span>:</h3>'
  ) &&
    bodenMidtermReportElement.innerHTML.includes(
      '<p><span class="weatherlage-weekday">Mittwoch</span>: <span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Sturm</span> mit <span class="weatherlage-bft weatherlage-bft--storm">8</span> Bft.</p>'
    ),
  'The midterm report renderer must use the shared highlights'
)

renderBodenSeewetterReport(
  'current',
  {
    weatherSituation: 'Wassertemperatur 6 bis 8 °C.',
    forecastTitle: 'Vorhersage',
    areas: [{
      areaName: 'Deutsche Bucht',
      forecasts: [{ day: '', text: 'Wind: West um 4, später zunehmend 5 bis 6. Sicht/Wetter: Regen. Seegang: 6 bis 8 Meter.' }]
    }]
  },
  'cached'
)
assert.ok(bodenCurrentReportElement.innerHTML.includes(`Wind: West um 4, später zunehmend 5 bis ${strong6}. Sicht/Wetter: Regen. Seegang: 6 bis 8 Meter.`))
assert.ok(bodenCurrentReportElement.innerHTML.includes('Wassertemperatur 6 bis 8 °C.'))

renderBodenSeewetterReport(
  'midterm',
  {
    sections: [{
      heading: 'Vorhersagen',
      text: 'Winde 6 bis 8, Wassertemperatur 6 bis 8 °C und Seegang 6 bis 8 m.'
    }]
  },
  'cached'
)
assert.ok(
  bodenMidtermReportElement.innerHTML.includes(
    `Winde ${strong6} bis ${storm8}, Wassertemperatur 6 bis 8 °C und Seegang 6 bis 8 m.`
  )
)

renderBodenSeewetterReport(
  'midterm',
  {
    sections: [
      {
        heading: 'Meeresoberflächentemperaturen:',
        text: 'Norden 8 bis 10 Grad Mitte 8 bis 11 Grad Süden 8 bis 11 Grad'
      },
      {
        heading: 'Meeresoberflächentemperaturen:',
        text: 'Osten 5 bis 8 Grad Süden 5 bis 9 Grad Westen 5 bis 9 Grad'
      },
      {
        heading: 'Meeresoberflächentemperaturen:',
        text: 'Unklar: Winde 8 Bft; <img src=x>'
      }
    ]
  },
  'cached'
)
const temperatureMarkup = bodenMidtermReportElement.innerHTML
assert.ok(temperatureMarkup.includes('<strong>Norden</strong> <span aria-hidden="true">8–10°</span>'))
assert.ok(temperatureMarkup.includes('<strong>Mitte</strong> <span aria-hidden="true">8–11°</span>'))
assert.ok(temperatureMarkup.includes('<strong>Süden</strong> <span aria-hidden="true">8–11°</span>'))
assert.ok(temperatureMarkup.includes('<strong>Osten</strong> <span aria-hidden="true">5–8°</span>'))
assert.ok(temperatureMarkup.includes('<strong>Süden</strong> <span aria-hidden="true">5–9°</span>'))
assert.ok(temperatureMarkup.includes('<strong>Westen</strong> <span aria-hidden="true">5–9°</span>'))
assert.ok(temperatureMarkup.includes('5 bis 8 Grad</span>'))
assert.ok(temperatureMarkup.includes('</span> · <span class="boden-seewetter__temperature-item">'))
assert.ok(temperatureMarkup.includes('Unklar: Winde 8 Bft; &lt;img src=x&gt;'))
assert.ok(!temperatureMarkup.includes('weatherlage-bft'))

renderBodenSeewetterReport(
  'midterm',
  {
    sections: [
      {
        heading: 'Vorhersagen für die Nordsee:',
        text: 'Donnerstag: Winde 5 bis 6. Freitag: West um 7. Samstag: Süd 4. Sonntag: Nord 5.'
      },
      {
        heading: 'Vorhersagen für die Ostsee:',
        text: 'Ab Montag: wechselnd, am Dienstag: weiterhin schwach.'
      },
      {
        heading: 'Wetterlage:',
        text: 'Montag: Ein Tief zieht auf. Dienstag: Es schwächt sich ab.'
      }
    ]
  },
  'cached'
)
const midtermMarkup = bodenMidtermReportElement.innerHTML
assert.ok(midtermMarkup.includes(
  `<p><span class="weatherlage-weekday">Donnerstag</span>: Winde 5 bis ${strong6}.</p>` +
  `<p><span class="weatherlage-weekday">Freitag</span>: West um ${strong7}.</p>` +
  '<p><span class="weatherlage-weekday">Samstag</span>: Süd 4.</p>' +
  '<p><span class="weatherlage-weekday">Sonntag</span>: Nord 5.</p>'
))
assert.ok(midtermMarkup.includes(
  '<p>Ab <span class="weatherlage-weekday">Montag</span>: wechselnd, am <span class="weatherlage-weekday">Dienstag</span>: weiterhin schwach.</p>'
))
assert.ok(midtermMarkup.includes(
  '<p><span class="weatherlage-weekday">Montag</span>: Ein Tief zieht auf. <span class="weatherlage-weekday">Dienstag</span>: Es schwächt sich ab.</p>'
))

renderBodenSeewetterReport(
  'midterm',
  {
    sections: [
      { heading: 'Vorhersagen für die Nordsee:', text: '' },
      { heading: 'Freitag:', text: 'Nordwest bis Nord um 7, später strichweise 8.' },
      { heading: 'Meeresoberflächentemperaturen:', text: 'Mitte 8 bis 11 Grad' },
      { heading: 'Samstag:', text: 'Nord um 6.' }
    ]
  },
  'cached'
)
assert.ok(bodenMidtermReportElement.innerHTML.includes(
  `<p>Nordwest bis Nord um ${strong7}, später strichweise ${storm8}.</p>`
))
assert.ok(bodenMidtermReportElement.innerHTML.includes('<p>Nord um 6.</p>'))

renderBodenSeewetterReport(
  'midterm',
  {
    sections: [
      { heading: 'Vorhersagen für die Nordsee:', text: '' },
      { heading: 'Montag:', text: 'Südliche Winde um 5, Nordteil zunehmend 7 bis 8 und strichweise Böen 11.' }
    ]
  },
  'cached'
)
assert.ok(bodenMidtermReportElement.innerHTML.includes(
  `<p>Südliche Winde um 5, Nordteil zunehmend ${strong7} bis ${storm8} und strichweise Böen ${storm11}.</p>`
))

// 6-7 is Starkwind, 8+ is Sturmwarnung (US-018 AK).
assert.strictEqual(
  highlightBeaufortInWindLine('Wind: SW 6-7, spaeter 8'),
  'Wind: SW <span class="weatherlage-bft weatherlage-bft--strong">6</span>-<span class="weatherlage-bft weatherlage-bft--strong">7</span>, spaeter <span class="weatherlage-bft weatherlage-bft--storm">8</span>'
)
assert.strictEqual(
  highlightBeaufortInWindLine('Wind: W 4'),
  'Wind: W 4'
)
assert.strictEqual(
  highlightBeaufortInWindLine('Wind: N 8, 11, 12'),
  'Wind: N <span class="weatherlage-bft weatherlage-bft--storm">8</span>, <span class="weatherlage-bft weatherlage-bft--storm">11</span>, <span class="weatherlage-bft weatherlage-bft--storm">12</span>'
)

// End-to-end: Beaufort highlighting applies to wind lines and explicit Bft
// mentions in prose, never to wave heights in meters.
const sampleReport = [
  'Aktuelle Wetterlage',
  'Ein Starkwindfeld bestimmt das Wetter am Montag ueber der Deutsche Bucht.',
  'Stürmische Böen und Orkanstärke sind möglich.',
  '',
  'Vorhersage',
  'Wind: SW 6-7, spaeter 8',
  'Seegang: Wellenhoehe 6 bis 8 Meter',
  'Stand: 12.08.2026 06 UTC'
].join('\n')

const overlayMarkup = buildWetterlageOverlayMarkup(sampleReport)

assert.ok(
  overlayMarkup.startsWith('<span class="weatherlage-stand">Stand: 12.08.2026 06 UTC</span>'),
  'Expected the "Stand:" timestamp to be extracted to the top of the overlay'
)
assert.ok(
  overlayMarkup.includes(
    '<span class="weatherlage-wind-line">Wind: SW <span class="weatherlage-bft weatherlage-bft--strong">6</span>-<span class="weatherlage-bft weatherlage-bft--strong">7</span>, spaeter <span class="weatherlage-bft weatherlage-bft--storm">8</span></span>'
  ),
  'Expected the wind line to be Beaufort-highlighted'
)
assert.ok(
  overlayMarkup.includes('Seegang: Wellenhoehe 6 bis 8 Meter'),
  'Expected the wave-height line to remain unhighlighted plain text'
)
assert.ok(
  !overlayMarkup.includes('Wellenhoehe <span class="weatherlage-bft'),
  'Wave heights in meters must never receive Beaufort highlighting'
)
assert.ok(
  overlayMarkup.includes('<span class="weatherlage-section-title">Aktuelle Wetterlage</span>'),
  'Expected the "Aktuelle Wetterlage" heading to be highlighted as a section title'
)
assert.ok(
  overlayMarkup.includes('<span class="weatherlage-section-title">Vorhersage</span>'),
  'Expected the "Vorhersage" heading to be highlighted as a section title'
)
assert.ok(
  overlayMarkup.includes(
    '<span class="weatherlage-wind-severity weatherlage-wind-severity--strong">Starkwindfeld</span>'
  ),
  'Expected narrative Starkwind terms to receive the amber severity highlight'
)
assert.ok(
  overlayMarkup.includes(
    '<span class="weatherlage-wind-severity weatherlage-wind-severity--storm">Orkanstärke</span>'
  ),
  'Expected storm and hurricane-force words to share the red severity highlight'
)

console.log('Seewetter highlighting regression checks passed')
