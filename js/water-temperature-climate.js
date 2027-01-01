;(function () {
  'use strict'

  const months = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ]
  const references = window.WaterTemperatureClimateData
  if (!references || typeof references !== 'object') {
    console.error('Klimareferenzen für Wassertemperaturen konnten nicht geladen werden.')
  }

  function decimal (value) {
    return value.toFixed(1).replace('.', ',')
  }

  function compare (areaName, positionText, waterTemp, issuedAt) {
    const position = window.SeaAreaMap.parsePosition(positionText)
    const temperature = /^([+-]?\d+)\s*°?\s*C$/i.exec(String(waterTemp || '').trim())
    if (!position || !temperature || !Number.isFinite(issuedAt)) return null

    const lat = Number(position.lat.toFixed(2))
    const lon = Number(position.lon.toFixed(2))
    if (lat !== position.lat || lon !== position.lon) return null
    const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
    const reference = references?.[key]
    if (reference === undefined) return null
    if (!reference || typeof reference.name !== 'string' || !Array.isArray(reference.values) ||
        reference.values.length !== 12 || !reference.values.every(Number.isFinite)) {
      console.warn(`Ungültige Klimareferenz für ${key}.`)
      return null
    }
    if (reference.name.toLocaleLowerCase('de-DE') !== String(areaName || '').trim().toLocaleLowerCase('de-DE')) {
      return null
    }

    const month = new Date(issuedAt).getUTCMonth()
    if (!Number.isInteger(month) || month < 0 || month > 11) return null
    const mean = reference.values[month]
    const delta = Number(temperature[1]) - mean
    const magnitude = Math.round((Math.abs(delta) + Number.EPSILON) * 10) / 10
    const direction = magnitude === 0 ? 'neutral' : delta > 0 ? 'warmer' : 'cooler'
    return { mean, month: months[month], magnitude, direction }
  }

  function markup (area, issuedAt) {
    const result = compare(area.areaName, area.position, area.waterTemp, issuedAt)
    if (!result) {
      return '<details class="water-climate water-climate--unavailable"><summary>Klimareferenz nicht verfügbar</summary><p>Für diese Position oder diesen Berichtsstand liegt keine verwendbare Klimareferenz vor.</p></details>'
    }

    const amount = decimal(result.magnitude)
    const text = result.direction === 'neutral'
      ? '0,0 °C'
      : `${result.direction === 'warmer' ? '↑ +' : '↓ −'}${amount} °C`
    const description = result.direction === 'neutral'
      ? '0,0 Grad Abweichung vom Klimamittel'
      : `${amount} Grad ${result.direction === 'warmer' ? 'wärmer' : 'kühler'} als das Klimamittel`
    return `<details class="water-climate water-climate--${result.direction}"><summary aria-label="${description}">${text}</summary><p>Klimamittel ${result.month}: ${decimal(result.mean)} °C · 1991–2020 · Copernicus</p></details>`
  }

  window.WaterTemperatureClimate = { compare, markup }
})()
