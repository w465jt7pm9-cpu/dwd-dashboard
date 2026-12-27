const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

// Covers US-020 AK3 (Wind/Beaufort-Zelle) and AK5 (Wettersymbole inkl. Warnbadges).
function loadWindWeatherHelpers () {
  const source = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8')

  const match = source.match(
    /function escapeHtml \([\s\S]*?function renderWeatherValueMarkup \(weatherCode\) \{[\s\S]*?\n {2}\}/
  )

  if (!match) {
    throw new Error('Could not extract wind/weather rendering helpers from app.js')
  }

  const context = vm.createContext({ String, Number, Math })
  vm.runInContext(match[0], context)

  return {
    getWindDirectionSymbol: context.getWindDirectionSymbol,
    renderWindValueMarkup: context.renderWindValueMarkup,
    renderBftValueMarkup: context.renderBftValueMarkup,
    renderGustBftValueMarkup: context.renderGustBftValueMarkup,
    renderWeatherValueMarkup: context.renderWeatherValueMarkup
  }
}

const {
  getWindDirectionSymbol,
  renderWindValueMarkup,
  renderBftValueMarkup,
  renderGustBftValueMarkup,
  renderWeatherValueMarkup
} = loadWindWeatherHelpers()

// Wind direction symbols (backlog US-020: meteorologische Herkunftsrichtung).
const directionCases = [
  ['W', '→'],
  ['NW', '↘'],
  ['N', '↓'],
  ['SW', '↗'],
  ['O', '←'],
  ['S', '↑'],
  ['NE', '↙'],
  ['SE', '↖'],
  ['', '•'],
  ['XX', '•']
]

for (const [input, expected] of directionCases) {
  const actual = getWindDirectionSymbol(input)
  assert.strictEqual(
    actual,
    expected,
    `Expected wind direction "${input}" to render as "${expected}", got "${actual}"`
  )
}

// Beaufort cells: backlog example "↘6, →5, ↓4" plus AK strong-wind (6-7) / storm (8+) thresholds.
assert.strictEqual(renderBftValueMarkup('5'), '<span class="ostsee-ts-value">5</span>')
assert.strictEqual(
  renderBftValueMarkup('6'),
  '<span class="ostsee-ts-value weatherlage-bft weatherlage-bft--strong">6</span>'
)
assert.strictEqual(
  renderBftValueMarkup('7'),
  '<span class="ostsee-ts-value weatherlage-bft weatherlage-bft--strong">7</span>'
)
assert.strictEqual(
  renderBftValueMarkup('8'),
  '<span class="ostsee-ts-value weatherlage-bft weatherlage-bft--storm">8</span>'
)
assert.strictEqual(renderBftValueMarkup(''), '')

assert.equal(
  renderWindValueMarkup(' var ', '3'),
  '<span class="ostsee-ts-wind" role="img" aria-label="Windrichtung wechselnd, 3 Beaufort"><span class="ostsee-ts-dir">VAR</span> <span class="ostsee-ts-value">3</span></span>'
)
assert.match(renderWindValueMarkup('VAR', '8'), /aria-label="Windrichtung wechselnd, 8 Beaufort".*weatherlage-bft--storm">8/)
assert.match(renderWindValueMarkup('VAR', ''), /aria-label="Windrichtung wechselnd".*>VAR<\/span> <\/span>$/)
for (const [direction, symbol] of [['W', '→'], ['', '•'], ['XX', '•'], ['VAR-W', '•→']]) {
  assert.equal(
    renderWindValueMarkup(direction, '3'),
    `<span class="ostsee-ts-dir">${symbol}</span><span class="ostsee-ts-value">3</span>`
  )
}

// Gust cells get a "B" prefix and use the same thresholds.
assert.strictEqual(renderGustBftValueMarkup('5'), '<span class="ostsee-ts-value">B5</span>')
assert.strictEqual(
  renderGustBftValueMarkup('9'),
  '<span class="ostsee-ts-value weatherlage-bft weatherlage-bft--storm">B9</span>'
)

// Each ordinary sign has a distinct shape and a name, but no warning badge.
const ordinaryWeather = [
  [' RAIN ', 'Regen', /<circle[^>]*\/><\/svg>/],
  ['SH', 'Regenschauer', /<circle[^>]*cy="4"[^>]*\/><path[^>]*z"\/>/],
  ['DZ', 'Nieselregen', /<path[^>]*c0 3\.6/],
  ['SN', 'Schnee', /<path[^>]*stroke="currentColor"/],
  ['RASN', 'Schneeregen', /<circle[^>]*cx="5"[^>]*\/><path[^>]*M17/],
  ['', 'Keine Wetterangabe', /<path[^>]*h16/]
]
for (const [code, name, shape] of ordinaryWeather) {
  const markup = renderWeatherValueMarkup(code)
  assert.match(markup, new RegExp(`class="ostsee-ts-weather" role="img" title="${name}" aria-label="${name}"`))
  assert.match(markup, /<svg[^>]*aria-hidden="true" focusable="false"[^>]*fill="currentColor"/)
  assert.match(markup, shape)
}
assert.equal(renderWeatherValueMarkup(null), '<span class="ostsee-ts-weather-missing">Kein Datensatz</span>')
for (const code of ['TRACER', 'RA', 'SNOW', 'RAIN/SH', 'NOTHUNDER', 'FOG+TS', 'DRIZZLE']) {
  assert.equal(renderWeatherValueMarkup(code), `<span class="ostsee-ts-weather">${code}</span>`)
}
assert.equal(renderWeatherValueMarkup('R<A'), '<span class="ostsee-ts-weather">R&lt;A</span>')

// Thunderstorms and visibility warnings retain their distinct presentation and labels.
const thunderMarkup = renderWeatherValueMarkup('TS')
assert.match(thunderMarkup, /role="img" title="Gewitterwarnung" aria-label="Gewitterwarnung"/)
assert.match(thunderMarkup, /<svg class="ostsee-ts-thunder-icon" aria-hidden="true" focusable="false"/)
assert.match(thunderMarkup, /stroke="currentColor"/)
assert.doesNotMatch(thunderMarkup, /⛈/)
const fogMarkup = renderWeatherValueMarkup('FOG')
assert.match(fogMarkup, /ostsee-ts-weather--visibility" role="img" title="Nebel" aria-label="Nebel"/)
assert.match(fogMarkup, /M4 4h16M4 9h16M4 14h16[^>]*\/><\/svg>⚠/)
assert.match(renderWeatherValueMarkup('MIST'), /ostsee-ts-weather--visibility[^>]*aria-label="Dunst \/ Leichter Nebel">⚌⚠/)
assert.equal(renderWeatherValueMarkup('BR'), renderWeatherValueMarkup('MIST'))

console.log('Wind/weather rendering regression checks passed')
