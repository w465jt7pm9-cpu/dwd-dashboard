const fs = require('fs')
const http = require('http')
const path = require('path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const contentTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
}

function createServer () {
  return http.createServer((request, response) => {
    const requestPath = new URL(request.url, 'http://localhost').pathname
    const relativePath =
      requestPath === '/' ? 'index.html' : requestPath.slice(1)
    const filePath = path.resolve(root, relativePath)
    if (!filePath.startsWith(root + path.sep)) {
      response.writeHead(404).end()
      return
    }

    fs.readFile(filePath, (error, contents) => {
      if (error) {
        response.writeHead(404).end()
        return
      }
      response.writeHead(200, {
        'Content-Type':
          contentTypes[path.extname(filePath)] || 'application/octet-stream'
      })
      response.end(contents)
    })
  })
}

const artifactDir = path.join(root, 'test-results', 'playwright')
const compactLevels = ['full', 'short', 'icon', 'tight']

async function saveFailureScreenshot (page, name) {
  try {
    fs.mkdirSync(artifactDir, { recursive: true })
    const browserName = page.context().browser()?.browserType().name() || 'browser'
    const file = path.join(artifactDir, `${name}-${browserName}.png`)
    await page.screenshot({ path: file })
    return file
  } catch (error) {
    return `screenshot failed: ${error.message}`
  }
}

async function checkCompactPlaybackControls (page, controls, label) {
  const originalViewport = page.viewportSize()
  const failures = []
  let previousRank = compactLevels.length - 1
  for (const width of [320, 350, 360, 380, 393, 420, 440, 520, 600]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(300)
    const layout = await controls.evaluate(element => {
      const bounds = element.getBoundingClientRect()
      const items = Array.from(element.children)
        .filter(child => getComputedStyle(child).display !== 'none')
      const rectangles = items.map(item => {
        const rect = item.getBoundingClientRect()
        return {
          top: rect.top, left: rect.left, right: rect.right,
          width: rect.width, height: rect.height,
          fits: item.scrollWidth <= item.clientWidth + 1
        }
      })
      const close = element.querySelector('.sea-region-playback__overview')
      const shown = selector => getComputedStyle(element.querySelector(selector)).display !== 'none'
      return {
        bounds: { left: bounds.left, right: bounds.right },
        rectangles,
        full: shown('.sea-region-playback__overview-full'),
        short: shown('.sea-region-playback__overview-short'),
        horizonText: shown('.sea-region-playback__horizon-text'),
        name: close.getAttribute('aria-label')
      }
    })
    const mode = layout.full ? 'full' : layout.short ? 'short' : layout.horizonText ? 'icon' : 'tight'
    const rank = compactLevels.indexOf(mode)
    const problems = []
    if (rank > previousRank) {
      problems.push(`level ${mode} is more compact than at the previous, narrower width`)
    }
    if (width === 600 && !label.includes('wide-font') && mode !== 'full') {
      problems.push('wide viewports should show the full close label')
    }
    if (layout.name !== 'Daumenkino schließen') {
      problems.push('accessible close name changed')
    }
    if (
      layout.rectangles.length !== 5 ||
      layout.rectangles.some(rect =>
        Math.abs(
          rect.top + rect.height / 2 -
          (layout.rectangles[0].top + layout.rectangles[0].height / 2)
        ) > 1 ||
        rect.left < layout.bounds.left - 1 ||
        rect.right > layout.bounds.right + 1 ||
        rect.left < -1 || rect.right > width + 1 ||
        rect.width < 44 || rect.height < 44 || !rect.fits
      )
    ) {
      problems.push('controls do not fit on one accessible row')
    }
    previousRank = rank
    if (problems.length > 0) {
      const screenshot = await saveFailureScreenshot(page, `playback-${label}-${width}px`)
      failures.push(`${width}px (${mode}): ${problems.join('; ')}; screenshot ${screenshot}; ${JSON.stringify(layout)}`)
    }
  }
  await page.setViewportSize(originalViewport)
  await page.waitForTimeout(300)
  if (failures.length > 0) {
    throw new Error(`Playback controls (${label}) failed at ${failures.length} width(s):\n${failures.join('\n')}`)
  }
}

async function checkSafeArea (browser, baseUrl, viewport, insets) {
  const page = await browser.newPage({ viewport, hasTouch: true })
  try {
    await page.route('https://**', route => route.abort())
    await page.goto(baseUrl)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addStyleTag({
      content: `:root { --safe-top: ${insets.top}px; --safe-left: ${insets.left}px; --safe-right: ${insets.right}px; }`
    })

    let currentIndex = 0
    for (const index of [0, 1, 2, 3, 4, 5]) {
      while (currentIndex < index) {
        await page.keyboard.press('ArrowRight')
        currentIndex += 1
      }
      const region = page.locator(`.page[data-page="${index}"]`)
      const openButton = region.locator('.sea-region-playback__open')
      await openButton.waitFor({ state: 'visible' })
      const position = await openButton.evaluate(button => {
        const rect = button.getBoundingClientRect()
        const pageRect = button.closest('.page').getBoundingClientRect()
        return {
          top: rect.top - pageRect.top,
          left: rect.left - pageRect.left,
          right: pageRect.right - rect.right,
          width: rect.width,
          height: rect.height
        }
      })
      if (
        position.top < insets.top ||
        position.left < insets.left ||
        position.right < insets.right ||
        position.width < 44 ||
        position.height < 44
      ) {
        throw new Error(`Playback entry is outside the safe area on page ${index}: ${JSON.stringify(position)}`)
      }
      await openButton.tap()
      const closeButton = region.locator('.sea-region-playback__overview')
      await closeButton.tap()
      await page.evaluate(() => document.activeElement?.blur())
    }
    console.log(`Playback safe-area checks passed (${browser.browserType().name()}, ${viewport.width}x${viewport.height})`)
  } finally {
    await page.close()
  }
}

async function checkBodenSeewetterPlayback (browser, baseUrl) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    hasTouch: true
  })
  const image = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmYQAAAAASUVORK5CYII=',
    'base64'
  )
  const currentReport = `<pre><b>Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 12:30 MEZ<br><b>Aktuelle Wetterlage</b><br>Ein Hoch liegt über dem Nordatlantik.<br><b>Vorhersage für Montag bis Dienstag</b><br><b>Südwestliche Nordsee</b><br><b>Montag</b><br>Westliche Winde 5 bis 6. Winde 6 bis 8, Wassertemperatur 6 bis 8 °C; Seegang 6 bis 8 m. Wind: West um 4, später zunehmend 5 bis 6. Sicht/Wetter: Regen. Seegang: 6 bis 8 Meter. Wind: West bis Südwest 5 bis 6, Nordteil strichweise 7, nordwestdrehend.<br><b>Deutsche Bucht</b><br><b>Dienstag</b><br>Südwestliche Winde 4 bis 5.<br><b>Skagerrak</b><br><b>Montag</b><br>Südliche Winde 3 bis 4.</pre>`
  const midtermReport = `<pre><b>Mittelfrist-Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 23.06 UTC.<br><b>Wetterlage und -entwicklung:</b><br>Ein Hoch verlagert sich zum Atlantik.<br><b>Vorhersagen für die Nordsee:</b><br>Donnerstag: Südteil zeitweise wechselnde Richtungen 5 bis 7, sonst Nordwest bis Nord um 6, später strichweise 8. Freitag: Nordwest bis Nord um 7, abnehmend 4 bis 5. Samstag: Nordwestliche Winde um 4, rückdrehend auf Süd bis Südost, später strichweise 6. Sonntag: Süd bis Südost um 5, Nordostteil zunehmend 7 bis 8, Südwestteil west- bis nordwestdrehend um 6.<br><b>Meeresoberflächentemperaturen:</b><br>Norden 8 bis 10 Grad Mitte 8 bis 11 Grad Süden 8 bis 11 Grad.<br><b>Vorhersagen für die Ostsee einschl. Skagerrak und Kattegat:</b><br>Freitag: Ostteil wechselnde Richtungen 6 bis 8. Sonntag: Ostteil nördliche Winde 5 bis 6, zunehmend 5 bis 6.<br><b>Meeresoberflächentemperaturen:</b><br>Osten 5 bis 8 Grad Süden 5 bis 9 Grad Westen 5 bis 9 Grad.</pre>`

  try {
    await page.addInitScript(() => {
      const realNow = Date.now
      const offset = Date.parse('2026-12-06T12:36:00Z') - realNow()
      Date.now = () => realNow() + offset
      Object.defineProperty(navigator, 'onLine', {
        get: () => localStorage.getItem('test-boden-offline') !== '1'
      })
    })
    await page.route('https://www.dwd.de/**', route => {
      const url = route.request().url()
      if (url.includes('.png')) {
        return route.fulfill({ contentType: 'image/png', body: image })
      }
      if (url.includes('seewetternordostsee')) {
        return route.fulfill({ contentType: 'text/html', body: currentReport })
      }
      if (url.includes('mittelfristseewetterbericht')) {
        return route.fulfill({ contentType: 'text/html', body: midtermReport })
      }
      return route.abort()
    })
    await page.route('https://opendata.dwd.de/**', route => route.abort())
    await page.goto(baseUrl)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => {
      const activePage = document.querySelector('.page[data-page="0"]')
      return activePage && Math.abs(activePage.getBoundingClientRect().left) < 1
    })
    await page.waitForFunction(() => localStorage.getItem('dwdWetterlageText')?.includes('Ein Hoch liegt'))
    await page.evaluate(() => localStorage.removeItem('dwdWetterlageText'))
    await page.keyboard.press('ArrowLeft')
    await page.waitForFunction(() => localStorage.getItem('dwdWetterlageText')?.includes('Ein Hoch liegt'))
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(() => {
      const activePage = document.querySelector('.page[data-page="0"]')
      return activePage && !activePage.inert && Math.abs(activePage.getBoundingClientRect().left) < 1
    })

    const region = page.locator('.page[data-page="0"]')
    const controls = region.locator('.sea-region-playback')
    const openButton = controls.locator('.sea-region-playback__open')
    const horizon = controls.locator('.sea-region-playback__horizon')
    const grid = region.locator('.boden-seewetter-grid')
    const analysisCard = region.locator('.boden-seewetter-analysis-card')
    const analysisImage = analysisCard.locator('img')
    const lightbox = page.locator('#lightbox')
    const currentPanel = region.locator('#bodenSeewetterCurrent')
    const midtermPanel = region.locator('#bodenSeewetterMidterm')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await openButton.click()
    await page.waitForFunction(
      () =>
        document.querySelector(
          '.page[data-page="0"] .sea-region-playback__horizon-text'
        )?.textContent === 'H+36 · Lauf 00 UTC',
      null,
      { timeout: 5000 }
    )
    await page.waitForFunction(() =>
      !document.querySelector(
        '.page[data-page="0"] .boden-seewetter-grid'
      )?.classList.contains('is-sea-map-transitioning')
    )
    const activeMap = grid.locator('.card:not([hidden])')
    const activeMapBounds = await activeMap.boundingBox()
    if (!activeMapBounds) {
      throw new Error('The active forecast map should be visible during playback')
    }
    const focalPoint = {
      x: activeMapBounds.x + activeMapBounds.width * 0.25,
      y: activeMapBounds.y + activeMapBounds.height * 0.4
    }
    const horizonBeforeZoom = await horizon.innerText()
    await page.touchscreen.tap(focalPoint.x, focalPoint.y)
    await page.touchscreen.tap(focalPoint.x, focalPoint.y)
    const focalZoom = await activeMap.evaluate(element => {
      const rect = element.getBoundingClientRect()
      const image = element.querySelector('img')
      return {
        scale: Number.parseFloat(image.style.width) / 100,
        transform: image.style.transform,
        centerX: rect.left + rect.width / 2,
        centerY: rect.top + rect.height / 2
      }
    })
    const translation = focalZoom.transform.match(
      /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/
    )
    if (
      focalZoom.scale !== 2 ||
      !translation ||
      Math.abs(Number(translation[1]) + (focalPoint.x - focalZoom.centerX)) > 1 ||
      Math.abs(Number(translation[2]) + (focalPoint.y - focalZoom.centerY)) > 1 ||
      (await controls.locator('.sea-region-playback__toggle').getAttribute('aria-label')) !==
        'Animation abspielen' ||
      (await horizon.innerText()) !== horizonBeforeZoom
    ) {
      throw new Error(`Zooming the active forecast should pause playback and stay anchored at the touch point: ${JSON.stringify({ focalPoint, focalZoom, translation, horizonBeforeZoom, horizonAfterZoom: await horizon.innerText() })}`)
    }
    await activeMap.focus()
    await page.keyboard.press('Escape')
    await controls.locator('.sea-region-playback__overview').click()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await analysisImage.click()
    if (await lightbox.getAttribute('aria-hidden') !== 'true') {
      throw new Error('The Bodendruck analysis map must not open in the lightbox')
    }
    const analysisBounds = await analysisCard.boundingBox()
    await page.touchscreen.tap(
      analysisBounds.x + analysisBounds.width / 2,
      analysisBounds.y + analysisBounds.height / 2
    )
    await page.waitForTimeout(80)
    await page.touchscreen.tap(
      analysisBounds.x + analysisBounds.width / 2,
      analysisBounds.y + analysisBounds.height / 2
    )
    if (
      !(await analysisCard.evaluate(element =>
        element.classList.contains('is-inline-zoomed')
      )) ||
      await lightbox.getAttribute('aria-hidden') !== 'true'
    ) {
      throw new Error('The Bodendruck analysis map should inline-zoom on touch without opening the lightbox')
    }
    await analysisCard.focus()
    await page.keyboard.press('Escape')
    await analysisCard.hover()
    await page.mouse.wheel(0, -100)
    if (
      !(await analysisCard.evaluate(element =>
        element.classList.contains('is-inline-zoomed')
      )) ||
      Number.parseFloat(await analysisImage.evaluate(image => image.style.width)) <= 100
    ) {
      throw new Error('The Bodendruck analysis map should support desktop inline zoom')
    }
    await analysisCard.focus()
    await page.keyboard.press('Escape')
    await currentPanel.locator('h2').waitFor()
    await midtermPanel.locator('h2').waitFor()
    const currentHighlights = await currentPanel.locator('.weatherlage-bft').allTextContents()
    const midtermHighlights = await midtermPanel.locator('.weatherlage-bft').allTextContents()
    if (
      currentHighlights.join(',') !== '6,6,8,6,6,7' ||
      midtermHighlights.join(',') !== '7,6,8,7,6,7,8,6,6,8,6,6' ||
      !(await currentPanel.innerText()).includes('Wassertemperatur 6 bis 8 °C; Seegang 6 bis 8 m.') ||
      !(await midtermPanel.innerText()).includes('Norden 8–10°')
    ) {
      throw new Error(`Wind highlights must preserve temperature and wave values: ${JSON.stringify({ currentHighlights, midtermHighlights })}`)
    }
    const temperatures = midtermPanel.locator('.boden-seewetter__temperature-item')
    if (
      (await temperatures.locator('strong').allTextContents()).join(',') !== 'Norden,Mitte,Süden,Osten,Süden,Westen' ||
      (await temperatures.locator('[aria-hidden="true"]').allTextContents()).join(',') !== '8–10°,8–11°,8–11°,5–8°,5–9°,5–9°' ||
      (await temperatures.locator('.boden-seewetter__temperature-original').allTextContents()).join(',') !== '8 bis 10 Grad,8 bis 11 Grad,8 bis 11 Grad,5 bis 8 Grad,5 bis 9 Grad,5 bis 9 Grad' ||
      await temperatures.locator('.weatherlage-bft').count() !== 0
    ) {
      throw new Error('Sea temperatures should be compact, accessible and free of wind-warning colors')
    }
    const forecastDays = midtermPanel.locator('.boden-seewetter__midterm-section')
      .filter({ hasText: 'Vorhersagen für die Nordsee:' })
      .locator('p')
    const forecastDayTexts = await forecastDays.allTextContents()
    if (
      forecastDayTexts.join('|') !==
      'Donnerstag: Südteil zeitweise wechselnde Richtungen 5 bis 7, sonst Nordwest bis Nord um 6, später strichweise 8.|Freitag: Nordwest bis Nord um 7, abnehmend 4 bis 5.|Samstag: Nordwestliche Winde um 4, rückdrehend auf Süd bis Südost, später strichweise 6.|Sonntag: Süd bis Südost um 5, Nordostteil zunehmend 7 bis 8, Südwestteil west- bis nordwestdrehend um 6.'
    ) {
      throw new Error(`Each midterm forecast day should have its own compact paragraph: ${JSON.stringify(forecastDayTexts)}`)
    }
    const legend = region.locator('.boden-seewetter-front-legend')
    const legendToggle = legend.locator('summary')
    const legendContent = legend.locator('.boden-seewetter-front-legend__content')
    const legendEntries = [
      'Boden: Luftdruck auf Meereshöhe umgerechnet',
      'H / T: Hoch- / Tiefdruckgebiet',
      'Schwarze Linien (Isobaren): gleicher Luftdruck, alle 5 hPa',
      'Enge Linien: meist stärkerer Wind',
      'Rücken zum Wind: Das Tief liegt links.',
      'Halbkreise und Dreiecke zeigen die Zugrichtung der Front.',
      'Warmfront',
      'Kaltfront',
      'Okklusion',
      'Konvergenz',
      'Typische Merkmale, keine Vorhersage.',
      'Stationsmeldungen',
      'Karte UTC · jetzt'
    ]
    async function checkLegendFits () {
      const bounds = await legendContent.evaluate(element => {
        const rect = element.getBoundingClientRect()
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: window.innerWidth,
          height: window.innerHeight,
          overflow: element.scrollWidth > element.clientWidth
        }
      })
      if (bounds.left < 0 || bounds.right > bounds.width || bounds.top < 0 || bounds.bottom > bounds.height || bounds.overflow) {
        throw new Error(`The open map legend should fit on screen: ${JSON.stringify(bounds)}`)
      }
    }
    async function swipeUpMap (card) {
      const bounds = await card.boundingBox()
      const client = await page.context().newCDPSession(page)
      const x = bounds.x + bounds.width / 2
      const startY = bounds.y + bounds.height * 0.75
      try {
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x, y: startY }]
        })
        for (let step = 1; step <= 8; step += 1) {
          await client.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x, y: startY - step * 20 }]
          })
          await page.waitForTimeout(40)
        }
        await page.waitForTimeout(200)
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: []
        })
        await page.waitForTimeout(1000)
      } finally {
        await client.detach()
      }
    }
    async function checkGlassButton (button) {
      const style = await button.evaluate(element => {
        const computed = getComputedStyle(element)
        const supportsBlur = CSS.supports('backdrop-filter', 'blur(1px)') ||
          CSS.supports('-webkit-backdrop-filter', 'blur(1px)')
        const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce)').matches
        const components = computed.backgroundColor.match(/[\d.]+/g).map(Number)
        const alpha = components[3] ?? 1
        const luminance = components.slice(0, 3).map(channel => {
          const composite = (channel * alpha + 255 * (1 - alpha)) * 0.94 + 255 * 0.06
          const value = composite / 255
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
        })
        return {
          color: computed.color,
          background: computed.backgroundColor,
          blur: computed.backdropFilter || computed.webkitBackdropFilter,
          alpha,
          supportsBlur,
          reducedTransparency,
          contrast: 1.05 / (0.2126 * luminance[0] + 0.7152 * luminance[1] + 0.0722 * luminance[2] + 0.05)
        }
      })
      if (
        style.color !== 'rgb(255, 255, 255)' ||
        style.contrast < 4.5 ||
        (style.supportsBlur && !style.reducedTransparency && !style.blur.includes('blur')) ||
        ((!style.supportsBlur || style.reducedTransparency) && (style.blur !== 'none' || style.alpha !== 1))
      ) {
        throw new Error(`The map button glass effect or contrast is incorrect: ${JSON.stringify(style)}`)
      }
    }
    if (
      await legend.evaluate(element => element.open) ||
      await legendContent.isVisible() ||
      !(await legendToggle.innerText()).includes('Legende')
    ) {
      throw new Error('The map legend should be collapsed by default')
    }
    for (const viewport of [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 393, height: 852 }, { width: 768, height: 1024 }]) {
      await page.setViewportSize(viewport)
      const layout = await region.evaluate(element => {
        const map = element.querySelector('.boden-seewetter-analysis-card')
        const imageStyle = getComputedStyle(map.querySelector('img'))
        const mapRect = map.getBoundingClientRect()
        const legendRect = element.querySelector('.boden-seewetter-front-legend summary').getBoundingClientRect()
        const playbackRect = element.querySelector('.sea-region-playback__open').getBoundingClientRect()
        const temperaturesFit = Array.from(
          element.querySelectorAll('.boden-seewetter__temperature-item')
        ).every(item => {
          const rect = item.getBoundingClientRect()
          const parent = item.parentElement.getBoundingClientRect()
          return rect.left >= parent.left - 1 && rect.right <= parent.right + 1
        })
        const statusLines = Array.from(
          element.querySelectorAll('.boden-seewetter-status')
        ).map(status => {
          const range = document.createRange()
          range.selectNodeContents(status)
          return {
            lines: new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size,
            fontSize: Number.parseFloat(getComputedStyle(status).fontSize),
            fits: status.scrollWidth <= status.clientWidth
          }
        })
        return {
          mapHeight: mapRect.height,
          maxHeight: window.innerHeight * 0.32,
          fit: imageStyle.objectFit,
          position: imageStyle.objectPosition,
          legend: { left: legendRect.left, right: legendRect.right, top: legendRect.top, bottom: legendRect.bottom, height: legendRect.height },
          playbackLeft: playbackRect.left,
          map: { left: mapRect.left, top: mapRect.top, bottom: mapRect.bottom },
          reportTop: element.querySelector('.boden-seewetter-current').getBoundingClientRect().top,
          temperaturesFit,
          statusLines
        }
      })
      if (
        layout.mapHeight > layout.maxHeight + 1 ||
        layout.fit !== 'contain' ||
        layout.position !== '50% 50%' ||
        layout.legend.left < layout.map.left ||
        layout.legend.top < layout.map.top ||
        layout.legend.bottom >= layout.map.bottom ||
        layout.legend.height < 44 ||
        layout.legend.right > layout.playbackLeft ||
        layout.reportTop - layout.map.bottom > 8 ||
        !layout.temperaturesFit ||
        (viewport.width === 393 && (
          layout.statusLines.length !== 2 ||
          layout.statusLines.some(status => status.lines !== 1 || status.fontSize < 12 || !status.fits)
        ))
      ) {
        throw new Error(`Compact map or legend controls are incorrectly laid out: ${JSON.stringify(layout)}`)
      }
    }
    const wideFontStyle = await page.addStyleTag({
      content: '.boden-seewetter-front-legend summary, .boden-seewetter-page .sea-region-playback__open { font-size: 1.5rem; }'
    })
    try {
      const failures = []
      for (const width of [320, 360, 375, 393, 440]) {
        await page.setViewportSize({ width, height: 568 })
        const layout = await region.evaluate(element => {
          const legend = element.querySelector('.boden-seewetter-front-legend summary')
          const button = element.querySelector('.sea-region-playback__open')
          const rects = [legend, button].map(control => {
            const rect = control.getBoundingClientRect()
            const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
            return {
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              clickable: control.contains(hit),
              fits: control.scrollWidth <= control.clientWidth + 1
            }
          })
          const label = element.querySelector('.boden-seewetter-front-legend summary span:first-child')
          const range = document.createRange()
          range.selectNodeContents(label)
          return {
            legend: rects[0],
            button: rects[1],
            label: label.textContent.trim(),
            labelLines: range.getClientRects().length
          }
        })
        const controlsOverlap =
          layout.legend.left < layout.button.right &&
          layout.button.left < layout.legend.right &&
          layout.legend.top < layout.button.bottom &&
          layout.button.top < layout.legend.bottom
        if (
          layout.legend.left < 0 ||
          layout.legend.right > width ||
          layout.button.left < 0 ||
          layout.button.right > width ||
          controlsOverlap ||
          layout.label !== 'Legende' ||
          layout.labelLines !== 1 ||
          [layout.legend, layout.button].some(control =>
            control.width < 44 || control.height < 44 || !control.clickable || !control.fits
          )
        ) {
          const screenshot = await saveFailureScreenshot(page, `start-controls-wide-font-${width}px`)
          failures.push(`${width}px: screenshot ${screenshot}; ${JSON.stringify(layout)}`)
        }
      }
      if (failures.length > 0) {
        throw new Error(`Start controls should remain separate and usable with wider fonts:\n${failures.join('\n')}`)
      }
    } finally {
      await wideFontStyle.evaluate(element => element.remove())
    }
    await page.setViewportSize({ width: 320, height: 568 })
    await legendToggle.tap()
    const portraitLegendText = await legendContent.innerText()
    if (!(await legendContent.isVisible()) || legendEntries.some(entry => !portraitLegendText.includes(entry))) {
      throw new Error('The map legend should open with the full text')
    }
    await checkLegendFits()
    for (const symbol of [
      'Skizze: Wind um Tief und Hoch',
      'rote Linie mit Halbkreisen',
      'blaue Linie mit Dreiecken',
      'pinke Linie mit Dreiecken und Halbkreisen',
      'orange Linie mit Fischgrätmuster'
    ]) {
      if (await legendContent.getByRole('img', { name: symbol }).count() !== 1) {
        throw new Error(`The map legend should expose "${symbol}" to assistive technology`)
      }
    }
    if (!/Karte UTC · jetzt (MEZ|MESZ): 12\s+UTC = (13|14)\s+Uhr\s+(MEZ|MESZ)/.test(portraitLegendText)) {
      throw new Error(`The map legend should explain the current German time offset: ${portraitLegendText}`)
    }
    const frontSwatches = await legendContent.locator('.boden-seewetter-front-legend__fronts svg').evaluateAll(elements =>
      elements.map(element => ({
        frontColor: element.querySelector('path')?.getAttribute('stroke'),
        seaColor: element.querySelector('rect')?.getAttribute('fill')
      }))
    )
    if (
      JSON.stringify(frontSwatches) !==
      JSON.stringify([
        { frontColor: '#ea3323', seaColor: '#8892a2' },
        { frontColor: '#0000f5', seaColor: '#8892a2' },
        { frontColor: '#e088e9', seaColor: '#8892a2' },
        { frontColor: '#f59a2a', seaColor: '#8892a2' }
      ])
    ) {
      throw new Error(`The front colors should match the DWD map palette: ${JSON.stringify(frontSwatches)}`)
    }
    await page.setViewportSize({ width: 375, height: 667 })
    await legendToggle.focus()
    await page.keyboard.press('Escape')
    if (
      await legend.evaluate(element => element.open) ||
      !(await legendToggle.evaluate(element => element === document.activeElement))
    ) {
      throw new Error('Escape should close the map legend and return focus')
    }
    await page.keyboard.press('Enter')
    if (!(await legendContent.isVisible())) {
      throw new Error('The map legend should be keyboard operable')
    }
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme })
      const colors = await legendContent.evaluate(element => ({
        color: getComputedStyle(element).color,
        background: getComputedStyle(element).backgroundColor
      }))
      if (colors.color !== 'rgb(255, 255, 255)' || colors.background !== 'rgb(36, 61, 87)') {
        throw new Error(`The legend should remain readable in ${colorScheme} mode: ${JSON.stringify(colors)}`)
      }
      await checkGlassButton(legendToggle)
      await checkGlassButton(openButton)
    }
    await page.keyboard.press('Enter')
    if (browser.browserType().name() === 'chromium') {
      const client = await page.context().newCDPSession(page)
      await client.send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-reduced-motion', value: 'reduce' },
          { name: 'prefers-reduced-transparency', value: 'reduce' }
        ]
      })
      if (!(await page.evaluate(() => matchMedia('(prefers-reduced-transparency: reduce)').matches))) {
        throw new Error('Reduced transparency should be emulated for the fallback check')
      }
      await checkGlassButton(legendToggle)
      await checkGlassButton(openButton)
      await client.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
      })
      await client.detach()
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
    }
    const currentStatus = await currentPanel.locator('.boden-seewetter-status').innerText()
    const midtermStatus = await midtermPanel.locator('.boden-seewetter-status').innerText()
    const midtermText = await midtermPanel.innerText()
    if (
      !currentStatus.includes('DWD: 06.12.2026 12:30 MEZ · Abruf: vor ') ||
      !midtermStatus.includes('DWD: 06.12.2026 23:06 UTC · Abruf: vor ') ||
      !(await currentPanel.locator('.boden-seewetter__situation').innerText())
        .includes('Ein Hoch liegt über dem Nordatlantik.') ||
      !(await midtermText).includes('Westen 5–9°')
    ) {
      throw new Error('DWD issue times, current situation, or final midterm temperatures are missing')
    }
    if (await grid.evaluate(element => getComputedStyle(element).display) !== 'none') {
      throw new Error('Forecast map cards should be hidden outside playback')
    }
    const areaFilter = currentPanel.locator('.sea-area-filter')
    await areaFilter.getByRole('button', { name: /Gebiete auswählen/ }).click()
    const initiallyHiddenAreas = await currentPanel
      .locator('[data-sea-area]')
      .evaluateAll(areas => areas.some(area => area.hidden))
    if (
      (await areaFilter.locator('.sea-area-filter__group h4').allTextContents())
        .join('|') !== 'Nordsee · 2|Ostsee · 1' ||
      await currentPanel.locator('[data-sea-area]').count() !== 3 ||
      initiallyHiddenAreas
    ) {
      throw new Error('Forecast areas should be grouped and visible by default')
    }
    await areaFilter.getByRole('checkbox', { name: 'Skagerrak', exact: true }).uncheck()
    if (
      !(await currentPanel.locator('[data-sea-area="Skagerrak"]').evaluate(element =>
        element.hidden
      )) ||
      !(await currentPanel.locator('.boden-seewetter__situation').innerText())
        .includes('Ein Hoch liegt über dem Nordatlantik.')
    ) {
      throw new Error('Area filtering should only hide the selected forecast')
    }
    await areaFilter.locator('.sea-area-filter__all').click()
    await areaFilter.getByRole('button', { name: /Gebiete auswählen/ }).click()
    const areaFilterToggle = areaFilter.getByRole('button', { name: /Gebiete auswählen/ })
    const areaFilterPanel = areaFilter.locator('.sea-area-filter__panel')
    const isLegendOpen = () => legend.evaluate(element => element.open)
    await page.setViewportSize({ width: 1180, height: 820 })
    await legendToggle.click()
    await areaFilterToggle.click()
    if (await isLegendOpen() || await areaFilterPanel.isVisible()) {
      throw new Error('A tap outside the open legend should only close the legend')
    }
    await areaFilterToggle.click()
    await legendToggle.click()
    if (await isLegendOpen() || await areaFilterPanel.isVisible()) {
      throw new Error('A tap outside the open area filter should only close the filter')
    }
    async function pressUntilOpen (control, isOpen, label) {
      await control.focus()
      for (let attempt = 0; attempt < 2 && !(await isOpen()); attempt += 1) {
        await page.keyboard.press('Enter')
        if (await isLegendOpen() && await areaFilterPanel.isVisible()) {
          throw new Error(`Legend and area filter should never be open together (${label})`)
        }
      }
      if (!(await isOpen())) {
        throw new Error(`The ${label} should open by keyboard`)
      }
    }
    await areaFilterToggle.click()
    await pressUntilOpen(legendToggle, isLegendOpen, 'legend')
    await pressUntilOpen(areaFilterToggle, () => areaFilterPanel.isVisible(), 'area filter')
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 375, height: 667 })
    await openButton.waitFor({ state: 'visible' })
    await openButton.click()
    await checkGlassButton(controls.locator('.sea-region-playback__next'))
    if (
      !(await horizon.innerText()).includes('H+36 · Lauf 12 UTC') ||
      await legend.isVisible() ||
      (await controls.locator('.sea-region-playback__ball path').getAttribute('d')) ||
      (await controls.locator('.sea-region-playback__toggle').getAttribute('aria-label')) !==
        'Animation abspielen' ||
      await grid.evaluate(element => getComputedStyle(element).display) === 'none' ||
      await grid.locator('.card:not([hidden])').count() !== 1
    ) {
      throw new Error('Reduced motion should show only the first H+36 map, paused with an empty Harvey Ball')
    }
    await controls.locator('.sea-region-playback__next').click()
    if (
      !(await horizon.innerText()).includes('H+36 · Lauf 00 UTC') ||
      !(await controls.locator('.sea-region-playback__ball path').getAttribute('d'))
    ) {
      throw new Error('The second H+36 run should advance the Harvey Ball by one quarter')
    }
    for (let index = 0; index < 3; index += 1) {
      await controls.locator('.sea-region-playback__next').click()
    }
    await checkCompactPlaybackControls(page, controls, 'boden')
    const wideHorizonStyle = await page.addStyleTag({
      content: '.boden-seewetter-page .sea-region-playback__horizon { font-size: 1.5rem !important; } .boden-seewetter-page .sea-region-playback.is-active button { font-size: 1.15rem !important; }'
    })
    try {
      await checkCompactPlaybackControls(page, controls, 'boden-wide-font')
    } finally {
      await wideHorizonStyle.evaluate(element => element.remove())
    }
    await page.setViewportSize({ width: 320, height: 900 })
    await page.waitForTimeout(300)
    if (
      !(await controls.locator('.sea-region-playback__horizon-compact').innerText()).includes('H+108 · 00 UTC') ||
      !(await controls.locator('.sea-region-playback__screenreader').textContent()).includes('H+108 · Lauf 00 UTC') ||
      await controls.getByRole('button', { name: 'Daumenkino schließen' }).count() !== 1
    ) {
      throw new Error('Compact controls should retain the run and accessible labels')
    }
    const previousButton = controls.locator('.sea-region-playback__previous')
    const previousBounds = await previousButton.boundingBox()
    if (!previousBounds || previousBounds.x > 26) {
      throw new Error('The previous button must reach the left edge-tap zone for this test')
    }
    await previousButton.tap({
      position: { x: 2, y: previousBounds.height / 2 }
    })
    if (await region.evaluate(element => element.inert) ||
        (await controls.locator('.sea-region-playback__horizon-compact').innerText()).includes('H+108 · 00 UTC')) {
      throw new Error('Tapping the previous button at the screen edge should change the map, not the page')
    }
    const closeButton = controls.getByRole('button', { name: 'Daumenkino schließen' })
    const closeBounds = await closeButton.boundingBox()
    if (!closeBounds || closeBounds.x + closeBounds.width < 294) {
      throw new Error('The playback close button must reach the right edge-tap zone for this test')
    }
    await closeButton.tap({
      position: { x: closeBounds.width - 2, y: closeBounds.height / 2 }
    })
    if (
      await grid.evaluate(element => getComputedStyle(element).display) !== 'none' ||
      await region.locator('.boden-seewetter-analysis-card').evaluate(element =>
        getComputedStyle(element).display === 'none'
      ) ||
      await region.evaluate(element => element.inert)
    ) {
      throw new Error('Closing playback at the screen edge should restore the analysis map without changing pages')
    }
    const openBounds = await openButton.boundingBox()
    if (!openBounds || openBounds.x + openBounds.width < 294) {
      throw new Error('The playback open button must reach the right edge-tap zone for this test')
    }
    await openButton.tap({
      position: { x: openBounds.width - 2, y: openBounds.height / 2 }
    })
    if (await region.evaluate(element => element.inert) ||
        !await controls.evaluate(element => element.classList.contains('is-active'))) {
      throw new Error('Opening playback at the screen edge should not change pages')
    }
    const reopenedCloseBounds = await closeButton.boundingBox()
    if (!reopenedCloseBounds) {
      throw new Error('The playback close button should be visible after reopening')
    }
    await closeButton.tap({
      position: { x: reopenedCloseBounds.width - 2, y: reopenedCloseBounds.height / 2 }
    })

    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForTimeout(600)
    const landscape = await region.evaluate(element => ({
      analysis: getComputedStyle(
        element.querySelector('.boden-seewetter-analysis-card')
      ).display,
      maps: getComputedStyle(
        element.querySelector('.boden-seewetter-grid')
      ).display,
      report: getComputedStyle(
        element.querySelector('.boden-seewetter-current')
      ).display
    }))
    if (
      landscape.analysis === 'none' ||
      landscape.maps !== 'none' ||
      landscape.report === 'none' ||
      !(await legend.isVisible())
    ) {
      throw new Error(`Landscape should show the analysis map, legend and reports: ${JSON.stringify(landscape)}`)
    }
    const landscapeScroll = await region.evaluate(element => {
      const current = element.querySelector('.boden-seewetter-current')
      const midterm = element.querySelector('.boden-seewetter-midterm')
      const height = element.clientHeight
      const contentHeight = element.scrollHeight
      element.scrollTop += current.getBoundingClientRect().top - element.getBoundingClientRect().top
      const currentVisible = current.getBoundingClientRect().top < element.getBoundingClientRect().bottom
      element.scrollTop += midterm.getBoundingClientRect().top - element.getBoundingClientRect().top
      const midtermVisible = midterm.getBoundingClientRect().top < element.getBoundingClientRect().bottom
      const scrolled = element.scrollTop > 0
      element.scrollTop = 0
      return { height, contentHeight, currentVisible, midtermVisible, scrolled }
    })
    if (
      landscapeScroll.contentHeight <= landscapeScroll.height ||
      !landscapeScroll.currentVisible ||
      !landscapeScroll.midtermVisible ||
      !landscapeScroll.scrolled
    ) {
      throw new Error(`Both reports should be reachable by scrolling in landscape: ${JSON.stringify(landscapeScroll)}`)
    }
    if (browser.browserType().name() === 'chromium') {
      await swipeUpMap(analysisCard)
      if (await region.evaluate(element => element.scrollTop) <= 0) {
        throw new Error('Swiping the unzoomed analysis map should scroll the landscape page')
      }
      await region.evaluate(element => { element.scrollTop = 0 })
      await page.waitForTimeout(100)
      const bounds = await analysisCard.boundingBox()
      await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
      await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
      if (!(await analysisCard.evaluate(element => element.classList.contains('is-inline-zoomed')))) {
        throw new Error('The landscape analysis map should zoom on double tap')
      }
      const beforePan = await analysisImage.evaluate(element => element.style.transform)
      await swipeUpMap(analysisCard)
      if (
        await region.evaluate(element => element.scrollTop) !== 0 ||
        await analysisImage.evaluate(element => element.style.transform) === beforePan
      ) {
        throw new Error('Swiping the zoomed analysis map should pan it without scrolling the page')
      }
      await analysisCard.focus()
      await page.keyboard.press('Escape')
    }
    if (await legend.evaluate(element => element.open)) {
      throw new Error('The landscape legend should initially be closed')
    }
    await legendToggle.tap()
    await page.waitForTimeout(100)
    if (!(await legend.evaluate(element => element.open))) {
      throw new Error('The landscape legend should open on tap')
    }
    await checkLegendFits()
    await legendToggle.tap()
    if (await legend.evaluate(element => element.open)) {
      throw new Error('The landscape legend should close on tap')
    }
    await page.setViewportSize({ width: 1376, height: 1032 })
    await legendToggle.click()
    const landscapeLegendText = await legendContent.innerText()
    if (!(await legendContent.isVisible()) || legendEntries.some(entry => !landscapeLegendText.includes(entry))) {
      throw new Error('The map legend should remain readable in iPad landscape')
    }
    await checkLegendFits()
    await legendToggle.click()
    await openButton.click()
    const activeLandscape = await region.evaluate(element => ({
      analysis: getComputedStyle(
        element.querySelector('.boden-seewetter-analysis-card')
      ).display,
      maps: getComputedStyle(
        element.querySelector('.boden-seewetter-grid')
      ).display,
      report: getComputedStyle(
        element.querySelector('.boden-seewetter-current')
      ).display,
      legend: getComputedStyle(
        element.querySelector('.boden-seewetter-front-legend')
      ).display
    }))
    if (
      activeLandscape.analysis !== 'none' ||
      activeLandscape.maps === 'none' ||
      activeLandscape.report === 'none' ||
      activeLandscape.legend !== 'none'
    ) {
      throw new Error(`Landscape playback should show reports and hide the analysis map legend: ${JSON.stringify(activeLandscape)}`)
    }
    const playbackScroll = await region.evaluate(element => {
      const report = element.querySelector('.boden-seewetter-current')
      element.scrollTop += report.getBoundingClientRect().top - element.getBoundingClientRect().top
      const reachable = element.scrollTop > 0 &&
        report.getBoundingClientRect().top < element.getBoundingClientRect().bottom
      element.scrollTop = 0
      return reachable
    })
    if (!playbackScroll) {
      throw new Error('Reports should remain reachable in landscape playback')
    }
    if (browser.browserType().name() === 'chromium') {
      await swipeUpMap(grid.locator('.card:not([hidden])'))
      if (await region.evaluate(element => element.scrollTop) <= 0) {
        throw new Error('Swiping the unzoomed playback map should scroll the landscape page')
      }
      await region.evaluate(element => { element.scrollTop = 0 })
      await page.waitForTimeout(100)
    }
    for (const viewport of [
      { width: 852, height: 393 },
      { width: 1376, height: 1032 }
    ]) {
      await page.setViewportSize(viewport)
      const layout = await region.evaluate(element => {
        const pageRect = element.getBoundingClientRect()
        const controls = element.querySelector('.sea-region-playback')
        const controlsRect = controls.getBoundingClientRect()
        const firstControlRect = controls
          .querySelector('.sea-region-playback__previous')
          .getBoundingClientRect()
        const lastControlRect = controls
          .querySelector('.sea-region-playback__overview')
          .getBoundingClientRect()
        const gridRect = element
          .querySelector('.boden-seewetter-grid')
          .getBoundingClientRect()
        const cardRect = element
          .querySelector('.boden-seewetter-grid .card:not([hidden])')
          .getBoundingClientRect()
        const imageStyle = getComputedStyle(
          element.querySelector('.boden-seewetter-grid .card:not([hidden]) img')
        )
        const legend = element.querySelector('.boden-seewetter-front-legend')
        return {
          controlsCenter:
            (firstControlRect.left + lastControlRect.right) / 2,
          pageCenter: (pageRect.left + pageRect.right) / 2,
          controlsBottom: controlsRect.bottom,
          gridTop: gridRect.top,
          gridHeight: gridRect.height,
          legendDisplay: getComputedStyle(legend).display,
          card: {
            centerX: (cardRect.left + cardRect.right) / 2,
            centerY: (cardRect.top + cardRect.bottom) / 2,
            height: cardRect.height
          },
          gridCenterX: (gridRect.left + gridRect.right) / 2,
          gridCenterY: (gridRect.top + gridRect.bottom) / 2,
          imageFit: imageStyle.objectFit,
          imagePosition: imageStyle.objectPosition
        }
      })
      if (
        Math.abs(layout.controlsCenter - layout.pageCenter) > 1 ||
        Math.abs(layout.card.centerX - layout.gridCenterX) > 1 ||
        Math.abs(layout.card.centerY - layout.gridCenterY) > 1 ||
        layout.gridTop < layout.controlsBottom ||
        layout.gridHeight < viewport.height * 0.75 ||
        layout.card.height < layout.gridHeight * 0.9 ||
        layout.legendDisplay !== 'none' ||
        layout.imageFit !== 'contain' ||
        layout.imagePosition !== '50% 50%'
      ) {
        throw new Error(`Landscape playback should center the map and use the available height at ${viewport.width}x${viewport.height}: ${JSON.stringify(layout)}`)
      }
    }
    await grid.locator('.card:not([hidden]) img').click()
    if (await lightbox.getAttribute('aria-hidden') !== 'true') {
      throw new Error('Bodendruck playback maps must not open in the lightbox')
    }
    await controls.locator('.sea-region-playback__overview').click()
    if (!(await legend.isVisible())) {
      throw new Error('Closing landscape playback should restore the analysis map legend')
    }
    if (await currentPanel.locator('.page-switcher-heading #pageSwitcherToggle').count() !== 1) {
      throw new Error('Closing landscape playback should return the page switcher to the report heading')
    }
    await openButton.click({ trial: true, timeout: 2000 })

    await page.setViewportSize({ width: 375, height: 667 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await openButton.click()
    if (
      (await controls.locator('.sea-region-playback__toggle').getAttribute('aria-label')) !==
      'Animation pausieren'
    ) {
      throw new Error('Playback should start automatically when reduced motion is disabled')
    }
    await page.waitForFunction(
      () =>
        document.querySelector(
          '.page[data-page="0"] .sea-region-playback__horizon-text'
        )?.textContent === 'H+36 · Lauf 00 UTC',
      null,
      { timeout: 5000 }
    )
    await page.waitForFunction(() =>
      !document.querySelector(
        '.page[data-page="0"] .boden-seewetter-grid'
      )?.classList.contains('is-sea-map-transitioning')
    )
    await controls.locator('.sea-region-playback__overview').click()
    await page.evaluate(() => localStorage.setItem('test-boden-offline', '1'))
    await page.reload()
    await currentPanel.locator('.boden-seewetter-status').waitFor()
    await midtermPanel.locator('.boden-seewetter-status').waitFor()
    if (
      !(await currentPanel.locator('.boden-seewetter-status').innerText()).startsWith('Offline · DWD: ') ||
      !(await midtermPanel.locator('.boden-seewetter-status').innerText()).startsWith('Offline · DWD: ') ||
      !(await currentPanel.innerText()).includes('Ein Hoch liegt über dem Nordatlantik.') ||
      !(await midtermPanel.innerText()).includes('Ein Hoch verlagert sich zum Atlantik.')
    ) {
      throw new Error('The new start page must restore both cached reports offline')
    }
    console.log(`Wetterlage & Seewetter playback checks passed (${browser.browserType().name()})`)
  } finally {
    await page.close()
  }
}

async function checkPlayback (browser, baseUrl, viewport, atlantic = false) {
  const page = await browser.newPage({ viewport, hasTouch: true })
  try {
    const fixtures = {
      nordsee: fs.readFileSync(
        path.join(root, 'tests', 'fixtures', 'dwd', 'regional-nordsee-forecast.html'),
        'utf8'
      ),
      ostsee: fs.readFileSync(
        path.join(root, 'tests', 'fixtures', 'dwd', 'regional-ostsee-forecast.html'),
        'utf8'
      ),
      mediterranean: fs.readFileSync(
        path.join(root, 'tests', 'fixtures', 'dwd', 'regional-mediterranean-forecast.html'),
        'utf8'
      ),
      atlantic: fs.readFileSync(
        path.join(root, 'tests', 'fixtures', 'dwd', 'streckenwetterbericht.html'),
        'utf8'
      )
    }
    const image = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmYQAAAAASUVORK5CYII=',
      'base64'
    )
    let mapRequests = 0
    await page.route('https://www.dwd.de/**', route => {
      const url = route.request().url()
      if (url.includes('streckenseewetterbericht')) {
        return route.fulfill({ contentType: 'text/html', body: fixtures.atlantic })
      }
      if (url.includes('seevorhersagenordsee')) {
        return route.fulfill({ contentType: 'text/html', body: fixtures.nordsee })
      }
      if (url.includes('seevorhersageostsee')) {
        return route.fulfill({ contentType: 'text/html', body: fixtures.ostsee })
      }
      if (url.includes('seewettermittelmeer')) {
        return route.fulfill({ contentType: 'text/html', body: fixtures.mediterranean })
      }
      if (url.includes('.png')) {
        mapRequests += 1
        return route.fulfill({ contentType: 'image/png', body: image })
      }
      return route.abort()
    })
    await page.route('https://opendata.dwd.de/**', route => route.abort())
    await page.goto(baseUrl)
    const pageIndex = atlantic ? 3 : 1
    const horizons = atlantic
      ? ['+00h', '+36h', '+60h', '+84h']
      : ['+00h', '+24h', '+48h', '+72h']
    for (let index = 0; index < pageIndex; index += 1) {
      await page.keyboard.press('ArrowRight')
    }

    const region = page.locator(`.page[data-page="${pageIndex}"]`)
    const controls = region.locator('.sea-region-playback')
    await controls.waitFor()
    const status = controls.locator('.sea-region-playback__horizon')
    const grid = region.locator(atlantic ? '.nordatlantik-grid' : '.sea-region-grid')
    const report = region.locator(atlantic ? '.nordatlantik-report' : '.sea-region-report')
    const situation = report.locator(atlantic
      ? '.nordatlantik-report__situation'
      : '.sea-region-report__situation')
    const openButton = controls.locator('.sea-region-playback__open')
    const playButton = controls.locator('.sea-region-playback__toggle')
    const closeButton = controls.locator('.sea-region-playback__overview')
    await situation.waitFor()
    await situation.evaluate(element => { element.open = true })

    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme })
      const mismatchedButtons = await controls.evaluate(element => {
        const reference = document.createElement('button')
        reference.className = 'sea-area-filter__toggle'
        document.body.appendChild(reference)
        const referenceStyle = getComputedStyle(reference)
        const properties = ['backgroundColor', 'borderTopColor', 'color']
        const mismatches = Array.from(element.querySelectorAll('button'))
          .filter(button => {
            const style = getComputedStyle(button)
            return properties.some(
              property => style[property] !== referenceStyle[property]
            )
          })
          .map(button => button.className)
        reference.remove()
        return mismatches
      })
      if (mismatchedButtons.length > 0) {
        throw new Error(
          `Playback actions do not match the area filter in ${colorScheme} mode: ${mismatchedButtons.join(', ')}`
        )
      }
    }

    if (!(await openButton.textContent()).includes('Daumenkino')) {
      throw new Error('The playback entry should be labelled Daumenkino')
    }
    if (atlantic) {
      await openButton.tap()
    } else {
      await openButton.click()
    }
    if (
      !(await status.textContent()).includes('+00h') ||
      !(await status.textContent()).includes('Karte 1 von 4') ||
      (await playButton.getAttribute('aria-label')) !== 'Animation pausieren'
    ) {
      throw new Error('Daumenkino should start playing +00h and announce position 1')
    }
    await page.waitForFunction(
      ({ pageIndex, atlantic }) => {
        const gridSelector = atlantic
          ? '.nordatlantik-grid'
          : '.sea-region-grid'
        return document
          .querySelector(`.page[data-page="${pageIndex}"] ${gridSelector}`)
          ?.classList.contains('is-sea-map-transitioning')
      },
      { pageIndex, atlantic },
      { timeout: 5000 }
    )
    if (!(await status.textContent()).includes(horizons[1])) {
      throw new Error('Automatic map changes should advance to the next horizon')
    }
    await page.waitForTimeout(350)
    if (await grid.evaluate(element =>
      element.classList.contains('is-sea-map-transitioning')
    )) {
      throw new Error('Automatic crossfade should finish')
    }
    await playButton.click()
    const playbackLabel = atlantic ? 'nordatlantik' : 'regional'
    await checkCompactPlaybackControls(page, controls, playbackLabel)
    // Simulates wider platform fonts, such as the Linux CI fallback for system-ui.
    const wideFontStyle = await page.addStyleTag({
      content: '.sea-region-playback.is-active button { font-size: 1.15rem !important; } .sea-region-playback__horizon { font-size: 1.5rem !important; }'
    })
    try {
      await checkCompactPlaybackControls(page, controls, `${playbackLabel}-wide-font`)
    } finally {
      await wideFontStyle.evaluate(element => element.remove())
    }
    if (await situation.evaluate(element => element.open)) {
      throw new Error('Opening playback should collapse the weather situation')
    }
    if (!(await report.isVisible())) {
      throw new Error('The report should remain visible in portrait playback')
    }
    const timeseries = await report.locator(
      atlantic ? '.nordatlantik-report__timeseries' : '.sea-region-report__timeseries'
    ).boundingBox()
    if (!timeseries || timeseries.height < 32) {
      throw new Error('The portrait timeseries should retain usable vertical space')
    }
    const layout = await region.evaluate(element => {
      const toolbar = element.querySelector('.sea-region-playback').getBoundingClientRect()
      const map = element.querySelector('.sea-region-grid, .nordatlantik-grid').getBoundingClientRect()
      const buttons = Array.from(
        element.querySelectorAll('.sea-region-playback.is-active button')
      ).filter(button => getComputedStyle(button).display !== 'none')
      const mapLabel = element.querySelector(
        '.card:not([hidden]) :is(.sea-region-card__label, .nordatlantik-card__label)'
      )
      return {
        toolbarBottom: toolbar.bottom,
        mapTop: map.top,
        buttons: buttons.map(button => {
          const rect = button.getBoundingClientRect()
          return { width: rect.width, height: rect.height }
        }),
        labelVisible: getComputedStyle(mapLabel).display !== 'none'
      }
    })
    if (
      layout.toolbarBottom > layout.mapTop + 1 ||
      layout.buttons.some(button => button.width < 44 || button.height < 44) ||
      layout.labelVisible
    ) {
      throw new Error(`Playback toolbar obstructs the map or touch targets: ${JSON.stringify(layout)}`)
    }

    if (atlantic && (await grid.locator('.card:not([hidden]) img').getAttribute('data-path')) !== 'na_36.png') {
      throw new Error('The +36h horizon must show the +36h Nordatlantik map')
    }

    const pausedHorizon = await status.textContent()
    const pausedBall = await controls.locator('.sea-region-playback__ball path').getAttribute('d')
    await page.waitForTimeout(2200)
    if ((await status.textContent()) !== pausedHorizon) {
      throw new Error('Pause should hold the current forecast horizon')
    }

    await controls.locator('.sea-region-playback__next').click()
    if (
      !(await status.textContent()).includes(horizons[2]) ||
      !(await status.textContent()).includes('Karte 3 von 4') ||
      (await controls.locator('.sea-region-playback__ball path').getAttribute('d')) === pausedBall
    ) {
      throw new Error('Manual next should select the next forecast horizon')
    }
    if (await grid.evaluate(element =>
      element.classList.contains('is-sea-map-transitioning')
    )) {
      throw new Error('Manual map changes should not crossfade')
    }
    if (atlantic && (await grid.locator('.card:not([hidden]) img').getAttribute('data-path')) !== 'na_60.png') {
      throw new Error('The +60h horizon must show the +60h Nordatlantik map')
    }

    await playButton.click()
    const activeCard = grid.locator('.card:not([hidden])')
    await activeCard.hover()
    await page.mouse.wheel(0, -300)
    if (
      !(await activeCard.evaluate(element => element.classList.contains('is-inline-zoomed'))) ||
      (await playButton.getAttribute('aria-label')) !== 'Animation abspielen' ||
      !(await status.textContent()).includes(horizons[2])
    ) {
      throw new Error('Zooming should pause playback and keep the horizon visible')
    }
    await activeCard.press('Escape')

    const requestsBeforeManualSwitch = mapRequests
    await controls.locator('.sea-region-playback__next').click()
    const fullBall = await controls.locator('.sea-region-playback__ball path').getAttribute('d')
    if (
      !(await status.textContent()).includes(horizons[3]) ||
      !(await status.textContent()).includes('Karte 4 von 4') ||
      fullBall === pausedBall
    ) {
      throw new Error('The fourth map should show its horizon and a full Harvey ball')
    }
    if (atlantic && (await grid.locator('.card:not([hidden]) img').getAttribute('data-path')) !== 'na_84.png') {
      throw new Error('The +84h horizon must show the +84h Nordatlantik map')
    }
    await controls.locator('.sea-region-playback__previous').click()
    if (mapRequests !== requestsBeforeManualSwitch) {
      throw new Error('Changing horizons should not fetch additional maps')
    }

    await controls.locator('.sea-region-playback__next').click()
    await playButton.click()
    await page.waitForFunction(
      pageIndex => document.querySelector(
        `.page[data-page="${pageIndex}"] .sea-region-playback__horizon-text`
      )?.textContent === '+00h',
      pageIndex,
      { timeout: 5000 }
    )
    await playButton.click()
    if (!(await status.textContent()).includes('Karte 1 von 4')) {
      throw new Error('Playback should wrap from the last map back to +00h')
    }

    await page.setViewportSize({ width: 844, height: 390 })
    if (await report.isVisible()) {
      throw new Error('The report should be hidden in landscape playback')
    }
    const landscapeMap = await grid.boundingBox()
    const landscapeControls = await controls.boundingBox()
    if (
      !landscapeMap ||
      !landscapeControls ||
      landscapeMap.height < 200 ||
      landscapeControls.y + landscapeControls.height > landscapeMap.y + 1
    ) {
      throw new Error('Landscape playback should use the available map area without obstruction')
    }
    await page.setViewportSize(viewport)
    if (!(await report.isVisible())) {
      throw new Error('The report should reappear when returning to portrait')
    }

    await closeButton.click()
    if (await grid.locator('.card:not([hidden])').count() !== 4) {
      throw new Error('Overview should restore all four forecast maps')
    }
    if (await grid.evaluate(element =>
      element.classList.contains('is-sea-map-single-view')
    )) {
      throw new Error('Overview should exit the single-map view')
    }
    if (!(await situation.evaluate(element => element.open))) {
      throw new Error('Closing playback should restore the open weather situation')
    }
    if (!(await openButton.evaluate(element => element === document.activeElement))) {
      throw new Error('Closing playback should return focus to Daumenkino')
    }

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await situation.evaluate(element => { element.open = false })
    await openButton.click()
    if (
      (await playButton.getAttribute('aria-label')) !== 'Animation abspielen' ||
      !(await status.textContent()).includes('+00h')
    ) {
      throw new Error('Reduced motion should open +00h paused')
    }
    await playButton.click()
    await page.waitForFunction(
      ({ pageIndex, horizon }) => document.querySelector(
        `.page[data-page="${pageIndex}"] .sea-region-playback__horizon-text`
      )?.textContent === horizon,
      { pageIndex, horizon: horizons[1] },
      { timeout: 5000 }
    )
    if (await grid.evaluate(element => element.classList.contains('is-sea-map-transitioning'))) {
      throw new Error('Reduced motion should suppress automatic crossfades')
    }
    await situation.evaluate(element => { element.open = true })
    await closeButton.click()
    if (await situation.evaluate(element => element.open)) {
      throw new Error('Closing playback should restore a closed weather situation')
    }

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await openButton.click()
    await page.evaluate(() => document.activeElement.blur())
    await page.keyboard.press('ArrowRight')
    if ((await playButton.getAttribute('aria-label')) !== 'Animation abspielen') {
      throw new Error('Leaving the page should pause playback immediately')
    }
    for (const index of atlantic ? [] : [2, 4, 5]) {
      const nextRegion = page.locator(`.page[data-page="${index}"]`)
      const nextOpen = nextRegion.locator('.sea-region-playback__open')
      await nextOpen.click()
      if (
        !(await nextRegion.locator('.sea-region-playback__horizon').textContent()).includes('+00h') ||
        (await nextRegion.locator('.sea-region-playback__toggle').getAttribute('aria-label')) !== 'Animation pausieren'
      ) {
        throw new Error(`Region ${index} should start playback at +00h`)
      }
      await nextRegion.locator('.sea-region-playback__overview').click()
      await page.evaluate(() => document.activeElement.blur())
      if (index < 5) {
        await page.keyboard.press('ArrowRight')
        if (index === 2) {
          await page.keyboard.press('ArrowRight')
        }
      }
    }
    console.log(`${atlantic ? 'Nordatlantik' : 'Regional'} playback checks passed (${browser.browserType().name()})`)
  } finally {
    await page.close()
  }
}

async function run () {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const baseUrl = `http://127.0.0.1:${server.address().port}/`
  const bodenSeewetterOnly = process.argv.includes('--boden-seewetter-only')
  const failures = []
  const attempt = async (name, check) => {
    try {
      await check()
    } catch (error) {
      failures.push(name)
      console.error(`FAILED ${name}\n${error.stack || error}`)
    }
  }
  try {
    for (const browserType of [chromium, webkit]) {
      const browser = await browserType.launch({ headless: true })
      const name = browserType.name()
      try {
        if (bodenSeewetterOnly) {
          await attempt(`${name} Wetterlage & Seewetter`, () => checkBodenSeewetterPlayback(browser, baseUrl))
        } else {
          await attempt(`${name} safe area portrait`, () => checkSafeArea(browser, baseUrl, { width: 390, height: 844 }, { top: 59, left: 0, right: 0 }))
          await attempt(`${name} safe area landscape`, () => checkSafeArea(browser, baseUrl, { width: 844, height: 390 }, { top: 0, left: 50, right: 50 }))
          await attempt(`${name} Wetterlage & Seewetter`, () => checkBodenSeewetterPlayback(browser, baseUrl))
          await attempt(`${name} regional playback`, () => checkPlayback(browser, baseUrl, { width: 375, height: 667 }))
          await attempt(`${name} Nordatlantik playback`, () => checkPlayback(browser, baseUrl, { width: 375, height: 667 }, true))
        }
      } finally {
        await browser.close()
      }
    }
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
  if (failures.length > 0) {
    throw new Error(`${failures.length} playback check(s) failed: ${failures.join(', ')}`)
  }
}

run().catch(error => {
  console.error(error)
  process.exitCode = 1
})
