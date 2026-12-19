const assert = require('assert/strict')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const root = path.resolve(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'js', 'sea-area-map.js'), 'utf8')
const context = vm.createContext({ window: {} })
vm.runInContext(source, context)
const { parsePosition, preferredWidth } = context.window.SeaAreaMap

for (const [input, lat, lon] of [
  ['55.50N 6.00E', 55.5, 6],
  ['54°N 7°E', 54, 7],
  ['27.50N 14.20W', 27.5, -14.2],
  ['12S 20W', -12, -20]
]) {
  const parsed = parsePosition(input)
  assert.equal(parsed.lat, lat)
  assert.equal(parsed.lon, lon)
}
for (const invalid of ['', null, 'unlesbar', '91N 7E', '54N 181E', '54N 7E extra']) {
  assert.equal(parsePosition(invalid), null)
}
assert.equal(preferredWidth([{ position: 'unlesbar' }], 400), null)
const tallExtent = [{ position: '55N 5W' }, { position: '30N 10W' }]
const wideExtent = [{ position: '50N 20W' }, { position: '50N 20E' }]
assert.ok(preferredWidth(tallExtent, 400) < preferredWidth(wideExtent, 400))

vm.runInContext(fs.readFileSync(path.join(root, 'js', 'boden-seewetter-positionen.js'), 'utf8'), context)
const { areas, positionFor } = context.window.BodenSeewetterPositions
assert.equal(areas.length, 9)
assert.equal(positionFor(' Deutsche Bucht '), '54.67N 6.72E')
assert.equal(positionFor('Südwestliche Nordsee'), '52.75N 2.55E')
assert.equal(positionFor('Westliche Ostsee'), '54.66N 11.55E')
assert.equal(positionFor('Südliche Ostsee'), '55.17N 15.17E')
assert.equal(positionFor('Fischer'), '57.00N 6.20E')
assert.equal(positionFor('Unbekanntes Gebiet'), null)
const warnings = []
context.console = { warn: message => warnings.push(message) }
const bight = areas.find(area => area.name === 'Deutsche Bucht')
bight.points.push(['Ungültig', '91N 7E'])
assert.equal(positionFor('Deutsche Bucht'), null)
assert.match(warnings[0], /Ungültige Koordinate/)
bight.points.pop()

const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'ne-10m-coastline-us054.json'), 'utf8'))
assert.deepEqual(data.bounds, [-70, -10, 70, 83])
assert.ok(data.coast.length > 0)
assert.equal('points' in data, false, 'DWD positions must come from the loaded reports')
assert.ok(data.coast.every(line => line.length >= 2 && line.every(point =>
  point.length === 2 && point[0] >= -70 && point[0] <= 70 && point[1] >= -10 && point[1] <= 83
)))
console.log('US-054 coordinate parsing and offline coastline checks passed')
