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

async function checkPlayback (browser, baseUrl, viewport) {
  const page = await browser.newPage({ viewport })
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
      )
    }
    const image = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmYQAAAAASUVORK5CYII=',
      'base64'
    )
    let mapRequests = 0
    await page.route('https://www.dwd.de/**', route => {
      const url = route.request().url()
      if (url.includes('seevorhersagenordsee')) {
        return route.fulfill({ contentType: 'text/html', body: fixtures.nordsee })
      }
      if (url.includes('seevorhersageostsee')) {
        return route.fulfill({ contentType: 'text/html', body: fixtures.ostsee })
      }
      if (url.includes('seevorhersagemm')) {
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
    for (let index = 0; index < 7; index += 1) {
      await page.keyboard.press('ArrowRight')
    }

    const region = page.locator('.page[data-page="7"]')
    const controls = region.locator('.sea-region-playback')
    await controls.waitFor()
    const status = controls.locator('.sea-region-playback__horizon')
    const grid = region.locator('.sea-region-grid')
    const report = region.locator('.sea-region-report')
    const situation = report.locator('.sea-region-report__situation')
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
    await openButton.click()
    if (
      !(await status.textContent()).includes('+00h') ||
      !(await status.textContent()).includes('Karte 1 von 4') ||
      (await playButton.getAttribute('aria-label')) !== 'Animation pausieren'
    ) {
      throw new Error('Daumenkino should start playing +00h and announce position 1')
    }
    if (await situation.evaluate(element => element.open)) {
      throw new Error('Opening playback should collapse the weather situation')
    }
    if (!(await report.isVisible())) {
      throw new Error('The report should remain visible in portrait playback')
    }
    const timeseries = await report.locator('.sea-region-report__timeseries').boundingBox()
    if (!timeseries || timeseries.height < 32) {
      throw new Error('The portrait timeseries should retain usable vertical space')
    }
    const layout = await region.evaluate(element => {
      const toolbar = element.querySelector('.sea-region-playback').getBoundingClientRect()
      const map = element.querySelector('.sea-region-grid').getBoundingClientRect()
      const buttons = Array.from(
        element.querySelectorAll('.sea-region-playback.is-active button')
      ).filter(button => getComputedStyle(button).display !== 'none')
      const mapLabel = element.querySelector(
        '.sea-region-grid .card:not([hidden]) .sea-region-card__label'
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

    await page.waitForFunction(
      () =>
        document
          .querySelector('.sea-region-playback__horizon')
          ?.textContent.includes('+24h'),
      { timeout: 5000 }
    )
    if (!(await grid.evaluate(element =>
      element.classList.contains('is-sea-map-transitioning')
    ))) {
      throw new Error('Automatic map changes should crossfade')
    }

    await page.waitForTimeout(350)
    const transitioning = await grid.evaluate(element =>
      element.classList.contains('is-sea-map-transitioning')
    )
    if (transitioning) {
      throw new Error('Automatic crossfade should finish')
    }

    await playButton.click()
    const pausedHorizon = await status.textContent()
    const pausedBall = await controls.locator('.sea-region-playback__ball path').getAttribute('d')
    await page.waitForTimeout(2200)
    if ((await status.textContent()) !== pausedHorizon) {
      throw new Error('Pause should hold the current forecast horizon')
    }

    await controls.locator('.sea-region-playback__next').click()
    if (
      !(await status.textContent()).includes('+48h') ||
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

    await playButton.click()
    const activeCard = grid.locator('.card:not([hidden])')
    await activeCard.hover()
    await page.mouse.wheel(0, -300)
    if (
      !(await activeCard.evaluate(element => element.classList.contains('is-inline-zoomed'))) ||
      (await playButton.getAttribute('aria-label')) !== 'Animation abspielen' ||
      !(await status.textContent()).includes('+48h')
    ) {
      throw new Error('Zooming should pause playback and keep the horizon visible')
    }
    await activeCard.press('Escape')

    const requestsBeforeManualSwitch = mapRequests
    await controls.locator('.sea-region-playback__next').click()
    const fullBall = await controls.locator('.sea-region-playback__ball path').getAttribute('d')
    if (
      !(await status.textContent()).includes('+72h') ||
      !(await status.textContent()).includes('Karte 4 von 4') ||
      fullBall === pausedBall
    ) {
      throw new Error('The fourth map should show +72h and a full Harvey ball')
    }
    await controls.locator('.sea-region-playback__previous').click()
    if (mapRequests !== requestsBeforeManualSwitch) {
      throw new Error('Changing horizons should not fetch additional maps')
    }

    await controls.locator('.sea-region-playback__next').click()
    await playButton.click()
    await page.waitForFunction(
      () => document.querySelector('.sea-region-playback__horizon-text')?.textContent === '+00h',
      null,
      { timeout: 5000 }
    )
    await playButton.click()
    if (!(await status.textContent()).includes('Karte 1 von 4')) {
      throw new Error('Playback should wrap from +72h back to +00h')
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
      () => document.querySelector('.sea-region-playback__horizon-text')?.textContent === '+24h',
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
    for (const index of [8, 9, 10]) {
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
      if (index < 10) {
        await page.keyboard.press('ArrowRight')
      }
    }
    console.log(`Sea-map playback checks passed (${browser.browserType().name()})`)
  } finally {
    await page.close()
  }
}

async function run () {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const baseUrl = `http://127.0.0.1:${server.address().port}/`
  try {
    for (const browserType of [chromium, webkit]) {
      const browser = await browserType.launch({ headless: true })
      try {
        await checkPlayback(browser, baseUrl, { width: 375, height: 667 })
      } finally {
        await browser.close()
      }
    }
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}

run().catch(error => {
  console.error(error)
  process.exitCode = 1
})
