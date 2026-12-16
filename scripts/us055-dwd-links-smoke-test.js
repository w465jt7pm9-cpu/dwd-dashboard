const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US055_TEST_PORT || 4177)
const expectedLinks = [
  {
    name: 'Küstenseewetterbericht für Nord- und Ostsee',
    label: 'Küstenseewetterbericht für Nord- und Ostsee (öffnet in neuem Tab)',
    href: 'https://www.dwd.de/DE/leistungen/kuestenseewetterbericht/kuestenseewetterbericht.html'
  },
  {
    name: 'Aktuelle Windmeldungen – deutsche Nord- und Ostseeküste',
    label: 'Aktuelle Windmeldungen – deutsche Nord- und Ostseeküste (öffnet in neuem Tab)',
    href: 'https://www.dwd.de/DE/leistungen/windmeldungen/windmeldungen.html'
  },
  {
    name: 'Seewettermeldungen – Nord- und Ostsee',
    label: 'Seewettermeldungen – Nord- und Ostsee (öffnet in neuem Tab)',
    href: 'https://www.wettergefahren.de/wetter/seewetter/meldung_nord_ostsee.html'
  },
  {
    name: 'Seewettermeldungen – Mittelmeer und Ostatlantik',
    label: 'Seewettermeldungen – Mittelmeer und Ostatlantik (öffnet in neuem Tab)',
    href: 'https://www.wettergefahren.de/wetter/seewetter/meldung_mittelmeer_ostatlantik.html'
  }
]

const mimeTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
}

function createServer () {
  return http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname)
    const relativePath = pathname === '/' ? 'index.html' : pathname.slice(1)
    const filePath = path.resolve(root, relativePath)

    if (!filePath.startsWith(root + path.sep)) {
      response.writeHead(403).end()
      return
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        response.writeHead(404).end()
        return
      }
      response.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream'
      })
      response.end(content)
    })
  })
}

async function runBrowserChecks (browserType) {
  const browser = await browserType.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block'
  })
  const page = await context.newPage()
  const forecastRequests = []
  page.on('request', request => {
    if (request.url() === expectedLinks[0].href) forecastRequests.push(request.url())
  })

  try {
    await page.route('**/*', route => {
      if (new URL(route.request().url()).origin === `http://127.0.0.1:${port}`) {
        return route.continue()
      }
      return route.abort()
    })
    await page.goto(`http://127.0.0.1:${port}/index.html`, {
      waitUntil: 'domcontentloaded'
    })

    const toggle = page.locator('#pageSwitcherToggle')
    const overview = page.locator('#pageOverview')
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await overview.locator('.page-overview__item').nth(7).click()
    await page.waitForFunction(() =>
      document.querySelector('.page[data-page="7"]')?.inert === false
    )
    await page.waitForTimeout(400)

    const forecastHeading = page.locator('#dwdForecastHeading')
    assert.equal(await forecastHeading.innerText(), 'Vorhersage')
    assert.match(
      (await forecastHeading.locator('..').locator('.links-page__description').innerText())
        .replace(/\s+/g, ' ')
        .trim(),
      /Nord- und Ostseeküste.*Küstenabschnitten.*etwa 48 Stunden.*integrierten Seegebietsberichte/s
    )
    const observationsHeading = page.locator('#dwdObservationsHeading')
    assert.equal(await observationsHeading.innerText(), 'Beobachtungen')
    assert.match(
      (await observationsHeading.locator('..').locator('.links-page__description').innerText())
        .replace(/\s+/g, ' ')
        .trim(),
      /letzten drei Stunden.*stündlich aktualisiert.*keine Vorhersage/
    )
    assert.equal(forecastRequests.length, 0, 'The DWD destination must not be requested before activation')

    const links = page.locator('.page[data-page-id="seewetter-texte"] a.link-btn')
    assert.deepEqual(await links.evaluateAll(elements =>
      elements.map(link => ({
        text: link.innerText,
        label: link.getAttribute('aria-label'),
        href: link.href,
        target: link.target,
        rel: link.rel,
        externalCue: getComputedStyle(link, '::after').content.includes('↗')
      }))
    ), expectedLinks.map(link => ({
      text: link.name,
      label: link.label,
      href: link.href,
      target: '_blank',
      rel: 'noopener noreferrer',
      externalCue: true
    })))

    for (const viewport of [
      { width: 320, height: 568 },
      { width: 768, height: 1024 },
      { width: 1280, height: 900 }
    ]) {
      await page.setViewportSize(viewport)
      await page.waitForFunction(() =>
        Math.abs(document.querySelector('.page[data-page="7"]').getBoundingClientRect().left) <= 1
      )
      const bounds = await links.evaluateAll(elements => elements.map(link => {
        const rect = link.getBoundingClientRect()
        return { left: rect.left, right: rect.right, width: rect.width, height: rect.height }
      }))
      assert.ok(bounds.every(rect =>
        rect.left >= 0 && rect.right <= viewport.width &&
        rect.width >= 44 && rect.height >= 44
      ), `${browserType.name()} links remain visible and touch-sized at ${viewport.width}px: ${JSON.stringify(bounds)}`)
    }

    await page.setViewportSize({ width: 375, height: 667 })
    await page.waitForFunction(() =>
      Math.abs(document.querySelector('.page[data-page="7"]').getBoundingClientRect().left) <= 1
    )
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      links.first().click()
    ])
    await popup.waitForFunction(expected => location.href === expected, expectedLinks[0].href)
    await popup.close()
    assert.equal(
      await page.locator('.page[data-page="7"]').evaluate(element => element.inert),
      false,
      'Returning from the external destination preserves the active page'
    )
    assert.match(await toggle.getAttribute('aria-label'), /DWD-Quellen, Seite 8 von 9/)
    console.log(`US-055 DWD links passed (${browserType.name()})`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function main () {
  const server = createServer()
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve))
  try {
    await runBrowserChecks(chromium)
    await runBrowserChecks(webkit)
  } finally {
    await new Promise((resolve, reject) =>
      server.close(error => error ? reject(error) : resolve())
    )
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
