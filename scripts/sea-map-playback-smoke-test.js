const fs = require('fs')
const http = require('http')
const path = require('path')
const { chromium } = require('playwright')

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

async function run () {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  const browser = await chromium.launch({ headless: true })

  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 }
    })
    await page.goto(`http://127.0.0.1:${address.port}/`)
    for (let index = 0; index < 7; index += 1) {
      await page.keyboard.press('ArrowRight')
    }

    const controls = page.locator(
      '.page[data-page="7"] .sea-region-playback'
    )
    await controls.waitFor()
    const status = controls.locator('.sea-region-playback__horizon')
    const grid = page.locator('.page[data-page="7"] .sea-region-grid')
    const playButton = controls.locator('.sea-region-playback__toggle')

    if (!(await status.textContent()).includes('Kartenübersicht')) {
      throw new Error('Regional playback should start in the map overview')
    }

    await controls.locator('.sea-region-playback__open').click()
    if (!(await status.textContent()).includes('+00h')) {
      throw new Error('Single-map view should start with the +00h map')
    }

    await playButton.click()
    if (!(await status.textContent()).includes('+00h')) {
      throw new Error('Playback should start with the +00h map')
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
    await page.waitForTimeout(2200)
    if ((await status.textContent()) !== pausedHorizon) {
      throw new Error('Pause should hold the current forecast horizon')
    }

    await controls.locator('.sea-region-playback__next').click()
    if (!(await status.textContent()).includes('+48h')) {
      throw new Error('Manual next should select the next forecast horizon')
    }
    if (await grid.evaluate(element =>
      element.classList.contains('is-sea-map-transitioning')
    )) {
      throw new Error('Manual map changes should not crossfade')
    }

    await controls.locator('.sea-region-playback__overview').click()
    if (await grid.locator('.card:not([hidden])').count() !== 4) {
      throw new Error('Overview should restore all four forecast maps')
    }
    if (await grid.evaluate(element =>
      element.classList.contains('is-sea-map-single-view')
    )) {
      throw new Error('Overview should exit the single-map view')
    }

    await page.close()
    console.log('Sea-map playback browser smoke check passed')
  } finally {
    await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
}

run().catch(error => {
  console.error(error)
  process.exitCode = 1
})
