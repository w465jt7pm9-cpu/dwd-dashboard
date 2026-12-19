;(function () {
  'use strict'

  const mapStatus = document.getElementById('map-status')
  if (!window.BodenSeewetterPositions) {
    console.error('Prototypauswahl konnte nicht geladen werden: Zuordnungen fehlen.')
    mapStatus.textContent = 'Die Gebietszuordnungen konnten nicht geladen werden. Karte und Liste sind nicht verfügbar.'
    return
  }

  const areas = window.BodenSeewetterPositions.areas
  const selected = new Set(areas.map(area => area.name))
  const mapAvailable = Boolean(window.SeaAreaMap?.parsePosition && window.SeaAreaMap?.create)
  const points = areas.map(area => ({
    areaName: area.name,
    position: mapAvailable ? window.BodenSeewetterPositions.positionFor(area.name) : null
  }))
  const list = document.getElementById('areas')
  const selectionStatus = document.getElementById('selection-status')
  let controller

  areas.forEach((area, index) => {
    const section = document.createElement('section')
    section.className = 'area'
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = true
    input.dataset.area = area.name
    input.addEventListener('change', () => toggle(area.name))
    label.append(input, document.createTextNode(area.name))
    const coordinates = document.createElement('p')
    coordinates.textContent = points[index].position
      ? `Kartenpunkt (gerundet): ${points[index].position}` +
        (area.points.length > 1 ? ` · Mittel aus ${area.points.length} Punkten` : '')
      : 'Kartenpunkt nicht verfügbar.'
    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = `Ausgangspunkte (${area.points.length})`
    const pointList = document.createElement('ul')
    area.points.forEach(([name, position]) => {
      const item = document.createElement('li')
      item.textContent = `${name}: ${position}`
      pointList.append(item)
    })
    details.append(summary, pointList)
    section.append(label, coordinates, details)
    list.append(section)
  })

  function render () {
    list.querySelectorAll('input').forEach(input => {
      input.checked = selected.has(input.dataset.area)
      input.disabled = input.checked && selected.size === 1
    })
    if (controller) controller.render()
  }

  function toggle (name) {
    if (selected.has(name) && selected.size === 1) {
      selectionStatus.textContent = 'Mindestens ein Berichtsteil bleibt ausgewählt.'
      render()
      return
    }
    if (selected.has(name)) selected.delete(name)
    else selected.add(name)
    selectionStatus.textContent = ''
    render()
  }

  if (!mapAvailable) {
    console.error('Prototypkarte konnte nicht geladen werden: Kartenmodul fehlt.')
    mapStatus.textContent = 'Die Karte konnte nicht geladen werden. Die Liste bleibt verfügbar.'
    return
  }

  window.SeaAreaMap.create({
    container: document.getElementById('map'),
    areas: points,
    isSelected: name => selected.has(name),
    onToggle: name => toggle(name),
    status: mapStatus
  }).then(map => {
    controller = map
    render()
    const fit = document.getElementById('fit')
    fit.disabled = false
    fit.addEventListener('click', () => controller.fit())
  }).catch(error => {
    console.error('Prototypkarte konnte nicht geladen werden.', error)
    mapStatus.textContent = 'Die Karte konnte nicht geladen werden. Die Liste bleibt verfügbar.'
  })
})()
