const assert = require('assert/strict')
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const root = path.resolve(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'js', 'sea-area-map.js'), 'utf8')
const context = vm.createContext({ window: {} })
vm.runInContext(source, context)
const { parsePosition } = context.window.SeaAreaMap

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

const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'ne-10m-coastline-us054.json'), 'utf8'))
assert.deepEqual(data.bounds, [-30, 25, 42, 72])
assert.ok(data.coast.length > 0)
assert.equal('points' in data, false, 'DWD positions must come from the loaded reports')
assert.ok(data.coast.every(line => line.length >= 2 && line.every(point =>
  point.length === 2 && point[0] >= -30 && point[0] <= 42 && point[1] >= 25 && point[1] <= 72
)))
console.log('US-054 coordinate parsing and offline coastline checks passed')
