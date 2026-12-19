const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US048_TEST_PORT || 4175)
const sponsorsUrl = 'https://github.com/sponsors/w465jt7pm9-cpu'
const expectedLabels = [
  'Wetterlage',
  'Nordsee',
  'Ostsee',
  'Nordatlantik',
  'Mittelmeer West',
  'Mittelmeer Ost',
  'Höhenwetter',
  'DWD-Quellen',
  'Land'
]

const mimeTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
}

function createServer () {
  return http.createServer((request, response) => {
    const pathname = decodeURIComponent(
      new URL(request.url, `http://${request.headers.host}`).pathname
    )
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
        'Content-Type':
          mimeTypes[path.extname(filePath)] || 'application/octet-stream'
      })
      response.end(content)
    })
  })
}

async function runBrowserChecks (browserType) {
  const browser = await browserType.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block'
  })
  const page = await context.newPage()
  const dwdRequests = []
  const githubRequests = []
  page.on('request', request => {
    if (request.url().startsWith('https://www.dwd.de/')) {
      dwdRequests.push(request.url())
    }
    if (new URL(request.url()).hostname === 'github.com') {
      githubRequests.push(request.url())
    }
  })

  try {
    await context.route(sponsorsUrl, route => route.fulfill({ body: 'GitHub Sponsors' }))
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
    assert.equal(
      await page.locator('.page[data-page-id="seewetter-texte"] .links-hint').count(),
      0,
      'The DWD sources page must not show the Safari installation tip'
    )
    assert.equal(
      await page.locator('.page[data-page-id="seewetter-texte"]').getAttribute('aria-label'),
      'DWD-Quellen'
    )
    assert.deepEqual(
      await page.locator('.page[data-page-id="seewetter-texte"] a.link-btn').allTextContents(),
      [
        'Küstenseewetterbericht für Nord- und Ostsee',
        'Aktuelle Windmeldungen – deutsche Nord- und Ostseeküste',
        'Seewettermeldungen – Nord- und Ostsee',
        'Seewettermeldungen – Mittelmeer und Ostatlantik'
      ]
    )
    assert.equal(
      await page.locator('.page[data-page-id="seewetter-texte"] .links-page__online').innerText(),
      'Externe DWD-Seiten · Internetverbindung erforderlich'
    )
    assert.equal(
      await page.locator('#dwdForecastHeading').innerText(),
      'Vorhersage'
    )
    assert.match(
      (await page.locator('#dwdForecastHeading').locator('..').locator('.links-page__description').innerText())
        .replace(/\s+/g, ' ')
        .trim(),
      /Nord- und Ostseeküste.*Küstenabschnitten.*etwa 48 Stunden.*integrierten Seegebietsberichte/s
    )
    assert.equal(
      await page.locator('#dwdObservationsHeading').innerText(),
      'Beobachtungen'
    )
    assert.match(
      (await page.locator('#dwdObservationsHeading').locator('..').locator('.links-page__description').textContent())
        .replace(/\s+/g, ' ')
        .trim(),
      /letzten drei Stunden.*stündlich aktualisiert.*Windrichtung, Mittelwind und Böen in Beaufort.*keine Vorhersage.*keine Messung am eigenen Standort/s
    )
    assert.deepEqual(
      await page.locator('.page[data-page-id="seewetter-texte"] a.link-btn').evaluateAll(links =>
        links.map(link => ({
          target: link.target,
          rel: link.rel,
          href: link.href,
          label: link.getAttribute('aria-label'),
          externalCue: getComputedStyle(link, '::after').content.includes('↗')
        }))
      ),
      [
        {
          target: '_blank',
          rel: 'noopener noreferrer',
          href: 'https://www.dwd.de/DE/leistungen/kuestenseewetterbericht/kuestenseewetterbericht.html',
          label: 'Küstenseewetterbericht für Nord- und Ostsee (öffnet in neuem Tab)',
          externalCue: true
        },
        {
          target: '_blank',
          rel: 'noopener noreferrer',
          href: 'https://www.dwd.de/DE/leistungen/windmeldungen/windmeldungen.html',
          label: 'Aktuelle Windmeldungen – deutsche Nord- und Ostseeküste (öffnet in neuem Tab)',
          externalCue: true
        },
        {
          target: '_blank',
          rel: 'noopener noreferrer',
          href: 'https://www.wettergefahren.de/wetter/seewetter/meldung_nord_ostsee.html',
          label: 'Seewettermeldungen – Nord- und Ostsee (öffnet in neuem Tab)',
          externalCue: true
        },
        {
          target: '_blank',
          rel: 'noopener noreferrer',
          href: 'https://www.wettergefahren.de/wetter/seewetter/meldung_mittelmeer_ostatlantik.html',
          label: 'Seewettermeldungen – Mittelmeer und Ostatlantik (öffnet in neuem Tab)',
          externalCue: true
        }
      ]
    )
    const support = overview.getByRole('link', {
      name: 'Projekt unterstützen auf GitHub Sponsors (öffnet in neuem Fenster)'
    })
    await toggle.waitFor({ state: 'visible' })
    assert.equal(await support.isVisible(), false)
    assert.match(
      await toggle.getAttribute('aria-label'),
      /Wetterlage & Seewetter, Seite 1 von 9/
    )
    assert.equal(await page.locator('#pageSwitcherPosition').textContent(), '1/9')

    if (browserType.name() === 'chromium') {
      const buttonWidth = await toggle.evaluate(element =>
        element.getBoundingClientRect().width
      )
      assert.ok(buttonWidth <= 88, `The page button should stay compact: ${buttonWidth}px`)
      await page.waitForTimeout(3100)
      assert.equal(await page.locator('#pageSwitcherPosition').isVisible(), true)
      assert.equal(
        await toggle.evaluate(element => element.getBoundingClientRect().width),
        buttonWidth,
        'The position must stay visible without changing the button width'
      )
    }

    await page.waitForTimeout(100)
    const floatingBounds = await toggle.boundingBox()
    assert.ok(floatingBounds.x >= 26)
    assert.ok(320 - floatingBounds.x - floatingBounds.width >= 26)
    const requestsBeforeOpen = dwdRequests.length
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    const items = overview.locator('.page-overview__item')
    assert.equal(await items.count(), 9)
    assert.deepEqual(
      await overview.locator('.page-overview__label').allTextContents(),
      expectedLabels
    )
    assert.equal(await items.nth(0).getAttribute('aria-current'), 'page')
    assert.equal(
      await items.evaluateAll(elements => elements.every(item => {
        const style = getComputedStyle(item)
        const inset = parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft)
        const itemBounds = item.getBoundingClientRect()
        const preview = item.querySelector('.page-overview__preview').getBoundingClientRect()
        return Math.abs((preview.left - itemBounds.left) - (itemBounds.right - preview.right)) <= 0.5 &&
          Math.abs(preview.left - itemBounds.left - inset) <= 0.5
      })),
      true,
      'Previews must be centred inside their thumbnail frame'
    )
    assert.equal(await items.nth(0).getAttribute('aria-disabled'), 'true')
    assert.equal(
      await items.nth(0).evaluate(item => item === document.activeElement),
      true
    )

    await page.waitForTimeout(100)
    assert.equal(
      dwdRequests.length,
      requestsBeforeOpen,
      'Opening the overview must not make DWD requests'
    )
    assert.equal(
      await items.nth(0).locator('.page-overview__preview svg').isVisible(),
      true,
      'A page without a loaded or cached image should show its fallback immediately'
    )
    assert.notEqual(
      await items.nth(4).locator('.page-overview__preview svg').innerHTML(),
      await items.nth(5).locator('.page-overview__preview svg').innerHTML(),
      'Mediterranean West and East should have distinct fallback previews'
    )

    assert.deepEqual(githubRequests, [], 'The app must not contact GitHub when loading or opening the overview')
    assert.equal(await support.getAttribute('href'), sponsorsUrl)
    assert.equal(await support.getAttribute('target'), '_blank')
    assert.equal(await support.getAttribute('rel'), 'noopener noreferrer')
    assert.equal(await support.getAttribute('aria-current'), null)
    assert.equal(await support.evaluate(link =>
      link.closest('nav').lastElementChild.contains(link) &&
      link.closest('nav').lastElementChild.previousElementSibling.matches('.page-overview__item')
    ), true)
    assert.ok((await support.boundingBox()).height >= 44)
    await items.last().focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await items.last().evaluate(item => item === document.activeElement), true)
    const feedback = overview.getByRole('button', { name: 'Feedback geben' })
    await page.keyboard.press('Tab')
    assert.equal(await feedback.evaluate(button => button === document.activeElement), true)
    await page.keyboard.press('Tab')
    assert.equal(await support.evaluate(link => link === document.activeElement), true)
    const [sponsors] = await Promise.all([
      page.waitForEvent('popup'),
      support.tap()
    ])
    await sponsors.waitForURL(sponsorsUrl)
    await sponsors.close()
    assert.equal(await overview.isVisible(), true)
    assert.equal(await page.locator('#pageSwitcherPosition').textContent(), '1/9')
    await page.keyboard.press('Escape')
    await overview.waitFor({ state: 'hidden' })
    await toggle.click()

    await page.keyboard.press('ArrowRight')
    assert.equal(await items.nth(1).evaluate(item => item === document.activeElement), true)
    await page.keyboard.press('Enter')
    await overview.waitFor({ state: 'hidden' })
    await page.waitForFunction(
      () => document.querySelector('.page[data-page="1"]')?.inert === false
    )
    await page.waitForTimeout(400)
    assert.match(await toggle.getAttribute('aria-label'), /Seegang Nordsee mit Zeitreihe, Seite 2 von 9/)
    assert.equal(await toggle.evaluate(element => element === document.activeElement), true)

    const activePage = page.locator('.page[data-page="1"]')
    await activePage.evaluate(pageElement => {
      let header = pageElement.querySelector('.sea-region-report__header')
      if (!header) {
        header = document.createElement('header')
        header.className = 'sea-region-report__header'
        header.innerHTML = '<div class="page-switcher-heading"><h2>Testbericht</h2></div>'
        pageElement.querySelector('.sea-region-report').prepend(header)
      }
      window.dispatchEvent(new Event('resize'))
    })
    assert.equal(
      await toggle.evaluate(element =>
        element.closest('.sea-region-report__header') !== null
      ),
      true,
      'The button should join an active report heading'
    )
    const headerLayout = await activePage
      .locator('.sea-region-report__header .page-switcher-heading')
      .first()
      .evaluate(row => {
        const title = row.querySelector('h2')
        const button = row.querySelector('#pageSwitcherToggle')
        return {
          titleRight: title.offsetLeft + title.offsetWidth,
          buttonLeft: button.offsetLeft,
          scrollWidth: row.scrollWidth,
          clientWidth: row.clientWidth
        }
      })
    const headerButtonBounds = await toggle.boundingBox()
    assert.ok(headerLayout.titleRight <= headerLayout.buttonLeft)
    assert.ok(headerLayout.scrollWidth <= headerLayout.clientWidth + 1)
    assert.ok(
      320 - headerButtonBounds.x - headerButtonBounds.width >= 26,
      `Header button entered edge zone: ${JSON.stringify({ headerButtonBounds, scrollX: await page.evaluate(() => window.scrollX), pageWidth: await page.evaluate(() => document.documentElement.scrollWidth) })}`
    )

    await activePage.evaluate(pageElement => {
      const header = pageElement.querySelector('.sea-region-report__header')
      const button = document.getElementById('pageSwitcherToggle')
      const headerBounds = header.getBoundingClientRect()
      const buttonBounds = button.getBoundingClientRect()
      const filter = document.createElement('div')
      filter.className = 'sea-area-filter'
      filter.style.position = 'absolute'
      filter.style.left = `${buttonBounds.left - headerBounds.left}px`
      filter.style.top = `${buttonBounds.top - headerBounds.top}px`
      filter.innerHTML = [
        '<button class="sea-area-filter__toggle" type="button" aria-expanded="true" aria-controls="test-area-panel">Gebiete auswählen</button>',
        '<div class="sea-area-filter__panel" id="test-area-panel"><button type="button">Filteroption</button></div>'
      ].join('')
      const panel = filter.querySelector('.sea-area-filter__panel')
      panel.hidden = false
      panel.style.top = '0'
      panel.style.left = '0'
      header.append(filter)
    })
    const filterPanel = activePage.locator('#test-area-panel')
    const coveredButton = await toggle.boundingBox()
    assert.equal(await toggle.isHidden(), true, 'An open area filter hides the page button')
    await toggle.evaluate(element => element.focus())
    assert.equal(await toggle.evaluate(element => element === document.activeElement), false)
    const buttonHitTarget = await page.evaluate(({ x, y }) =>
      document.elementFromPoint(x, y)?.closest('.sea-area-filter__panel') !== null,
    {
      x: coveredButton.x + coveredButton.width / 2,
      y: coveredButton.y + coveredButton.height / 2
    })
    assert.equal(buttonHitTarget, true, 'An open area filter must cover the page button')
    assert.equal(await overview.isHidden(), true)
    assert.equal(await filterPanel.isVisible(), true)
    await page.keyboard.press('Escape')
    assert.equal(await filterPanel.isHidden(), true)
    assert.equal(await toggle.isVisible(), true)
    assert.equal(
      await activePage.locator('.sea-area-filter__toggle')
        .evaluate(element => element === document.activeElement),
      true
    )

    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    await overview.waitFor({ state: 'hidden' })
    assert.equal(await toggle.evaluate(element => element === document.activeElement), true)
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await page.waitForFunction(() => {
      const button = document.querySelector('#pageSwitcherToggle').getBoundingClientRect()
      const bar = document.querySelector('#pageOverview').getBoundingClientRect()
      return button.bottom <= bar.top || button.top >= bar.bottom
    })
    await toggle.click()
    await overview.waitFor({ state: 'hidden' })
    assert.equal(await toggle.evaluate(element => element === document.activeElement), true)

    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await items.nth(6).click()
    await page.waitForFunction(
      () => document.querySelector('.page[data-page="6"]')?.inert === false
    )
    await page.waitForTimeout(400)
    assert.match(await toggle.getAttribute('aria-label'), /Höhenwetter, Seite 7 von 9/)
    assert.equal(
      await pageSwitcherIsFloating(page),
      false,
      'Upper-air page selection shares the legend toolbar instead of floating over it'
    )
    assert.equal(await toggle.evaluate(element => element.parentElement.matches('.upperair-controls')), true)
    const fallbackBounds = await toggle.boundingBox()
    assert.ok(320 - fallbackBounds.x - fallbackBounds.width >= 26)

    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    assert.equal(await items.nth(6).getAttribute('aria-current'), 'page')
    assert.equal(
      await items.nth(6).evaluate(item => item === document.activeElement),
      true
    )
    assert.equal(
      await items.nth(6).evaluate(item => {
        const nav = item.closest('.page-overview')
        const itemBounds = item.getBoundingClientRect()
        const navBounds = nav.getBoundingClientRect()
        return itemBounds.left >= navBounds.left && itemBounds.right <= navBounds.right
      }),
      true,
      'The selected page must be visible when the overview opens'
    )
    await page.keyboard.press('Escape')

    const cacheEntryCreated = await page.evaluate(async () => {
      const image = document.querySelector(
        '.page[data-page="2"] img[data-base][data-path]'
      )
      const imageUrl =
        'https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten/ostsa_00.png?t=us048-test'
      const cacheUrl = new URL(imageUrl)
      cacheUrl.searchParams.delete('t')
      const cache = await caches.open('dwd-dashboard-map-images')
      const response = await fetch('/images/icon-192.png')
      await cache.put(cacheUrl.href, await response.clone())
      image.src = imageUrl
      return image.decode().then(() => false, () => true)
    })
    assert.equal(cacheEntryCreated, true)
    const requestsBeforeCachePreview = dwdRequests.length
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await page.waitForFunction(
      () => !document.querySelectorAll('.page-overview__item canvas')[2].hidden
    )
    assert.equal(await items.nth(2).locator('.page-overview__preview svg').isVisible(), false)
    assert.equal(dwdRequests.length, requestsBeforeCachePreview)
    await page.keyboard.press('Escape')

    await page.locator('.page[data-page="0"] img[data-base][data-path]').first().evaluate(async image => {
      image.src = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="navy"/></svg>'
      )
      await image.decode()
    })
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    const firstPreview = items.nth(0).locator('canvas')
    await page.waitForFunction(
      () => !document.querySelector('.page-overview__item canvas').hidden
    )
    assert.equal(await firstPreview.isVisible(), true)
    assert.equal(await items.nth(0).locator('.page-overview__preview svg').isVisible(), false)
    await page.keyboard.press('Escape')

    await page.route('https://www.dwd.de/**/streckenseewetterbericht/**', route =>
      route.fulfill({
        contentType: 'text/html',
        path: path.join(root, 'tests', 'fixtures', 'dwd', 'streckenwetterbericht.html')
      })
    )
    await page.setViewportSize({ width: 427, height: 952 })
    await page.waitForTimeout(400)
    await toggle.click()
    await items.nth(3).click()
    const scrollHint = page.locator('#nordatlantikReport .sea-report__scroll-hint')
    await scrollHint.waitFor({ state: 'visible' })
    await toggle.click()
    await overview.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    ))
    const barBounds = await overview.boundingBox()
    const hintBounds = await scrollHint.boundingBox()
    assert.ok(
      barBounds.y + barBounds.height <= hintBounds.y,
      'The open page overview must leave the Nordatlantik time-series scroll hint visible'
    )
    await page.keyboard.press('Escape')

    await page.setViewportSize({ width: 844, height: 390 })
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await items.nth(1).click()
    await page.waitForFunction(
      () => document.querySelector('.page[data-page="1"]')?.inert === false
    )
    await page.waitForTimeout(400)
    await page.locator('.page[data-page="1"] .sea-region-playback__open').click()
    const playbackToggleBounds = await toggle.boundingBox()
    const playbackButtonBounds = await page
      .locator('.page[data-page="1"] .sea-region-playback.is-active button')
      .evaluateAll(buttons =>
        buttons.map(button => {
          const { x, y, width, height } = button.getBoundingClientRect()
          return { x, y, width, height }
        })
      )
    assert.ok(
      playbackButtonBounds.every(bounds =>
        playbackToggleBounds.x + playbackToggleBounds.width <= bounds.x ||
        bounds.x + bounds.width <= playbackToggleBounds.x ||
        playbackToggleBounds.y + playbackToggleBounds.height <= bounds.y ||
        bounds.y + bounds.height <= playbackToggleBounds.y
      ),
      'The safe-area fallback must not cover playback controls in landscape'
    )
    await page.locator('.page[data-page="1"] .sea-region-playback__overview').click()

    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await items.nth(6).click()
    await page.waitForFunction(
      () => document.querySelector('.page[data-page="6"]')?.inert === false
    )
    await page.waitForTimeout(400)
    await page.locator('.page[data-page="6"] img[data-base][data-path]').first().evaluate(async image => {
      image.src = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="navy"/></svg>'
      )
      await image.decode()
    })
    await page.locator('.page[data-page="6"] img[data-base][data-path]').first().click()
    await page.locator('#lightbox.open').waitFor({ state: 'visible' })
    assert.equal(await toggle.isVisible(), false)
    await toggle.focus()
    assert.equal(
      await toggle.evaluate(element => element === document.activeElement),
      false,
      'The page button must not receive focus while the lightbox is open'
    )
    await page.keyboard.press('Escape')
    await page.locator('#lightbox.open').waitFor({ state: 'hidden' })

    await page.setViewportSize({ width: 320, height: 568 })
    await page.waitForTimeout(400)
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await items.nth(7).click()
    await page.waitForFunction(
      () => document.querySelector('.page[data-page="7"]')?.inert === false
    )
    await page.waitForTimeout(400)
    assert.equal(await toggle.getAttribute('aria-label'), 'Seitenübersicht öffnen, DWD-Quellen, Seite 8 von 9')
    const sourceLinks = page.locator('.page[data-page="7"] a.link-btn')
    await page.locator('.links-page__footer [data-feedback-open]').focus()
    for (const link of (await sourceLinks.all()).reverse()) {
      await page.keyboard.press('Shift+Tab')
      assert.equal(await link.evaluate(element => element === document.activeElement), true)
      const bounds = await link.boundingBox()
      assert.ok(
        bounds.x >= 0 &&
        bounds.x + bounds.width <= 320 &&
        bounds.y >= 0 &&
        bounds.y + bounds.height <= 568 &&
        bounds.height >= 44,
        `The focused DWD link should be visible and touch-sized on a 320x568 viewport: ${JSON.stringify(bounds)}`
      )
    }

    console.log(`US-048 page overview checks passed (${browserType.name()})`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function pageSwitcherIsFloating (page) {
  return page.locator('#pageSwitcherHome').evaluate(home =>
    home.contains(document.getElementById('pageSwitcherToggle'))
  )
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
