const assert = require('assert')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const root = path.join(__dirname, '..')
const warnings = []
const context = vm.createContext({
  window: {},
  console: { warn: value => warnings.push(value), error: value => warnings.push(value) }
})
for (const file of ['sea-area-map.js', 'water-temperature-climate-data.js', 'water-temperature-climate.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', file), 'utf8'), context)
}
const data = context.window.WaterTemperatureClimateData
const climate = context.window.WaterTemperatureClimate
const provenance = JSON.parse(fs.readFileSync(
  path.join(root, 'data/water-temperature-climate-provenance.json'), 'utf8'
))
assert.strictEqual(Object.keys(data).length, 72)
assert.deepStrictEqual(Object.keys(data).sort(), Object.keys(provenance).sort())
for (const [key, reference] of Object.entries(data)) {
  assert.strictEqual(reference.values.length, 12, key)
  assert.ok(reference.values.every(Number.isFinite), key)
  assert.strictEqual(reference.name, provenance[key].name)
}

const january = Date.UTC(2020, 0, 31, 23)
const february = Date.UTC(2020, 1, 1)
const north = { areaName: 'Dt.Bucht-Nord', position: '55.50N 6.00E', waterTemp: '9 C' }
assert.strictEqual(climate.compare(north.areaName, north.position, north.waterTemp, january).mean, 6.947509)
for (const [areaName, position, expected] of [
  ['Kieler_Bucht', '54.62N 10.54E', 3.119314],
  ['Biskaya', '46.00N 5.00W', 12.470164],
  ['Golfe du Lion', '42.70N 4.50E', 13.636729],
  ['Adria-Nord', '44.10N 14.00E', 13.492677]
]) {
  assert.strictEqual(climate.compare(areaName, position, '10 C', january).mean, expected)
}
assert.notStrictEqual(
  climate.compare(north.areaName, north.position, north.waterTemp, january).mean,
  climate.compare(north.areaName, north.position, north.waterTemp, february).mean
)
const unavailable = 'Klimareferenz nicht verfügbar'
assert.strictEqual(climate.presentation(north, january).text, '↑ +2,1 °C')
assert.strictEqual(climate.presentation(north, january).note, 'Klimamittel für den gesamten Januar: 6,9 °C (1991–2020)')
assert.strictEqual(climate.presentation({ ...north, waterTemp: '5 C' }, january).text, '↓ −1,9 °C')
assert.strictEqual(climate.presentation({ ...north, areaName: 'Unbekannt' }, january).text, unavailable)
assert.strictEqual(climate.presentation({ ...north, position: '55.501N 6.00E' }, january).text, unavailable)
assert.strictEqual(climate.presentation({ ...north, waterTemp: 'fehlend' }, january).text, unavailable)
assert.strictEqual(climate.presentation(north, null).text, unavailable)
assert.strictEqual(climate.presentation({ areaName: 'IJsselmeer', position: '52.75N 5.40E', waterTemp: '6 C' }, january).text, unavailable)

data['1.00,2.00'] = { name: 'Test', values: Array(12).fill(10.04) }
const zero = { areaName: 'Test', position: '1.00N 2.00E', waterTemp: '10 C' }
assert.strictEqual(climate.presentation(zero, january).text, '0,0 °C')
data['1.00,2.00'].values[0] = 9.94
assert.strictEqual(climate.presentation(zero, january).text, '↑ +0,1 °C')
data['1.00,2.00'].values[0] = 10.06
assert.strictEqual(climate.presentation(zero, january).text, '↓ −0,1 °C')
data['1.00,2.00'].values[0] = null
assert.strictEqual(climate.presentation(zero, january).text, unavailable)
assert.ok(warnings.some(warning => warning.includes('Ungültige Klimareferenz')))

delete data['1.00,2.00'].values[0]
assert.strictEqual(climate.presentation(zero, january).text, unavailable, 'a missing month must not break rendering')
assert.strictEqual(climate.presentation(zero, february).text, unavailable, 'a missing month invalidates the entire reference')

for (const [key, expected] of [
  ['54.62,10.54', { '2010-02': 2 }],
  ['55.50,10.88', { '1996-03': 5, '2011-01': 1, '2011-03': 1 }],
  ['54.67,12.75', { '1993-02': 3, '2010-02': 9 }]
]) {
  assert.deepStrictEqual(provenance[key].missingDaysByMonth, expected)
}
console.log('Water temperature climate references and display checks passed')
