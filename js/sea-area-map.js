/* global Path2D, ResizeObserver */
;(function () {
  'use strict'

  const COAST_URL = 'data/ne-10m-coastline-us054.json'
  let coastlinePromise = null

  function parsePosition (value) {
    const match = /^(\d+(?:\.\d+)?)°?\s*([NS])\s+(\d+(?:\.\d+)?)°?\s*([EW])$/i.exec(String(value || '').trim())
    if (!match) return null
    const lat = Number(match[1]) * (match[2].toUpperCase() === 'S' ? -1 : 1)
    const lon = Number(match[3]) * (match[4].toUpperCase() === 'W' ? -1 : 1)
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
    return { lat, lon }
  }

  function mercator (latitude) {
    return Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360)) * 180 / Math.PI
  }

  function mapPoints (areas) {
    return areas.flatMap(area => {
      const position = parsePosition(area.position)
      return position ? [{ name: area.areaName, ...position, y: mercator(position.lat) }] : []
    })
  }

  function mapExtent (points) {
    const xs = points.map(point => point.lon)
    const ys = points.map(point => point.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    return {
      minX,
      maxX,
      minY,
      maxY,
      spanX: Math.max((maxX - minX) * 1.2, 9),
      spanY: Math.max((maxY - minY) * 1.2, 6)
    }
  }

  function preferredWidth (areas, height) {
    const points = mapPoints(areas)
    if (!points.length) return null
    const { spanX, spanY } = mapExtent(points)
    const width = 60 + Math.max(0, height - 60) * spanX / spanY
    return Number.isFinite(width) ? width : null
  }

  function loadCoastline () {
    if (!coastlinePromise) {
      coastlinePromise = fetch(COAST_URL).then(response => {
        if (!response.ok) throw new Error(`Küstendaten: HTTP ${response.status}`)
        return response.json()
      }).then(data => {
        if (!Array.isArray(data.bounds) || data.bounds.length !== 4 ||
            !data.bounds.every(Number.isFinite) || !Array.isArray(data.coast) ||
            !data.coast.length || data.bounds[0] >= data.bounds[2] ||
            data.bounds[1] >= data.bounds[3] || data.bounds[0] < -180 ||
            data.bounds[2] > 180 || data.bounds[1] <= -85 || data.bounds[3] >= 85) {
          throw new Error('Ungültige Küstendaten')
        }
        const path = new Path2D()
        data.coast.forEach(line => {
          if (!Array.isArray(line) || line.length < 2) throw new Error('Ungültige Küstenlinie')
          line.forEach((point, index) => {
            if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite) ||
                point[0] < data.bounds[0] || point[0] > data.bounds[2] ||
                point[1] < data.bounds[1] || point[1] > data.bounds[3]) {
              throw new Error('Ungültiger Küstenpunkt')
            }
            if (index === 0) path.moveTo(point[0], mercator(point[1]))
            else path.lineTo(point[0], mercator(point[1]))
          })
        })
        return { bounds: data.bounds, path }
      }).catch(error => {
        coastlinePromise = null
        throw error
      })
    }
    return coastlinePromise
  }

  async function create ({ container, areas, isSelected, onToggle, status, onCoverageFailure }) {
    const coast = await loadCoastline()
    const [west, south, east, north] = coast.bounds
    const points = mapPoints(areas)
    if (!points.length) {
      const error = new Error('Keine gültigen DWD-Referenzpositionen vorhanden')
      error.code = 'NO_POSITIONS'
      throw error
    }
    if (points.some(point => point.lon < west || point.lon > east || point.lat < south || point.lat > north)) {
      const error = new Error('Für mindestens eine Referenzposition fehlen lokale Küstendaten')
      error.code = 'OUTSIDE_COAST'
      throw error
    }
    const { minX, maxX, minY, maxY, spanX, spanY } = mapExtent(points)

    container.innerHTML = [
      '<div class="sea-area-map__surface" role="region" tabindex="0" aria-label="Karte mit DWD-Referenzpositionen, keine Gebietsgrenzen. Küstenlinien: Natural Earth. Pfeiltasten verschieben, Plus und Minus zoomen. Doppeltipp auf eine freie Kartenstelle vergrößert.">',
      '<canvas aria-hidden="true"></canvas><div class="sea-area-map__markers"></div></div>',
      '<dialog class="sea-area-map__dialog" aria-label="Gebiete auswählen"><h4>Gebiete auswählen</h4><div class="sea-area-map__dialog-options"></div><button type="button" class="sea-area-map__dialog-close">Schließen</button></dialog>'
    ].join('')

    const surface = container.querySelector('.sea-area-map__surface')
    const canvas = container.querySelector('canvas')
    const markerLayer = container.querySelector('.sea-area-map__markers')
    const dialog = container.querySelector('dialog')
    const dialogOptions = container.querySelector('.sea-area-map__dialog-options')
    const pointers = new Map()
    const southY = mercator(south)
    const northY = mercator(north)
    let centerX = 0
    let centerY = 0
    let scale = 1
    let initialScale = 1
    let moved = false
    let gesture = null
    let openerKey = ''
    let lastBlankTap = null
    let destroyed = false
    let dialogFrame = 0
    const coverageMessage = 'Der Kartenausschnitt kann nicht alle Gebiete innerhalb der Küstendaten anzeigen. Die Liste bleibt verfügbar.'

    function minimumCoverageScale () {
      return Math.max(
        surface.clientWidth / (east - west),
        surface.clientHeight / (northY - southY)
      ) * 1.000001
    }

    function constrainCenter () {
      function constrain (center, min, max, half) {
        return Math.max(min + half, Math.min(max - half, center))
      }
      centerX = constrain(centerX, west, east, surface.clientWidth / (2 * scale))
      centerY = constrain(centerY, southY, northY, surface.clientHeight / (2 * scale))
    }

    function project (x, y) {
      return {
        x: surface.clientWidth / 2 + (x - centerX) * scale,
        y: surface.clientHeight / 2 - (y - centerY) * scale
      }
    }

    function fit () {
      if (!surface.clientWidth || !surface.clientHeight) return true
      scale = Math.max(minimumCoverageScale(), Math.min(
        (surface.clientWidth - 60) / spanX,
        (surface.clientHeight - 60) / spanY
      ))
      const halfWidth = surface.clientWidth / (2 * scale)
      const halfHeight = surface.clientHeight / (2 * scale)
      const markerHalfWidth = Math.max(0, surface.clientWidth / 2 - 22) / scale
      const markerHalfHeight = Math.max(0, surface.clientHeight / 2 - 22) / scale
      const left = Math.max(west + halfWidth, maxX - markerHalfWidth)
      const right = Math.min(east - halfWidth, minX + markerHalfWidth)
      const bottom = Math.max(southY + halfHeight, maxY - markerHalfHeight)
      const top = Math.min(northY - halfHeight, minY + markerHalfHeight)
      if (left > right || bottom > top) {
        surface.style.visibility = 'hidden'
        status.textContent = coverageMessage
        onCoverageFailure?.(coverageMessage)
        return false
      }
      surface.style.visibility = ''
      if (status.textContent === coverageMessage) status.textContent = ''
      centerX = Math.max(left, Math.min(right, (minX + maxX) / 2))
      centerY = Math.max(bottom, Math.min(top, (minY + maxY) / 2))
      initialScale = scale
      render()
      return true
    }

    function groupsForScreen () {
      const groups = points.map(point => ({ points: [point], ...project(point.lon, point.y) }))
      let merged = true
      while (merged) {
        merged = false
        outer: for (let i = 0; i < groups.length; i++) {
          for (let j = i + 1; j < groups.length; j++) {
            const a = groups[i]
            const b = groups[j]
            if (Math.abs(a.x - b.x) < 44 && Math.abs(a.y - b.y) < 44) {
              const combined = a.points.concat(b.points)
              groups[i] = {
                points: combined,
                x: (a.x * a.points.length + b.x * b.points.length) / combined.length,
                y: (a.y * a.points.length + b.y * b.points.length) / combined.length
              }
              groups.splice(j, 1)
              merged = true
              break outer
            }
          }
        }
      }
      return groups
    }

    function groupKey (group) {
      return JSON.stringify(group.points.map(point => point.name).sort())
    }

    function restoreMarkerFocus (key) {
      const markers = [...markerLayer.querySelectorAll('button')]
      const names = new Set(JSON.parse(key))
      const marker = markers.find(button => button.dataset.group === key) ||
        markers.find(button => JSON.parse(button.dataset.group).some(name => names.has(name)))
      ;(marker || surface).focus({ preventScroll: true })
    }

    function labelTexts (point) {
      const texts = [point.name]
      const characters = Array.from(point.name)
      const otherNames = areas.filter(area => area.areaName !== point.name)
        .map(area => area.areaName.toLocaleLowerCase('de'))
      for (let length = characters.length - 1; length > 0; length--) {
        const prefix = characters.slice(0, length).join('').replace(/[^\p{L}\p{N}]+$/u, '')
        if ((prefix.match(/\p{L}/gu) || []).length < 3) break
        if (otherNames.some(name => name.startsWith(prefix.toLocaleLowerCase('de')))) continue
        texts.push(`${prefix}…`)
      }
      return [...new Set(texts)]
    }

    const labelOptions = new Map(points.map(point => [point.name, labelTexts(point)]))

    function render () {
      if (destroyed || !surface.clientWidth || !surface.clientHeight) return
      const ratio = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(surface.clientWidth * ratio) ||
          canvas.height !== Math.round(surface.clientHeight * ratio)) {
        canvas.width = Math.round(surface.clientWidth * ratio)
        canvas.height = Math.round(surface.clientHeight * ratio)
      }
      const ctx = canvas.getContext('2d')
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, surface.clientWidth, surface.clientHeight)
      const topLeft = project(west, northY)
      const bottomRight = project(east, southY)
      ctx.fillStyle = '#d7ecf3'
      ctx.fillRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y)
      ctx.strokeStyle = '#467586'
      ctx.setTransform(ratio * scale, 0, 0, -ratio * scale,
        ratio * (surface.clientWidth / 2 - centerX * scale),
        ratio * (surface.clientHeight / 2 + centerY * scale))
      ctx.lineWidth = 1 / scale
      ctx.stroke(coast.path)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const focusedKey = markerLayer.contains(document.activeElement)
        ? document.activeElement.dataset.group
        : null
      markerLayer.replaceChildren()
      const groups = groupsForScreen()
      const occupied = groups.map(group => ({
        left: group.x - 22, right: group.x + 22, top: group.y - 22, bottom: group.y + 22
      }))
      groups.forEach(group => {
        if (group.x < -22 || group.y < -22 ||
            group.x > surface.clientWidth + 22 || group.y > surface.clientHeight + 22) return
        const enabled = group.points.filter(point => isSelected(point.name)).length
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'sea-area-map__marker' +
          (enabled === 0 ? ' is-off' : enabled < group.points.length ? ' is-mixed' : '')
        button.style.left = `${group.x}px`
        button.style.top = `${group.y}px`
        button.dataset.group = groupKey(group)
        button.setAttribute('aria-label', group.points.length === 1
          ? `${group.points[0].name}: ${enabled ? 'ausgewählt' : 'ausgeblendet'}`
          : `${group.points.length} Gebiete, ${enabled} ausgewählt: ${group.points.map(point => point.name).join(', ')}`)
        if (group.points.length === 1) button.setAttribute('aria-pressed', String(enabled > 0))
        const symbol = document.createElement('span')
        symbol.className = 'sea-area-map__marker-symbol'
        symbol.textContent = group.points.length > 1 ? String(group.points.length) : enabled ? '✓' : '−'
        button.append(symbol)
        button.addEventListener('click', event => {
          if (event.detail === 0) activateGroup(button.dataset.group)
        })
        markerLayer.append(button)
        if (group.points.length !== 1) return
        const label = document.createElement('span')
        label.className = 'sea-area-map__label'
        markerLayer.append(label)
        const labelStyle = getComputedStyle(label)
        const fontFamily = labelStyle.fontFamily
        const fontWeight = labelStyle.fontWeight
        const horizontalEdges = parseFloat(labelStyle.paddingLeft) + parseFloat(labelStyle.paddingRight) +
          parseFloat(labelStyle.borderLeftWidth) + parseFloat(labelStyle.borderRightWidth)
        const height = label.offsetHeight
        let fits = false
        outer: for (const text of labelOptions.get(group.points[0].name)) {
          for (const size of [14, 13, 12]) {
            ctx.font = `${fontWeight} ${size}px ${fontFamily}`
            const width = Math.ceil(ctx.measureText(text).width + horizontalEdges)
            const positions = [
              [group.x + 24, group.y - height / 2],
              [group.x - 24 - width, group.y - height / 2],
              [group.x - width / 2, group.y + 24],
              [group.x - width / 2, group.y - 24 - height]
            ]
            for (const [left, top] of positions) {
              const rect = { left, right: left + width, top, bottom: top + height }
              if (rect.left < 0 || rect.top < 0 ||
                  rect.right > surface.clientWidth || rect.bottom > surface.clientHeight ||
                  occupied.some(other => rect.left < other.right && rect.right > other.left &&
                    rect.top < other.bottom && rect.bottom > other.top)) continue
              label.textContent = text
              label.style.fontSize = `${size}px`
              label.style.left = `${left}px`
              label.style.top = `${top}px`
              occupied.push(rect)
              fits = true
              break outer
            }
          }
        }
        if (!fits) label.remove()
      })
      dialogOptions.querySelectorAll('input').forEach(input => {
        input.checked = isSelected(input.value)
        input.disabled = input.checked && areas.filter(area => isSelected(area.areaName)).length === 1
      })
      if (focusedKey) restoreMarkerFocus(focusedKey)
    }

    function positionDialog () {
      if (!dialog.open) return
      const mapBounds = surface.getBoundingClientRect()
      const dialogBounds = dialog.getBoundingClientRect()
      const left = Math.max(0, mapBounds.left)
      const right = Math.min(window.innerWidth, mapBounds.right)
      const top = Math.max(0, mapBounds.top)
      const bottom = Math.min(window.innerHeight, mapBounds.bottom)
      const centerX = (left + Math.max(left, right)) / 2
      const centerY = (top + Math.max(top, bottom)) / 2
      const x = Math.max(8, Math.min(window.innerWidth - dialogBounds.width - 8, centerX - dialogBounds.width / 2))
      const y = Math.max(8, Math.min(window.innerHeight - dialogBounds.height - 8, centerY - dialogBounds.height / 2))
      if (Math.abs(dialogBounds.left - x) > 0.5) dialog.style.left = `${x}px`
      if (Math.abs(dialogBounds.top - y) > 0.5) dialog.style.top = `${y}px`
    }

    function trackDialog () {
      if (!dialog.open) return
      positionDialog()
      dialogFrame = requestAnimationFrame(trackDialog)
    }

    function activateGroup (id) {
      const group = groupsForScreen().find(item => groupKey(item) === id)
      if (!group) return
      if (group.points.length === 1) {
        onToggle(group.points[0].name)
        markerLayer.querySelectorAll('button').forEach(button => {
          if (button.dataset.group === id) button.focus({ preventScroll: true })
        })
        return
      }
      openerKey = id
      dialogOptions.replaceChildren()
      group.points.forEach(point => {
        const label = document.createElement('label')
        const input = document.createElement('input')
        input.type = 'checkbox'
        input.value = point.name
        input.checked = isSelected(point.name)
        input.disabled = input.checked && areas.filter(area => isSelected(area.areaName)).length === 1
        input.addEventListener('change', () => onToggle(point.name))
        label.append(input, document.createTextNode(point.name))
        dialogOptions.append(label)
      })
      dialog.showModal()
      trackDialog()
    }

    function zoom (factor, x = surface.clientWidth / 2, y = surface.clientHeight / 2) {
      const next = Math.min(initialScale * 16,
        Math.max(minimumCoverageScale(), initialScale * 0.6, scale * factor))
      const worldX = centerX + (x - surface.clientWidth / 2) / scale
      const worldY = centerY - (y - surface.clientHeight / 2) / scale
      centerX = worldX - (x - surface.clientWidth / 2) / next
      centerY = worldY + (y - surface.clientHeight / 2) / next
      scale = next
      constrainCenter()
      render()
    }

    function pointAt (event) {
      const bounds = surface.getBoundingClientRect()
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    }

    function startGesture () {
      const active = [...pointers.values()]
      if (active.length === 1) gesture = { type: 'pan', last: active[0] }
      else if (active.length === 2) {
        const [a, b] = active
        gesture = { type: 'pinch', distance: Math.hypot(a.x - b.x, a.y - b.y), midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
        moved = true
      }
    }

    surface.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      if (!pointers.size) {
        moved = false
        surface.dataset.tapGroup = event.target.closest('.sea-area-map__marker')?.dataset.group || ''
        surface.dataset.startX = event.clientX
        surface.dataset.startY = event.clientY
      }
      pointers.set(event.pointerId, pointAt(event))
      surface.setPointerCapture(event.pointerId)
      startGesture()
    })
    surface.addEventListener('pointermove', event => {
      if (!pointers.has(event.pointerId)) return
      const current = pointAt(event)
      pointers.set(event.pointerId, current)
      if (Math.hypot(event.clientX - Number(surface.dataset.startX), event.clientY - Number(surface.dataset.startY)) > 6) moved = true
      if (gesture?.type === 'pan' && pointers.size === 1) {
        if (moved) {
          centerX -= (current.x - gesture.last.x) / scale
          centerY += (current.y - gesture.last.y) / scale
          constrainCenter()
          render()
        }
        gesture.last = current
      } else if (gesture?.type === 'pinch' && pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        centerX -= (midpoint.x - gesture.midpoint.x) / scale
        centerY += (midpoint.y - gesture.midpoint.y) / scale
        const distance = Math.hypot(a.x - b.x, a.y - b.y)
        if (gesture.distance > 0) zoom(distance / gesture.distance, midpoint.x, midpoint.y)
        gesture = { type: 'pinch', distance, midpoint }
      }
    })
    function endPointer (event) {
      if (!pointers.has(event.pointerId)) return
      pointers.delete(event.pointerId)
      if (pointers.size) {
        startGesture()
        return
      }
      if (event.type === 'pointerup' && !moved && surface.dataset.tapGroup) {
        lastBlankTap = null
        activateGroup(surface.dataset.tapGroup)
      } else if (event.type === 'pointerup' && !moved) {
        const current = pointAt(event)
        const now = performance.now()
        if (lastBlankTap && now - lastBlankTap.time < 400 &&
            Math.hypot(current.x - lastBlankTap.x, current.y - lastBlankTap.y) < 25) {
          zoom(1.5, current.x, current.y)
          lastBlankTap = null
        } else lastBlankTap = { ...current, time: now }
      } else lastBlankTap = null
      gesture = null
    }
    surface.addEventListener('pointerup', endPointer)
    surface.addEventListener('pointercancel', endPointer)
    surface.addEventListener('wheel', event => {
      event.preventDefault()
      event.stopPropagation()
      const point = pointAt(event)
      zoom(event.deltaY < 0 ? 1.2 : 1 / 1.2, point.x, point.y)
    }, { passive: false })
    surface.addEventListener('keydown', event => {
      if (event.target !== surface) return
      const step = 60 / scale
      if (event.key === '+' || event.key === '=') zoom(1.5)
      else if (event.key === '-' || event.key === '−') zoom(1 / 1.5)
      else if (event.key === 'ArrowLeft') centerX -= step
      else if (event.key === 'ArrowRight') centerX += step
      else if (event.key === 'ArrowUp') centerY += step
      else if (event.key === 'ArrowDown') centerY -= step
      else if (event.key === 'Home') fit()
      else return
      event.preventDefault()
      event.stopPropagation()
      constrainCenter()
      render()
    })
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        dialog.close()
      }
    })
    container.querySelector('.sea-area-map__dialog-close').addEventListener('click', () => dialog.close())
    dialog.addEventListener('close', () => {
      cancelAnimationFrame(dialogFrame)
      if (!destroyed && openerKey) restoreMarkerFocus(openerKey)
    })
    const observer = new ResizeObserver(() => {
      fit()
      positionDialog()
    })
    observer.observe(surface)
    status.textContent = ''
    fit()
    return {
      render,
      fit,
      destroy () {
        destroyed = true
        observer.disconnect()
        cancelAnimationFrame(dialogFrame)
        if (dialog.open) dialog.close()
      }
    }
  }

  window.SeaAreaMap = { parsePosition, preferredWidth, create }
})()
