;(function () {
  'use strict'

  const areas = [
    { name: 'Südwestliche Nordsee', points: [['Humber', '53.50N 2.30E'], ['Themse', '52.00N 2.80E']] },
    { name: 'Deutsche Bucht', points: [['Dt.Bucht-Nord', '55.50N 6.00E'], ['Dt.Bucht-West', '54.43N 5.70E'], ['Ostfr.Kueste', '54.00N 7.25E'], ['Nordfr.Kueste', '54.75N 7.92E']] },
    { name: 'Fischer', points: [['Fischer', '57.00N 6.20E']] },
    { name: 'Skagerrak', points: [['Skagerrak', '58.30N 9.80E']] },
    { name: 'Kattegat', points: [['Kattegat', '57.00N 11.40E']] },
    { name: 'Belte und Sund', points: [['Belte/Sund', '55.50N 10.88E']] },
    { name: 'Westliche Ostsee', points: [['Kieler Bucht', '54.62N 10.54E'], ['Mecklenburger Bucht', '54.25N 11.42E'], ['Westl.Ostsee-Nordost', '55.10N 12.70E']] },
    { name: 'Südliche Ostsee', points: [['Suedl.Ostsee-West', '55.08N 14.00E'], ['Suedl.Ostsee-Sued', '54.75N 15.50E'], ['Suedl.Ostsee-Nordost', '55.67N 16.00E']] },
    { name: 'Südöstliche Ostsee', points: [['Suedoestl.Ostsee', '55.50N 19.00E']] }
  ]

  function positionFor (name) {
    const area = areas.find(item => item.name.toLocaleLowerCase('de-DE') === name.trim().toLocaleLowerCase('de-DE'))
    if (!area) return null
    const coordinates = []
    for (const [pointName, position] of area.points) {
      const parsed = window.SeaAreaMap.parsePosition(position)
      if (!parsed) {
        console.warn(`Ungültige Koordinate für ${pointName}: ${position}`)
        return null
      }
      coordinates.push(parsed)
    }
    const lat = coordinates.reduce((sum, point) => sum + point.lat, 0) / coordinates.length
    const lon = coordinates.reduce((sum, point) => sum + point.lon, 0) / coordinates.length
    return `${Math.abs(lat).toFixed(2)}${lat < 0 ? 'S' : 'N'} ${Math.abs(lon).toFixed(2)}${lon < 0 ? 'W' : 'E'}`
  }

  window.BodenSeewetterPositions = { areas, positionFor }
})()
