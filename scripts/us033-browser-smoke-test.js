const http = require('http')
const fs = require('fs')
const path = require('path')
const assert = require('assert/strict')
const { chromium, devices, webkit } = require('playwright')
const { runBodenAreaGroupsCheck, runRegionalAreaGroupsCheck } = require('./regional-area-groups-check')
const { runUpperAirLegendCheck } = require('./upperair-legend-check')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US033_TEST_PORT || 4173)
const weatherPreviewPath = 'weather-legend-preview'

function seaWeatherLegendFixture () {
  const hours = ['00', '04', '08', '12', '16', '20']
  const defaultWind = ['W', '6', '8']
  const exampleWinds = [defaultWind, ['VAR', '3', ''], ['VAR', '8', '9'], ['', '3', ''], ['XX', '3', ''], ['VAR', '', '']]
  const area = (name, weather, extraDays = false, winds = []) => `
    <tr><td colspan="7">${name} (54.00N 8.00E) WT: 9 C</td></tr>
    ${[...hours.map((hour, index) => ['So', hour, weather[index], winds[index]]),
      ...(extraDays ? ['Mo', 'Di'].flatMap(day => hours.map(hour => [day, hour, ''])) : [])]
      .filter(([, , code]) => code !== null)
      .map(([day, hour, code, [direction, strength, gust] = defaultWind]) => `<tr><td>${day}</td><td>${hour}</td><td>${direction}</td><td>${strength}</td><td>${gust}</td><td>2.5</td><td>${code}</td></tr>`)
      .join('')}`
  return `<h2>Streckenwetter – Beispieldaten, am 29.11.2026, 11.00 UTC</h2>
    <b>Wetterlage:</b><br>Feste Beispieldaten, kein aktueller Wetterbericht.
    <table>
      <caption>Vorhersagen von So, 29.11.2026 00 UTC</caption>
      <summary>Vorhersagen von So, 29.11.2026 00 UTC</summary>
      ${area('Beispielgebiet 1', ['', 'RAIN', 'SH', 'RAIN', 'RASN', 'SN'], true, exampleWinds)}
      ${area('Beispielgebiet 2', ['', 'DZ', 'RAIN', 'FOG', 'TS', null])}
      ${area('Beispielgebiet 3', ['TRACER', '', '', '', '', ''])}
      ${area('Beispielgebiet 4', ['', '', '', '', '', ''])}
    </table>`
}

function createSeaWeatherLegendPreview (html) {
  const fixture = JSON.stringify(seaWeatherLegendFixture()).replace(/</g, '\\u003c')
  return html
    .replace('<head>', `<head>
    <!-- Generated for a dedicated preview branch. Do not merge into production. -->
    <meta name="robots" content="noindex, nofollow" />
    <meta http-equiv="Content-Security-Policy" content="connect-src 'self'; img-src 'self' data: blob:; worker-src 'none'" />
    <script>
      ;(() => {
        const storage = new Map([['dwdLastCarouselPage', 'nordsee']])
        Object.defineProperty(window, 'localStorage', { value: {
          getItem: key => storage.get(key) ?? null,
          setItem: (key, value) => storage.set(key, String(value))
        } })
        const originalFetch = window.fetch.bind(window)
        window.fetch = (resource, options) => {
          if (typeof resource === 'string' && /^https:\\/\\/www\\.dwd\\.de\\/DE\\/leistungen\\/(seevorhersage|streckenseewetterbericht)/.test(resource)) {
            return Promise.resolve(new Response(${fixture}, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
          }
          return originalFetch(resource, options)
        }
      })()
    </script>`)
    .replace('<title>DWD Wetterkarten – Dashboard</title>', '<title>Testdaten – DWD Seewetter-Legende</title>')
    .replace('    <link rel="manifest" href="manifest.webmanifest" />\n', '')
}

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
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
    const isWeatherPreview = pathname === `/${weatherPreviewPath}`
    const relativePath = pathname === '/' || isWeatherPreview ? 'index.html' : pathname.slice(1)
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
      response.end(isWeatherPreview ? createSeaWeatherLegendPreview(content.toString('utf8')) : content)
    })
  })
}

async function navigateToRegionalPage (page, pageIndex, pagePath = 'index.html') {
  await page.goto(`http://127.0.0.1:${port}/${pagePath}`, {
    waitUntil: 'domcontentloaded'
  })
  await page.waitForTimeout(750)
  const activeIndex = await page.locator('.page').evaluateAll(elements =>
    Number(elements.find(element => !element.inert)?.dataset.page)
  )
  const pageCount = await page.locator('.page').count()
  const steps = (pageIndex - activeIndex + pageCount) % pageCount
  for (let index = 0; index < steps; index += 1) {
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(80)
  }
  await page.waitForTimeout(250)
}

async function navigateToNordsee (page) {
  await navigateToRegionalPage(page, 1)
}

async function runSeaWeatherColorsCheck (browser, deviceOptions = {}) {
  const fixture = fs.readFileSync(
    path.join(root, 'tests', 'fixtures', 'dwd', 'regional-ostsee-forecast.html'),
    'utf8'
  )
    .replace('Ein Hoch &uuml;ber der Ukraine wandert unter Abschw&auml;chung nach Ungarn.', 'Gewitterböen und starker Wind.')
    .replace('<td> &#160;</td>', '<td>TS</td>')
    .replace('<td>RAIN</td>', '<td>FOG</td>')
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    serviceWorkers: 'block',
    ...deviceOptions
  })
  const page = await context.newPage()
  try {
    await page.route('https://**', route => route.abort())
    await page.route('https://www.dwd.de/**', route =>
      route.request().url().includes('seevorhersage')
        ? route.fulfill({ contentType: 'text/html', body: fixture })
        : route.abort()
    )
    await navigateToNordsee(page)
    const report = page.locator('#regionalSeaReport-nordsee')
    const thunder = report.locator('.ostsee-ts-weather--thunderstorm').first()
    const fog = report.locator('.ostsee-ts-weather--visibility').first()
    const text = report.locator('.weatherlage-thunderstorm').first()
    await thunder.waitFor({ state: 'attached' })
    await fog.waitFor({ state: 'attached' })
    await text.waitFor({ state: 'attached' })
    assert.equal(await thunder.getAttribute('aria-label'), 'Gewitterwarnung')
    assert.equal(await thunder.getAttribute('role'), 'img')
    const thunderIcon = thunder.locator('svg.ostsee-ts-thunder-icon')
    assert.equal(await thunderIcon.getAttribute('aria-hidden'), 'true')
    assert.equal(await thunderIcon.getAttribute('focusable'), 'false')
    assert.equal(await thunderIcon.locator('path').count(), 4)
    assert.ok(await thunderIcon.isVisible(), 'The thunderstorm icon should be visible')
    assert.equal(await fog.getAttribute('aria-label'), 'Nebel')
    assert.equal(await report.locator('.ostsee-ts-tide-segment').count(), 2)

    await page.evaluate(() => {
      const sample = document.createElement('div')
      sample.id = 'test-tide-colors'
      for (const phase of ['spring', 'mid', 'neap', 'unknown']) {
        const segment = document.createElement('span')
        segment.className = `ostsee-ts-tide-segment ostsee-ts-tide--${phase}`
        sample.append(segment)
      }
      document.body.append(sample)
    })
    const expected = {
      light: {
        spring: ['rgb(216, 230, 207)', 'rgb(20, 37, 26)'],
        mid: ['rgb(166, 190, 161)', 'rgb(20, 37, 26)'],
        neap: ['rgb(69, 101, 81)', 'rgb(243, 249, 243)']
      },
      dark: {
        spring: ['rgb(54, 89, 64)', 'rgb(243, 249, 243)'],
        mid: ['rgb(183, 200, 172)', 'rgb(20, 37, 26)'],
        neap: ['rgb(117, 145, 124)', 'rgb(20, 37, 26)']
      }
    }
    const contrast = (background, foreground) => {
      const luminance = value => {
        const rgb = value.match(/\d+/g).slice(0, 3).map(Number)
          .map(channel => channel / 255)
          .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
        return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
      }
      const values = [luminance(background), luminance(foreground)].sort((a, b) => b - a)
      return (values[0] + 0.05) / (values[1] + 0.05)
    }
    const colors = locator => locator.evaluate(element => {
      const style = getComputedStyle(element)
      return [style.backgroundColor, style.color]
    })
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, scheme === 'light' ? 'day' : 'night')
      for (const phase of ['spring', 'mid', 'neap']) {
        const actual = await colors(page.locator(`#test-tide-colors .ostsee-ts-tide--${phase}`))
        assert.deepEqual(actual, expected[scheme][phase], `${scheme}: ${phase}`)
        assert.ok(contrast(...actual) >= 4.5, `${scheme}: ${phase} must have 4.5:1 contrast`)
      }
      const thunderColors = await colors(thunder)
      const textColors = await colors(text)
      assert.deepEqual(thunderColors, ['rgb(215, 184, 255)', 'rgb(36, 19, 54)'])
      assert.deepEqual(textColors, ['rgb(215, 184, 255)', 'rgb(0, 18, 29)'])
      assert.ok(contrast(...thunderColors) >= 4.5)
      assert.ok(contrast(...textColors) >= 4.5)
      const strokeColors = await thunderIcon.locator('path').evaluateAll(paths =>
        paths.map(path => getComputedStyle(path).stroke)
      )
      assert.deepEqual(strokeColors, Array(4).fill('rgb(36, 19, 54)'))
      assert.ok(strokeColors.every(stroke => contrast(thunderColors[0], stroke) >= 4.5))
      assert.equal(await thunder.evaluate(element => getComputedStyle(element).boxShadow), 'none')
      assert.equal((await colors(fog))[0], 'rgba(166, 28, 28, 0.95)')
      assert.match(
        await page.locator('#test-tide-colors .ostsee-ts-tide--unknown').evaluate(element => getComputedStyle(element).backgroundImage),
        /repeating-linear-gradient/
      )
    }
    console.log(`Sea weather colors passed (${browser.browserType().name()})`)
  } finally {
    await context.close()
  }
}

async function runSeaWeatherLegendCheck (browser, deviceOptions = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block',
    ...deviceOptions
  })
  const page = await context.newPage()
  try {
    await page.route('https://**', route => route.abort())
    await navigateToRegionalPage(page, 1, weatherPreviewPath)
    const activeReport = () => page.locator('.page:not([inert])').locator('.sea-region-report, .nordatlantik-report')
    const weatherRows = report => report.locator('tbody tr').filter({
      has: page.getByRole('rowheader', { name: '☀', exact: true })
    })
    async function checkWeatherExamples (report) {
      const rows = weatherRows(report)
      await rows.first().waitFor({ state: 'attached' })
      const cellLabels = row => row.locator('td').evaluateAll(cells =>
        cells.slice(0, 6).map(cell => cell.querySelector('[role=img]')?.getAttribute('aria-label') ?? cell.textContent)
      )
      assert.deepEqual(await cellLabels(rows.nth(0)), ['Keine Wetterangabe', 'Regen', 'Regenschauer', 'Regen', 'Schneeregen', 'Schnee'])
      assert.deepEqual(await cellLabels(rows.nth(1)), ['Keine Wetterangabe', 'Nieselregen', 'Regen', 'Nebel', 'Gewitterwarnung', 'Kein Datensatz'])
      assert.equal(await rows.nth(2).locator('td').first().innerText(), 'TRACER')
      assert.equal(await rows.nth(2).locator('td').first().locator('svg').count(), 0)
      assert.equal(await rows.locator('[tabindex]').count(), 0)
      assert.match(await rows.nth(0).getByRole('cell').first().ariaSnapshot(), /img "Keine Wetterangabe"/)
      assert.match(await rows.nth(1).getByRole('cell').nth(5).ariaSnapshot(), /Kein Datensatz/)
      assert.equal(await rows.nth(1).locator('td').nth(5).locator('svg').count(), 0)
      assert.deepEqual((await report.locator('thead tr').first().locator('th > span:first-child').allTextContents()).slice(0, 6),
        ['So 00', 'So 04', 'So 08', 'So 12', 'So 16', 'So 20'])
    }

    async function checkWindExamples (report) {
      const cells = report.locator('.ostsee-ts-wind-row').first().getByRole('cell')
      assert.deepEqual((await cells.allTextContents()).slice(0, 6).map(text => text.trim()),
        ['→6', 'VAR 3', 'VAR 8', '•3', '•3', 'VAR'])
      for (const [index, strength] of [[1, '3'], [2, '8'], [5, '']]) {
        const cell = cells.nth(index)
        const label = strength ? `Windrichtung wechselnd, ${strength} Beaufort` : 'Windrichtung wechselnd'
        assert.equal(await cell.getByRole('img', { name: label, exact: true }).count(), 1)
        assert.ok(await cell.locator('.ostsee-ts-dir').evaluate(element => {
          const bounds = element.closest('td').getBoundingClientRect()
          const wind = element.parentElement.getBoundingClientRect()
          return wind.left >= bounds.left && wind.right <= bounds.right
        }), 'VAR and its wind strength fit inside the same cell')
        assert.ok(await cell.locator('.ostsee-ts-dir').evaluate(element =>
          getComputedStyle(element).color === getComputedStyle(element.closest('td')).color
        ), 'VAR has no warning accent of its own')
      }
      assert.equal(await cells.nth(1).locator('.weatherlage-bft').count(), 0)
      assert.equal(await cells.nth(2).locator('.weatherlage-bft--storm').innerText(), '8')
      assert.equal(await report.locator('.ostsee-ts-gust-row').first().getByRole('cell').nth(2).innerText(), 'B9')
    }

    const report = activeReport()
    const toggle = report.getByRole('button', { name: 'Legende', exact: true })
    const panel = report.locator('.sea-weather-legend')
    const wrap = report.locator('.ostsee-ts-wrap')
    const close = panel.getByRole('button', { name: 'Legende schließen', exact: true })
    const body = panel.getByRole('region', { name: 'Legendeninhalt' })
    await checkWeatherExamples(report)
    const ordinary = weatherRows(report).locator('.ostsee-ts-weather:not([class*="--"]) svg')
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, scheme === 'light' ? 'day' : 'night')
      await checkWindExamples(report)
      assert.ok(await ordinary.evaluateAll(icons => icons.length > 0 && icons.every(icon => {
        const badge = getComputedStyle(icon.parentElement)
        const cellColor = getComputedStyle(icon.closest('td')).color
        return getComputedStyle(icon).fill === cellColor && badge.backgroundColor === 'rgba(0, 0, 0, 0)' && badge.boxShadow === 'none'
      })))
    }

    async function checkLegend (sideBySide, mustScroll = false) {
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
      assert.equal(await panel.isVisible(), false)
      assert.equal(await toggle.getAttribute('aria-controls'), await panel.getAttribute('id'))
      const buttons = await report.evaluate(element => {
        const filter = element.querySelector('.sea-area-filter__toggle').getBoundingClientRect()
        const legend = element.querySelector('.sea-weather-legend-button').getBoundingClientRect()
        return {
          aligned: filter.right <= legend.left && Math.abs(filter.top - legend.top) < 1,
          heights: [filter.height, legend.height]
        }
      })
      assert.ok(Math.abs(buttons.heights[0] - buttons.heights[1]) < 1, `Buttons must match in height: ${buttons.heights}`)
      assert.ok(buttons.aligned, 'Legend button must be to the right of the area selector')
      if (deviceOptions.hasTouch) {
        assert.ok(buttons.heights.every(height => height >= 44), 'Both touch targets must be at least 44 px high')
      }

      const scrollPosition = () => wrap.evaluate(element => [element.scrollLeft, element.scrollTop])
      await wrap.evaluate(element => element.scrollTo(64, 55))
      const before = await scrollPosition()
      assert.ok(before.every(offset => offset > 0))
      const touchOrClick = button => deviceOptions.hasTouch ? button.tap() : button.click()
      if (deviceOptions.hasTouch) await toggle.tap()
      else {
        await toggle.focus()
        await page.keyboard.press('Enter')
      }
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
      assert.equal(
        await body.evaluate(element => getComputedStyle(element).fontSize),
        await wrap.locator('.ostsee-ts-table').evaluate(element => getComputedStyle(element).fontSize)
      )
      assert.equal(await close.evaluate(element => element === document.activeElement), true)
      assert.equal(await close.innerText(), '×')
      if (deviceOptions.hasTouch) {
        const { width, height } = await close.boundingBox()
        assert.ok(width >= 44 && height >= 44, 'The close icon must have a 44 × 44 px touch target')
      }
      assert.deepEqual(await body.getByRole('listitem').allTextContents(), [
        'Regen', 'Regenschauer', 'Nieselregen', 'Schnee', 'Schneeregen', '⚠Nebel',
        'Gewitterwarnung', 'Keine Angabe'
      ])
      assert.deepEqual(await body.evaluate(element => Array.from(element.children, child =>
        child.matches('.sea-weather-legend__wind-grid')
          ? 'wind'
          : child.matches('.sea-weather-legend__beaufort')
            ? 'beaufort'
            : child.tagName.toLowerCase()
      )), ['wind', 'beaufort', 'ul', 'section'])
      const climate = body.locator('.sea-weather-legend__climate')
      assert.equal(await climate.getByRole('heading', { name: 'Wassertemperatur und Klimamittel' }).count(), 1)
      assert.match(await climate.innerText(), /↑ wärmer, ↓ kühler.*gesamten Monat des DWD-Berichts \(1991–2020\)/)
      const source = climate.getByRole('link', { name: /Copernicus/ })
      assert.equal(await source.getAttribute('href'),
        'https://data.marine.copernicus.eu/product/SST_GLO_SST_L4_REP_OBSERVATIONS_010_024/description')
      const beaufortExplanation = body.locator('.sea-weather-legend__beaufort')
      assert.equal((await beaufortExplanation.evaluate(element => element.textContent)).replace(/\s+/g, ' ').trim(),
        '6–7 Starkwind ab 8 Sturmwarnung')
      const windGrid = body.locator('.sea-weather-legend__wind-grid')
      const thresholdGrid = beaufortExplanation.locator('.sea-weather-legend__thresholds')
      const columnCount = element => element.evaluate(node =>
        getComputedStyle(node).gridTemplateColumns.trim().split(/\s+/).length
      )
      assert.equal(await columnCount(windGrid), 2)
      assert.equal(await columnCount(thresholdGrid), 2)
      const legendColors = await beaufortExplanation.locator('.weatherlage-bft').evaluateAll(elements =>
        elements.map(element => {
          const style = getComputedStyle(element)
          return [style.backgroundColor, style.color]
        })
      )
      const tableColors = await wrap.evaluate(element =>
        ['strong', 'storm'].map(severity => {
          const style = getComputedStyle(element.querySelector(`.weatherlage-bft--${severity}`))
          return [style.backgroundColor, style.color]
        })
      )
      assert.deepEqual(legendColors, tableColors)
      const windRows = body.locator('.sea-weather-legend__wind')
      const wind = windRows.first()
      const variableWind = windRows.nth(1)
      const weatherSymbols = body.locator('.sea-weather-legend__weather')
      assert.deepEqual(await Promise.all([
        panel.locator('.sea-weather-legend__heading').evaluate(element => getComputedStyle(element).borderBottomStyle),
        windGrid.evaluate(element => getComputedStyle(element).borderTopStyle),
        beaufortExplanation.evaluate(element => getComputedStyle(element).borderTopStyle),
        weatherSymbols.evaluate(element => getComputedStyle(element).borderTopStyle)
      ]), ['solid', 'none', 'solid', 'solid'])
      const variableExplanation = variableWind.getByText('Windrichtung wechselnd.', { exact: true })
      assert.ok(await variableExplanation.isVisible())
      assert.equal(await wind.locator('strong').innerText(), 'Westwind')
      const explanation = wind.getByText('Kommt aus Westen und weht nach Osten.', { exact: true })
      assert.ok(await explanation.isVisible())
      const arrowAppearance = arrow => arrow.evaluate(element => {
        const { fontFamily, fontSize, fontWeight, letterSpacing } = getComputedStyle(element)
        return [element.textContent, fontFamily, fontSize, fontWeight, letterSpacing]
      })
      const tableArrow = wrap.locator('.ostsee-ts-wind-row .ostsee-ts-dir').first()
      assert.deepEqual(await arrowAppearance(wind.locator('.ostsee-ts-dir')), await arrowAppearance(tableArrow))
      const tableVar = wrap.locator('.ostsee-ts-wind-row .ostsee-ts-dir').nth(1)
      assert.deepEqual(await arrowAppearance(variableWind.locator('.ostsee-ts-dir')), await arrowAppearance(tableVar))
      const legendRainIcon = body.locator('.sea-weather-legend__symbol .ostsee-ts-weather-icon').first()
      const tableRainIcon = weatherRows(report).nth(0).locator('td').nth(1).locator('.ostsee-ts-weather-icon')
      const iconSize = async icon => {
        const { width, height } = await icon.boundingBox()
        return [width, height]
      }
      assert.deepEqual(await iconSize(legendRainIcon), await iconSize(tableRainIcon))
      const legendThunderIcon = body.locator('.sea-weather-legend__symbol .ostsee-ts-thunder-icon')
      const tableThunderIcon = weatherRows(report).nth(1).locator('td').nth(4).locator('.ostsee-ts-thunder-icon')
      assert.deepEqual(await iconSize(legendThunderIcon), await iconSize(tableThunderIcon))
      const panelBox = await panel.boundingBox()
      const tableBox = await wrap.boundingBox()
      assert.equal(await panel.evaluate(element => element.closest('.has-side-legend') !== null), sideBySide)
      if (sideBySide) {
        assert.ok(panelBox.x >= tableBox.x + tableBox.width && Math.abs(panelBox.y - tableBox.y) < 2)
        assert.ok(tableBox.width >= 600)
      }
      const viewport = await page.evaluate(() => ({
        width: innerWidth, height: innerHeight, documentWidth: document.documentElement.scrollWidth
      }))
      assert.ok(panelBox.x >= 0 && panelBox.y >= 0 && panelBox.x + panelBox.width <= viewport.width &&
        panelBox.y + panelBox.height <= viewport.height && viewport.documentWidth <= viewport.width,
      `Legend must fit the visible viewport: ${JSON.stringify({ panelBox, viewport })}`)
      const closeBefore = await close.boundingBox()
      const scrolled = await body.evaluate(element => {
        element.scrollTop = element.scrollHeight
        return element.scrollTop
      })
      if (mustScroll) assert.ok(scrolled > 0, 'Short landscape must scroll inside the legend')
      const bodyBox = await body.boundingBox()
      const sourceBox = await source.boundingBox()
      assert.ok(sourceBox.y >= bodyBox.y - 1 && sourceBox.y + sourceBox.height <= bodyBox.y + bodyBox.height + 1,
        'The Copernicus link is reachable inside the legend')
      const windBox = await wind.boundingBox()
      assert.ok(windBox.y + windBox.height <= bodyBox.y + bodyBox.height + 1)
      const variableWindBox = await variableWind.boundingBox()
      assert.ok(variableWindBox.y + variableWindBox.height <= bodyBox.y + bodyBox.height + 1)
      const titleBox = await wind.locator('strong').boundingBox()
      const arrowBox = await wind.locator('.ostsee-ts-dir').boundingBox()
      assert.ok(arrowBox.x + arrowBox.width <= titleBox.x)
      const windHeadingBox = await wind.locator('.sea-weather-legend__wind-heading').boundingBox()
      const explanationBox = await explanation.boundingBox()
      assert.ok(explanationBox.y >= windHeadingBox.y + windHeadingBox.height &&
        Math.abs(explanationBox.x - windBox.x) < 1)
      const variableExplanationBox = await variableExplanation.boundingBox()
      assert.ok(variableWindBox.x > windBox.x, 'Westwind and VAR explanations occupy separate columns')
      const variableHeadingBox = await variableWind.locator('.sea-weather-legend__wind-heading').boundingBox()
      assert.ok(variableExplanationBox.y >= variableHeadingBox.y + variableHeadingBox.height &&
        Math.abs(variableExplanationBox.x - variableWindBox.x) < 1)
      const arrowColumn = await wind.locator('.sea-weather-legend__symbol').boundingBox()
      const varColumn = await variableWind.locator('.sea-weather-legend__symbol').boundingBox()
      assert.ok(Math.abs(arrowColumn.x - windBox.x) < 1 && Math.abs(varColumn.x - variableWindBox.x) < 1)
      assert.ok(Math.abs(arrowColumn.width - varColumn.width) < 1)
      assert.deepEqual(await close.boundingBox(), closeBefore, 'Close stays visible while the legend scrolls')

      await page.keyboard.press('Escape')
      assert.equal(await toggle.evaluate(element => element === document.activeElement), true)
      assert.equal(await panel.isVisible(), false)
      assert.deepEqual(await scrollPosition(), before)
      await touchOrClick(toggle)
      await touchOrClick(close)
      assert.equal(await panel.isVisible(), false)
      assert.deepEqual(await scrollPosition(), before)
      await touchOrClick(toggle)
      await touchOrClick(toggle)
      assert.equal(await panel.isVisible(), false)
      assert.deepEqual(await scrollPosition(), before)

      if (sideBySide) {
        for (const dismiss of [() => close.click(), () => toggle.click(), () => page.keyboard.press('Escape')]) {
          await wrap.evaluate(element => element.scrollTo(64, 55))
          const beforeOpen = await scrollPosition()
          await toggle.click()
          await wrap.evaluate(element => element.scrollTo(20, 12))
          const beforeClose = await scrollPosition()
          assert.ok(beforeClose.every((offset, axis) => offset !== beforeOpen[axis]))
          await dismiss()
          assert.equal(await panel.isVisible(), false)
          assert.deepEqual(await scrollPosition(), beforeClose, 'Keep the position reached while the legend was open')
        }
      }
    }

    await checkLegend(!deviceOptions.hasTouch)
    if (deviceOptions.hasTouch) {
      await page.setViewportSize({ width: 844, height: 390 })
      await page.waitForFunction(() => innerWidth === 844 && matchMedia('(orientation: landscape)').matches)
      await checkLegend(false)
      await page.setViewportSize({ width: 844, height: 320 })
      await page.waitForFunction(() => innerHeight === 320)
      await checkLegend(false, true)
    }
    for (const key of ['ostsee', 'nordatlantik', 'mittelmeer-west', 'mittelmeer-ost']) {
      await page.evaluate(() => document.activeElement.blur())
      await page.keyboard.press('ArrowRight')
      await page.locator(`.page[data-page-id="${key}"]:not([inert])`).waitFor()
      await checkWeatherExamples(activeReport())
      await checkWindExamples(activeReport())
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    }
    console.log(`Sea weather legend passed (${browser.browserType().name()})`)
  } finally {
    await context.close()
  }
}

async function assertRegionalMapsAreUncropped (page, pageIndex) {
  const imageStyles = await page
    .locator(
      `.page[data-page="${pageIndex}"] .nordatlantik-grid .card img, ` +
        `.page[data-page="${pageIndex}"] .sea-region-grid .card img`
    )
    .evaluateAll(images =>
      images.map(image => {
        const style = getComputedStyle(image)
        return {
          objectFit: style.objectFit,
          objectPosition: style.objectPosition
        }
      })
    )
  if (
    imageStyles.length !== 4 ||
    imageStyles.some(
      style =>
        style.objectFit !== 'contain' ||
        style.objectPosition !== '50% 50%'
    )
  ) {
    throw new Error(
      `Regional sea page ${pageIndex} map images are cropped: ${JSON.stringify(imageStyles)}`
    )
  }
}

function seaCard (page, pageIndex) {
  return page.locator(
    `.page[data-page="${pageIndex}"] .nordatlantik-grid .card, ` +
      `.page[data-page="${pageIndex}"] .sea-region-grid .card`
  ).first()
}

function seaCardHorizon (card) {
  return card.locator(
    '.nordatlantik-card__label, .sea-region-card__label'
  )
}

function nordseeCard (page) {
  return seaCard(page, 1)
}

async function runCarouselNavigationCheck (browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  try {
    await page.route('https://**', route => route.abort())
    await page.goto(`http://127.0.0.1:${port}/index.html`)
    const labels = [
      'Wetterlage & Seewetter', 'Seegang Nordsee mit Zeitreihe',
      'Seegang Ostsee mit Zeitreihe', 'Seegang Nordatlantik',
      'Seegang Mittelmeer West mit Zeitreihe', 'Seegang Mittelmeer Ost mit Zeitreihe',
      'Höhenwetter', 'DWD-Quellen', 'Land'
    ]
    const checkPage = async index => {
      const state = await page.locator('.page').evaluateAll(elements => ({
        labels: elements.map(element => element.getAttribute('aria-label')),
        active: elements.filter(element => !element.inert).map(element => Number(element.dataset.page)),
        transform: document.getElementById('carousel').style.transform
      }))
      if (JSON.stringify(state.labels) !== JSON.stringify(labels) ||
          state.active.length !== 1 || state.active[0] !== index ||
          state.transform !== `translateX(${-index * 100}vw)`) {
        throw new Error(`Unexpected carousel page ${index}: ${JSON.stringify(state)}`)
      }
    }
    for (let index = 0; index < labels.length; index += 1) {
      await checkPage(index)
      await page.keyboard.press('ArrowRight')
    }
    await checkPage(0)
    await page.keyboard.press('ArrowLeft')
    await checkPage(labels.length - 1)
  } finally {
    await page.close()
  }
}

async function runLastCarouselPageCheck (browser) {
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  const url = `http://127.0.0.1:${port}/index.html`
  const storageKey = 'dwdLastCarouselPage'
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  const appScript = '<script src="js/app.js"></script>'
  const inject = script => html.replace(appScript, `<script>${script}</script>${appScript}`)
  try {
    await context.route('https://**', route => route.abort())
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'onLine', {
        get: () => localStorage.getItem('test-us041-offline') !== '1'
      })
    })
    const activePage = () => page.locator('.page').evaluateAll(elements => {
      const active = elements.filter(element => !element.inert)
      return active.length === 1 ? active[0].dataset.pageId : null
    })
    let releaseImage
    const imageReady = new Promise(resolve => { releaseImage = resolve })
    await page.route('**/us041-delayed-image.png', async route => {
      await imageReady
      await route.fulfill({ status: 204 })
    }, { times: 1 })
    await page.route('**/index.html', route => route.fulfill({
      contentType: 'text/html',
      body: html.replace(appScript, `<img src="us041-delayed-image.png" alt="">${appScript}`)
    }), { times: 1 })
    try {
      await Promise.all([
        page.waitForRequest('**/us041-delayed-image.png'),
        page.goto(url, { waitUntil: 'domcontentloaded' })
      ])
      if (await page.evaluate(() => document.readyState) === 'complete' ||
          await activePage() !== 'boden-seewetter') {
        throw new Error('Carousel initialization should not depend on unrelated resources finishing')
      }
    } finally {
      releaseImage()
    }
    const pageIds = await page.locator('.page').evaluateAll(elements =>
      elements.map(element => element.dataset.pageId)
    )
    if (pageIds.some(id => !id) || new Set(pageIds).size !== pageIds.length) {
      throw new Error('Every carousel page must have a unique stable ID')
    }
    if (await activePage() !== 'boden-seewetter') {
      throw new Error('A new browser should start on Wetterlage & Seewetter')
    }
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    if (await page.evaluate(key => localStorage.getItem(key), storageKey) !== 'ostsee') {
      throw new Error('Page navigation should persist the stable page ID')
    }
    let releaseScript
    let notifyScriptRequest
    const scriptRequested = new Promise(resolve => { notifyScriptRequest = resolve })
    await page.route('**/js/app.js', async route => {
      await new Promise(resolve => {
        releaseScript = resolve
        notifyScriptRequest()
      })
      await route.continue()
    })
    const reload = page.reload({ waitUntil: 'domcontentloaded' })
    try {
      await scriptRequested
      const opacity = await page.locator('#carousel').evaluate(element => getComputedStyle(element).opacity)
      if (opacity !== '0') {
        throw new Error('The previous start page must not be visible while restoring')
      }
    } finally {
      releaseScript()
      await reload
      await page.unroute('**/js/app.js')
    }
    if (await activePage() !== 'ostsee' ||
        await page.locator('#carousel').evaluate(element => getComputedStyle(element).opacity) !== '1' ||
        !await page.locator('[data-page-id="ostsee"]').evaluate(
          element => Math.abs(element.getBoundingClientRect().left) < 1
        )) {
      throw new Error('Reload should reveal the restored page directly')
    }
    const reopened = await context.newPage()
    await reopened.goto(url, { waitUntil: 'domcontentloaded' })
    if (await reopened.locator('.page:not([inert])').getAttribute('data-page-id') !== 'ostsee') {
      throw new Error('A new app window should restore the saved page')
    }
    await reopened.close()
    await page.evaluate(() => localStorage.setItem('test-us041-offline', '1'))
    await page.reload({ waitUntil: 'domcontentloaded' })
    if (await activePage() !== 'ostsee') {
      throw new Error('Offline startup should restore the saved page')
    }
    await page.evaluate(() => {
      localStorage.removeItem('test-us041-offline')
      localStorage.setItem('dwdLastCarouselPage', 'removed-page')
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    if (await activePage() !== 'boden-seewetter') {
      throw new Error('A removed or invalid page should fall back to the start page')
    }
    await page.route('**/index.html', route => route.fulfill({
      contentType: 'text/html',
      body: inject(`
        const page = document.querySelector('[data-page-id="ostsee"]')
        page.hidden = true
      `)
    }))
    await page.evaluate(key => localStorage.setItem(key, 'ostsee'), storageKey)
    await page.reload({ waitUntil: 'domcontentloaded' })
    if (await activePage() !== 'boden-seewetter') {
      throw new Error('A hidden page should fall back to the start page')
    }
    await page.unroute('**/index.html')
    await page.route('**/index.html', route => route.fulfill({
      contentType: 'text/html',
      body: inject(`
        const height = document.querySelector('[data-page-id="hoehenwetter"]')
        const land = document.querySelector('[data-page-id="land"]')
        const marker = document.createComment('page position')
        height.before(marker)
        land.before(height)
        marker.replaceWith(land)
        land.dataset.page = '6'
        height.dataset.page = '8'
      `)
    }))
    await page.evaluate(key => localStorage.setItem(key, 'land'), storageKey)
    await page.reload({ waitUntil: 'domcontentloaded' })
    if (await activePage() !== 'land' ||
        await page.locator('#carousel').evaluate(element => element.style.transform) !== 'translateX(-600vw)') {
      throw new Error('Restoration should follow the stable ID after pages are reordered')
    }
    await page.unroute('**/index.html')
  } finally {
    await context.close()
  }

  const blockedContext = await browser.newContext({ serviceWorkers: 'block' })
  const blockedPage = await blockedContext.newPage()
  try {
    await blockedContext.route('https://**', route => route.abort())
    await blockedPage.addInitScript(() => {
      const get = Storage.prototype.getItem
      const set = Storage.prototype.setItem
      Storage.prototype.getItem = function (key) {
        if (key === 'dwdLastCarouselPage') throw new Error('Storage unavailable')
        return get.call(this, key)
      }
      Storage.prototype.setItem = function (key, value) {
        if (key === 'dwdLastCarouselPage') throw new Error('Storage unavailable')
        return set.call(this, key, value)
      }
    })
    const warnings = []
    blockedPage.on('console', message => {
      if (message.type() === 'warning') warnings.push(message.text())
    })
    await blockedPage.goto(url, { waitUntil: 'domcontentloaded' })
    if (await blockedPage.locator('.page:not([inert])').getAttribute('data-page-id') !== 'boden-seewetter') {
      throw new Error('Unavailable storage should fall back to the start page')
    }
    await blockedPage.keyboard.press('ArrowRight')
    if (await blockedPage.locator('.page:not([inert])').getAttribute('data-page-id') !== 'nordsee' ||
        !warnings.some(message => message.includes('Carousel-Seite konnte nicht gespeichert werden'))) {
      throw new Error('Navigation must remain usable and report storage errors')
    }
  } finally {
    await blockedContext.close()
  }

  const offlineContext = await browser.newContext()
  const onlinePage = await offlineContext.newPage()
  try {
    await offlineContext.route('https://**', route => route.abort())
    await onlinePage.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' })
    await onlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await onlinePage.keyboard.press('ArrowRight')
    await onlinePage.keyboard.press('ArrowRight')
    await onlinePage.close()
    await offlineContext.setOffline(true)
    const offlinePage = await offlineContext.newPage()
    await offlinePage.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' })
    if (await offlinePage.locator('.page:not([inert])').getAttribute('data-page-id') !== 'ostsee') {
      throw new Error('A genuinely offline app restart should restore the saved page')
    }
  } finally {
    await offlineContext.close()
  }
  console.log(`Last carousel page checks passed (${browser.browserType().name()})`)
}

async function runRegionalPageDesktopCheck (browser, pageIndex) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 }
  })
  await navigateToRegionalPage(page, pageIndex)

  await assertRegionalMapsAreUncropped(page, pageIndex)

  const card = seaCard(page, pageIndex)
  if (!(await card.isVisible())) {
    throw new Error(`Sea report page ${pageIndex} card is not visible`)
  }

  const horizon = seaCardHorizon(card)
  await card.hover()
  await page.mouse.wheel(0, -500)
  await page.waitForTimeout(50)

  let result = await getCardZoom(page, card)
  if (!result.zoomed || Math.abs(result.scale - 1.18) > 0.001) {
    throw new Error(
      `Regional sea page ${pageIndex} wheel zoom failed: ${JSON.stringify(result)}`
    )
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'hidden') {
    throw new Error(`Regional sea page ${pageIndex} horizon should hide while zoomed`)
  }

  await card.focus()
  await page.keyboard.press('Escape')
  result = await getCardZoom(page, card)
  if (result.zoomed || result.scale !== 1) {
    throw new Error(
      `Regional sea page ${pageIndex} Escape reset failed: ${JSON.stringify(result)}`
    )
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'visible') {
    throw new Error(`Regional sea page ${pageIndex} horizon should return after reset`)
  }
  if (result.lightboxOpen) {
    throw new Error(`Regional sea page ${pageIndex} unexpectedly opened the Lightbox`)
  }

  await page.mouse.wheel(0, -500)
  await page.waitForTimeout(50)
  result = await getCardZoom(page, card)
  if (!result.zoomed) {
    throw new Error(
      `Sea report page ${pageIndex} page-exit reset setup failed: ${JSON.stringify(result)}`
    )
  }
  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(100)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(100)
  result = await getCardZoom(page, seaCard(page, pageIndex))
  if (result.zoomed || result.scale !== 1) {
    throw new Error(
      `Sea report page ${pageIndex} did not reset zoom on exit: ${JSON.stringify(result)}`
    )
  }

  await page.close()
  if (pageIndex === 3) {
    console.log('US-035 desktop Playwright smoke check passed')
  }
}

async function getCardZoom (page, card) {
  return card.evaluate(element => ({
    transform: element.querySelector('img')?.style.transform || '',
    scale: (parseFloat(element.querySelector('img')?.style.width) || 100) / 100,
    zoomed: element.classList.contains('is-inline-zoomed'),
    lightboxOpen: Boolean(
      document.querySelector('#lightbox')?.classList.contains('open')
    )
  }))
}

async function runInlineImageSelectionCheck (browser) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 }
  })
  try {
    await page.route('https://**', route => route.abort())
    await navigateToRegionalPage(page, 2)
    const image = page.locator(
      '.page[data-page="2"] .sea-region-grid img[data-path="ostsa_72.png"]'
    )
    await image.evaluate(async element => {
      element.src = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200">' +
        '<rect width="320" height="200" fill="white"/>' +
        '<circle cx="160" cy="100" r="60" fill="teal"/></svg>'
      )
      await element.decode()
      element.classList.add('image-loaded')
    })
    const before = await image.screenshot({ animations: 'disabled' })
    await image.evaluate(element => {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNode(element)
      selection.removeAllRanges()
      selection.addRange(range)
    })
    const selected = await image.screenshot({ animations: 'disabled' })
    if (!before.equals(selected)) {
      throw new Error('Selecting the +72h image should not tint the map')
    }
  } finally {
    await page.close()
  }
}

async function dispatchTouch (session, type, points) {
  await session.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: points.map(point => ({
      x: point.x,
      y: point.y,
      radiusX: 2,
      radiusY: 2,
      force: 1,
      id: point.id
    }))
  })
}

async function runDesktopCheck (browser) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 }
  })
  await navigateToNordsee(page)

  await assertRegionalMapsAreUncropped(page, 1)

  const card = nordseeCard(page)
  const controlCount = await card.locator('button').count()
  if (controlCount !== 0) {
    throw new Error(`Desktop card unexpectedly has ${controlCount} controls`)
  }
  const horizon = card.locator('.sea-region-card__label')
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'visible') {
    throw new Error('Desktop card horizon should be visible at normal scale')
  }

  await card.hover()
  await page.mouse.wheel(0, -500)
  await page.waitForTimeout(50)
  let result = await getCardZoom(page, card)
  if (!result.zoomed || Math.abs(result.scale - 1.18) > 0.001) {
    throw new Error(`Desktop wheel zoom failed: ${JSON.stringify(result)}`)
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'hidden') {
    throw new Error('Desktop card horizon should be hidden while zoomed')
  }

  for (let index = 0; index < 15; index += 1) {
    await page.mouse.wheel(0, -500)
  }
  result = await getCardZoom(page, card)
  if (result.scale !== 3) {
    throw new Error(`Desktop 3x limit failed: ${JSON.stringify(result)}`)
  }

  const overlayStyles = await card.evaluate(element => ({
    overflow: getComputedStyle(element).overflow,
    zIndex: getComputedStyle(element).zIndex
  }))
  if (overlayStyles.overflow !== 'visible' || Number(overlayStyles.zIndex) < 10) {
    throw new Error(`Desktop zoom does not extend over card: ${JSON.stringify(overlayStyles)}`)
  }

  const pageTransformBeforeArrow = await page.evaluate(() =>
    document.querySelector('#carousel')?.style.transform
  )
  await card.focus()
  await page.keyboard.press('ArrowLeft')
  const pageTransformAfterArrow = await page.evaluate(() =>
    document.querySelector('#carousel')?.style.transform
  )
  if (pageTransformBeforeArrow !== pageTransformAfterArrow) {
    throw new Error('Arrow key on zoomed card changed the carousel page')
  }

  await card.dblclick({ position: { x: 80, y: 80 } })
  result = await getCardZoom(page, card)
  if (result.zoomed || result.scale !== 1) {
    throw new Error(`Desktop reset failed: ${JSON.stringify(result)}`)
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'visible') {
    throw new Error('Desktop card horizon should return after zoom reset')
  }

  await card.dblclick({ position: { x: 80, y: 80 } })
  result = await getCardZoom(page, card)
  if (!result.zoomed || result.scale !== 2) {
    throw new Error(`Desktop double-click zoom failed: ${JSON.stringify(result)}`)
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'hidden') {
    throw new Error('Desktop card horizon should hide after double-click zoom')
  }
  if (result.lightboxOpen) {
    throw new Error('Desktop double-click zoom opened the Lightbox')
  }
  const desktopDoubleClickTranslation = result.transform.match(
    /translate\(([-\d.]+)px,\s*[-\d.]+px\)/
  )
  if (
    !desktopDoubleClickTranslation ||
    Number(desktopDoubleClickTranslation[1]) <= 0
  ) {
    throw new Error(
      `Desktop double-click should zoom toward its point: ${JSON.stringify(result)}`
    )
  }

  await card.dblclick({ position: { x: 80, y: 80 } })
  result = await getCardZoom(page, card)
  if (result.zoomed || result.scale !== 1) {
    throw new Error(`Desktop double-click reset failed: ${JSON.stringify(result)}`)
  }

  const secondCard = page.locator(
    '.page[data-page="1"] .sea-region-grid .card'
  ).nth(1)
  await secondCard.hover()
  await page.mouse.wheel(0, -500)
  await page.waitForTimeout(50)
  const secondResult = await getCardZoom(page, secondCard)
  if (!secondResult.zoomed || Math.abs(secondResult.scale - 1.18) > 0.001) {
    throw new Error(`Second card wheel zoom failed: ${JSON.stringify(secondResult)}`)
  }

  await page.keyboard.press('+')
  await page.waitForTimeout(50)
  const firstResultAfterSecondZoom = await getCardZoom(page, card)
  const secondResultAfterPlus = await getCardZoom(page, secondCard)
  if (firstResultAfterSecondZoom.zoomed) {
    throw new Error('Plus key changed the first card instead of the hovered card')
  }
  if (Math.abs(secondResultAfterPlus.scale - 1.36) > 0.001) {
    throw new Error(`Plus key did not change second card: ${JSON.stringify(secondResultAfterPlus)}`)
  }

  await page.keyboard.press('-')
  await page.waitForTimeout(50)
  const secondResultAfterMinus = await getCardZoom(page, secondCard)
  if (Math.abs(secondResultAfterMinus.scale - 1.18) > 0.001) {
    throw new Error(`Minus key did not change second card: ${JSON.stringify(secondResultAfterMinus)}`)
  }

  await card.focus()
  await page.keyboard.press('Escape')
  await card.click({ position: { x: 80, y: 80 } })
  result = await getCardZoom(page, card)
  if (result.lightboxOpen) {
    throw new Error('Card tap/click opened the Lightbox')
  }

  for (const pageIndex of [2, 3, 4, 5]) {
    await runRegionalPageDesktopCheck(browser, pageIndex)
  }

  await page.close()
  console.log('US-033 and US-035 desktop Playwright smoke checks passed')
}

async function runMapFocusIndicatorCheck (browser) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 }
  })
  try {
    await page.route('https://**', route => route.abort())
    await navigateToNordsee(page)

    for (const pageIndex of [1, 2, 3, 4, 5]) {
      if (pageIndex > 1) {
        await page.evaluate(() => document.activeElement?.blur())
        await page.keyboard.press('ArrowRight')
        await page.waitForTimeout(300)
      }

      const card = seaCard(page, pageIndex)
      await card.click({ position: { x: 1, y: 40 } })
      const pointerState = await readCardFocusIndicator(card)
      if (
        pointerState.focusVisible ||
        pointerState.outlineStyle !== 'none'
      ) {
        throw new Error(
          `Pointer focus indicator on sea page ${pageIndex} should be hidden: ${JSON.stringify(pointerState)}`
        )
      }

      await card.dblclick({ position: { x: 40, y: 40 } })
      const zoomState = await readCardFocusIndicator(card)
      if (!zoomState.zoomed || zoomState.outlineStyle !== 'none') {
        throw new Error(
          `Double-click zoom on sea page ${pageIndex} should not show a pointer focus frame: ${JSON.stringify(zoomState)}`
        )
      }
      await card.focus()
      await page.keyboard.press('Escape')
      await page
        .locator(`.page[data-page="${pageIndex}"] .sea-region-playback__open`)
        .focus()
      await page.keyboard.press('Tab')
      const keyboardState = await readCardFocusIndicator(card)
      if (
        !keyboardState.focused ||
        !keyboardState.focusVisible ||
        keyboardState.outlineStyle !== 'solid'
      ) {
        throw new Error(
          `Keyboard focus indicator on sea page ${pageIndex} should remain visible: ${JSON.stringify(keyboardState)}`
        )
      }

      const secondCard = page.locator(
        `.page[data-page="${pageIndex}"] :is(.nordatlantik-grid, .sea-region-grid) .card`
      ).nth(1)
      await secondCard.hover()
      await page.mouse.wheel(0, -500)
      await page.waitForTimeout(50)
      const wheelFocus = await readCardFocusIndicator(secondCard)
      if (!wheelFocus.focused || !wheelFocus.zoomed || wheelFocus.outlineStyle !== 'none') {
        throw new Error(
          `Wheel zoom on sea page ${pageIndex} should focus the second card without a pointer frame: ${JSON.stringify(wheelFocus)}`
        )
      }
      const beforeWheelKeyboardZoom = await getCardZoom(page, secondCard)
      await page.keyboard.press('+')
      const afterWheelKeyboard = await readCardFocusIndicator(secondCard)
      const afterWheelKeyboardZoom = await getCardZoom(page, secondCard)
      if (
        !afterWheelKeyboard.focused ||
        afterWheelKeyboard.outlineStyle !== 'solid' ||
        afterWheelKeyboardZoom.scale <= beforeWheelKeyboardZoom.scale
      ) {
        throw new Error(
          `Keyboard use after wheel zoom on sea page ${pageIndex} should zoom the second card and show its focus indicator: ${JSON.stringify({ afterWheelKeyboard, beforeWheelKeyboardZoom, afterWheelKeyboardZoom })}`
        )
      }
      await page.keyboard.press('Escape')
      if ((await getCardZoom(page, secondCard)).zoomed) {
        throw new Error(`Escape after wheel zoom on sea page ${pageIndex} must reset the second card`)
      }

      await secondCard.focus()
      await page.keyboard.press('+')
      await card.focus()
      await page.keyboard.press('+')
      const bounds = await secondCard.boundingBox()
      await page.mouse.move(bounds.x + bounds.width * 0.6, bounds.y + bounds.height * 0.5)
      await page.mouse.down()
      await page.mouse.move(bounds.x + bounds.width * 0.65, bounds.y + bounds.height * 0.55)
      await page.mouse.up()
      const panFocus = await readCardFocusIndicator(secondCard)
      if (!panFocus.focused || panFocus.outlineStyle !== 'none') {
        throw new Error(
          `Panning the second card on sea page ${pageIndex} should focus it without a pointer frame: ${JSON.stringify(panFocus)}`
        )
      }
      const beforeKeyboardZoom = await getCardZoom(page, secondCard)
      await page.keyboard.press('+')
      const afterKeyboard = await readCardFocusIndicator(secondCard)
      const afterKeyboardZoom = await getCardZoom(page, secondCard)
      if (
        !afterKeyboard.focused ||
        afterKeyboard.outlineStyle !== 'solid' ||
        afterKeyboardZoom.scale <= beforeKeyboardZoom.scale
      ) {
        throw new Error(
          `Keyboard use after panning on sea page ${pageIndex} should zoom the second card and show its focus indicator: ${JSON.stringify({ afterKeyboard, beforeKeyboardZoom, afterKeyboardZoom })}`
        )
      }
      await page.keyboard.press('Escape')
      if ((await getCardZoom(page, secondCard)).zoomed || !(await getCardZoom(page, card)).zoomed) {
        throw new Error(`Escape after panning on sea page ${pageIndex} must reset the second card only`)
      }
      await card.focus()
      await page.keyboard.press('Escape')
    }
  } finally {
    await page.close()
  }
  console.log(`Map focus indicator checks passed (${browser.browserType().name()})`)
}

async function readCardFocusIndicator (card) {
  return card.evaluate(element => ({
    focused: document.activeElement === element,
    focusVisible: element.matches(':focus-visible'),
    outlineStyle: getComputedStyle(element).outlineStyle,
    zoomed: element.classList.contains('is-inline-zoomed')
  }))
}

async function runMobileCheck (browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  })
  const page = await context.newPage()
  await navigateToNordsee(page)
  await assertRegionalMapsAreUncropped(page, 1)

  const card = nordseeCard(page)
  const cardRect = await card.boundingBox()
  if (!cardRect) {
    throw new Error('Mobile Nordsee card is not visible')
  }
  const controlCount = await card.locator('button').count()
  if (controlCount !== 0) {
    throw new Error(`Mobile card unexpectedly has ${controlCount} controls`)
  }

  const session = await context.newCDPSession(page)
  await dispatchTouch(session, 'touchStart', [
    {
      id: 1,
      x: cardRect.x + cardRect.width * 0.35,
      y: cardRect.y + cardRect.height * 0.5
    },
    {
      id: 2,
      x: cardRect.x + cardRect.width * 0.65,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await dispatchTouch(session, 'touchMove', [
    {
      id: 1,
      x: cardRect.x + cardRect.width * 0.25,
      y: cardRect.y + cardRect.height * 0.5
    },
    {
      id: 2,
      x: cardRect.x + cardRect.width * 0.75,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await page.waitForTimeout(80)
  await dispatchTouch(session, 'touchEnd', [])

  let result = await getCardZoom(page, card)
  if (!result.zoomed) {
    throw new Error(`Mobile pinch failed: ${JSON.stringify(result)}`)
  }
  if (result.lightboxOpen) {
    throw new Error('Mobile pinch opened the Lightbox')
  }

  await dispatchTouch(session, 'touchStart', [
    {
      id: 3,
      x: cardRect.x + cardRect.width * 0.5,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await dispatchTouch(session, 'touchMove', [
    {
      id: 3,
      x: cardRect.x + cardRect.width * 0.65,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await page.waitForTimeout(80)
  await dispatchTouch(session, 'touchEnd', [])

  result = await getCardZoom(page, card)
  if (!result.transform.includes('translate')) {
    throw new Error(`Mobile pan failed: ${JSON.stringify(result)}`)
  }
  if (result.lightboxOpen) {
    throw new Error('Mobile pan opened the Lightbox')
  }
  const zoomTransformAfterPan = result.transform

  await page.waitForTimeout(100)
  const tapPoint = {
    id: 4,
    x: cardRect.x + cardRect.width * 0.25,
    y: cardRect.y + cardRect.height * 0.5
  }
  await dispatchSingleTap(session, tapPoint)
  result = await getCardZoom(page, card)
  if (!result.zoomed || result.transform !== zoomTransformAfterPan) {
    throw new Error(
      `Mobile single tap after pan changed the zoom: ${JSON.stringify(result)}`
    )
  }
  await page.waitForTimeout(350)

  await dispatchDoubleTap(session, tapPoint)
  result = await getCardZoom(page, card)
  if (result.zoomed || result.scale !== 1) {
    throw new Error(`Mobile double-tap reset failed: ${JSON.stringify(result)}`)
  }

  await dispatchDoubleTap(session, tapPoint)
  result = await getCardZoom(page, card)
  if (!result.zoomed || result.scale !== 2) {
    throw new Error(`Mobile double-tap zoom failed: ${JSON.stringify(result)}`)
  }
  if (result.lightboxOpen) {
    throw new Error('Mobile double-tap zoom opened the Lightbox')
  }
  const mobileDoubleTapTranslation = result.transform.match(
    /translate\(([-\d.]+)px,\s*[-\d.]+px\)/
  )
  if (
    !mobileDoubleTapTranslation ||
    Number(mobileDoubleTapTranslation[1]) <= 0
  ) {
    throw new Error(
      `Mobile double-tap should zoom toward its point: ${JSON.stringify(result)}`
    )
  }

  await dispatchDoubleTap(session, tapPoint)
  result = await getCardZoom(page, card)
  if (result.zoomed || result.scale !== 1) {
    throw new Error(`Mobile double-tap reset failed: ${JSON.stringify(result)}`)
  }

  const layout = await page.evaluate(() => ({
    bodyWidth: document.body.scrollWidth,
    viewportWidth: window.innerWidth
  }))
  if (layout.bodyWidth > layout.viewportWidth) {
    throw new Error(`Mobile page overflows: ${JSON.stringify(layout)}`)
  }

  await context.close()
  console.log('US-033 mobile Playwright smoke check passed')
}

async function runNorthAtlanticMobileCheck (browser) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2
  })
  const page = await context.newPage()
  await navigateToRegionalPage(page, 3)
  await assertRegionalMapsAreUncropped(page, 3)

  const card = seaCard(page, 3)
  const horizon = seaCardHorizon(card)
  const cardRect = await card.boundingBox()
  if (!cardRect) {
    throw new Error('Mobile Nordatlantik card is not visible')
  }
  await card.click({ position: { x: 20, y: 20 } })
  let result = await getCardZoom(page, card)
  if (result.lightboxOpen) {
    throw new Error('Nordatlantik card tap opened the Lightbox')
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'visible') {
    throw new Error('Mobile Nordatlantik horizon should be visible at normal scale')
  }

  const session = await context.newCDPSession(page)
  await dispatchTouch(session, 'touchStart', [
    {
      id: 1,
      x: cardRect.x + cardRect.width * 0.35,
      y: cardRect.y + cardRect.height * 0.5
    },
    {
      id: 2,
      x: cardRect.x + cardRect.width * 0.65,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await dispatchTouch(session, 'touchMove', [
    {
      id: 1,
      x: cardRect.x + cardRect.width * 0.25,
      y: cardRect.y + cardRect.height * 0.5
    },
    {
      id: 2,
      x: cardRect.x + cardRect.width * 0.75,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await page.waitForTimeout(80)
  await dispatchTouch(session, 'touchEnd', [])

  result = await getCardZoom(page, card)
  if (
    !result.zoomed ||
    result.lightboxOpen
  ) {
    throw new Error(
      `Mobile Nordatlantik pinch failed: ${JSON.stringify(result)}`
    )
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'hidden') {
    throw new Error('Mobile Nordatlantik horizon should hide while zoomed')
  }

  const carouselBeforePan = await page.evaluate(() =>
    document.querySelector('#carousel')?.style.transform
  )
  await dispatchTouch(session, 'touchStart', [
    {
      id: 3,
      x: cardRect.x + cardRect.width * 0.5,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await dispatchTouch(session, 'touchMove', [
    {
      id: 3,
      x: cardRect.x + cardRect.width * 0.65,
      y: cardRect.y + cardRect.height * 0.5
    }
  ])
  await page.waitForTimeout(80)
  await dispatchTouch(session, 'touchEnd', [])
  result = await getCardZoom(page, card)
  const carouselAfterPan = await page.evaluate(() =>
    document.querySelector('#carousel')?.style.transform
  )
  if (!result.zoomed || result.lightboxOpen || carouselBeforePan !== carouselAfterPan) {
    throw new Error(
      `Mobile Nordatlantik pan changed the view: ${JSON.stringify(result)}`
    )
  }

  await page.waitForTimeout(350)
  await dispatchDoubleTap(session, {
    id: 4,
    x: cardRect.x + cardRect.width * 0.5,
    y: cardRect.y + cardRect.height * 0.5
  })
  result = await getCardZoom(page, card)
  if (result.zoomed || result.lightboxOpen) {
    throw new Error(
      `Mobile Nordatlantik zoom reset failed: ${JSON.stringify(result)}`
    )
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'visible') {
    throw new Error('Mobile Nordatlantik horizon should return after reset')
  }

  await page.waitForTimeout(350)
  await dispatchDoubleTap(session, {
    id: 5,
    x: cardRect.x + cardRect.width * 0.5,
    y: cardRect.y + cardRect.height * 0.5
  })
  result = await getCardZoom(page, card)
  if (
    !result.zoomed ||
    result.lightboxOpen ||
    result.scale !== 2
  ) {
    throw new Error(
      `Mobile Nordatlantik double-tap zoom failed: ${JSON.stringify(result)}`
    )
  }
  const geometry = await card.evaluate(element => {
    const image = element.querySelector('img')
    const cardRect = element.getBoundingClientRect()
    const imageRect = image.getBoundingClientRect()
    return {
      cardWidth: cardRect.width,
      cardHeight: cardRect.height,
      imageWidth: imageRect.width,
      imageHeight: imageRect.height,
      transform: image.style.transform
    }
  })
  if (
    Math.abs(geometry.cardWidth - cardRect.width) > 0.1 ||
    Math.abs(geometry.cardHeight - cardRect.height) > 0.1 ||
    Math.abs(geometry.imageWidth - 2 * cardRect.width) > 1 ||
    Math.abs(geometry.imageHeight - 2 * cardRect.height) > 1 ||
    geometry.transform.includes('scale(')
  ) {
    throw new Error(
      `Mobile zoom should resize the image without resizing its card or scaling a transform: ${JSON.stringify(geometry)}`
    )
  }

  await context.close()
  console.log('US-035 mobile Playwright smoke check passed')
}

async function dispatchDoubleTap (session, point) {
  await dispatchTouch(session, 'touchStart', [point])
  await dispatchTouch(session, 'touchEnd', [])
  await new Promise(resolve => setTimeout(resolve, 60))
  await dispatchTouch(session, 'touchStart', [point])
  await dispatchTouch(session, 'touchEnd', [])
  await new Promise(resolve => setTimeout(resolve, 100))
}

async function dispatchSingleTap (session, point) {
  await dispatchTouch(session, 'touchStart', [point])
  await dispatchTouch(session, 'touchEnd', [])
  await new Promise(resolve => setTimeout(resolve, 100))
}

async function runSeaAreaFilterCheck (
  browser,
  deviceOptions = {},
  browserLabel = 'Chromium'
) {
  const regionalFixture = fs.readFileSync(
    path.join(root, 'tests', 'fixtures', 'dwd', 'regional-ostsee-forecast.html'),
    'utf8'
  )
  const atlanticFixture = fs.readFileSync(
    path.join(root, 'tests', 'fixtures', 'dwd', 'streckenwetterbericht.html'),
    'utf8'
  )
  const regionalRows = regionalFixture.match(
    /<tr>\s*<td align="center" colspan="07">Skagerrak[\s\S]*?(?=<\/table>)/
  )[0]
  const longWeatherText = Array(6).fill(
    'Gültig bis Sonntag: Im Randbereich eines Tiefs bei Zypern weht über der Ägäis meist starker Wind aus nördlichen Richtungen.'
  ).join(' ')
  const atlanticRows = atlanticFixture.match(
    /<tr>\s*<td colspan="7">Westlich Engl\. Kanal[\s\S]*?(?=<\/table>)/
  )[0]
  const extraTimes = times => times.map(time => {
    const [day, hour] = time.split(' ')
    return `<tr><td>${day}</td><td>${hour}</td><td>S</td><td>5-6</td><td>7</td><td>2.5</td><td>RAIN</td></tr>`
  }).join('')
  const createRegionalResponse = fixture => fixture.replace(
    '</table>',
    extraTimes(['So 18', 'Mo 00', 'Mo 06', 'Mo 12', 'Mo 18', 'Di 00', 'Di 06', 'Di 12']) +
      regionalRows.replace('Skagerrak', 'Kieler Bucht') +
      regionalRows.replace('Skagerrak', 'Mecklenburger Bucht') + '</table>'
  )
  const regionalResponse = createRegionalResponse(regionalFixture)
  const longWeatherResponse = createRegionalResponse(
    regionalFixture.replace(
      'Ein Hoch &uuml;ber der Ukraine wandert unter Abschw&auml;chung nach Ungarn.',
      longWeatherText
    )
  )
  const atlanticResponse = atlanticFixture
    .replace(
      'Ein Hoch n&ouml;rdlich der Azoren wandert ostw&auml;rts. Ein Tief zieht\n    zur Biskaya.',
      'Am Donnerstag zieht ein Sturmtief zur Biskaya. Starker Wind und Gewitterböen, später Sturm mit 8 Bft.'
    )
    .replace(
      '</table>',
      extraTimes(['Sa 12', 'Sa 18', 'So 00', 'So 06', 'So 12', 'So 18', 'Mo 00', 'Mo 06']) +
        atlanticRows.replace('Westlich Engl. Kanal', 'Biskaya') + '</table>'
    )
  let regionalRequestCount = 0
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    serviceWorkers: 'block',
    ...deviceOptions
  })
  const page = await context.newPage()
  const initialViewport = page.viewportSize()
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'onLine', {
      get: () => localStorage.getItem('test-offline') !== '1'
    })
  })
  await page.route('https://www.dwd.de/**', route => {
    const url = route.request().url()
    if (url.includes('streckenseewetterbericht')) {
      return route.fulfill({ contentType: 'text/html', body: atlanticResponse })
    }
    if (url.includes('seevorhersage') || url.includes('seewettermittelmeer')) {
      regionalRequestCount += 1
      return route.fulfill({
        contentType: 'text/html',
        body: url.includes('seewettermittelmeerost')
          ? longWeatherResponse
          : regionalResponse
      })
    }
    return route.abort()
  })
  await page.route('https://opendata.dwd.de/**', route => route.abort())
  await navigateToRegionalPage(page, 2)

  for (const key of ['nordsee', 'ostsee', 'mittelmeer-west', 'mittelmeer-ost']) {
    const regionFilter = page.locator(`#regionalSeaReport-${key} .sea-area-filter`)
    await regionFilter.waitFor({ state: 'attached' })
    if ((await regionFilter.locator('.sea-area-filter__option input').count()) !== 3) {
      throw new Error(`Missing fixture sea areas for ${key}`)
    }
  }
  if ((await page.locator('#regionalSeaReport-nordsee .ostsee-ts-tide-row').count()) !== 1) {
    throw new Error('North Sea tide indicator disappeared')
  }
  const report = page.locator('#regionalSeaReport-ostsee')
  const filter = report.locator('.sea-area-filter')
  const timeseries = report.locator('.ostsee-ts-wrap')
  const scrollHint = report.locator('.sea-region-report__scroll-hint')
  const dispatchPullRefresh = () => page.evaluate(() => {
    const viewport = document.getElementById('viewport')
    if (!viewport) {
      throw new Error('Missing viewport for the pull-to-refresh gesture')
    }
    for (const [type, clientY] of [['touchstart', 80], ['touchend', 150]]) {
      const event = new Event(type, { bubbles: true, cancelable: true })
      Object.defineProperty(event, 'changedTouches', {
        value: [{ clientX: 20, clientY }]
      })
      viewport.dispatchEvent(event)
    }
  })
  const regionalStatuses = new Set()
  const pageIndexByRegion = {
    nordsee: 1,
    ostsee: 2,
    'mittelmeer-west': 4,
    'mittelmeer-ost': 5
  }
  for (const key of ['nordsee', 'ostsee', 'mittelmeer-west', 'mittelmeer-ost']) {
    const status = page.locator(`#regionalSeaReport-${key} .sea-region-report__status`)
    await status.waitFor({ state: 'visible' })
    const label = await status.innerText()
    if (!/^DWD: \d{2}\.\d{2}\.\d{4} \d{2}:\d{2} UTC · Abruf: vor \d+ Min\.$/.test(label)) {
      throw new Error(`Unexpected online data status for ${key}: ${label}`)
    }
    const statusLayout = await status.evaluate(element => {
      const range = document.createRange()
      range.selectNodeContents(element)
      return {
        lines: new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size,
        fits: element.scrollWidth <= element.clientWidth,
        fontSize: Number.parseFloat(getComputedStyle(element).fontSize)
      }
    })
    if (statusLayout.lines !== 1 || !statusLayout.fits || statusLayout.fontSize < 12) {
      throw new Error(`Compact status should fit on one readable line for ${key}: ${JSON.stringify(statusLayout)}`)
    }
    const report = page.locator(`#regionalSeaReport-${key}`)
    const cardHorizons = await page.locator(
      `.page[data-page="${pageIndexByRegion[key]}"] .sea-region-card__label`
    ).evaluateAll(elements =>
      elements.map(element => Number(element.dataset.horizon))
    )
    const tableHorizons = await report.locator(
      'thead th.nordatlantik-map-aligned-slot'
    ).evaluateAll(elements =>
      elements.map(element => Number(element.dataset.mapHorizon))
    )
    const activeTimeColumns = await report.locator(
      'thead th[aria-current="time"]'
    ).count()
    if (JSON.stringify(cardHorizons) !== JSON.stringify([0, 24, 48, 72]) ||
        tableHorizons.some(horizon => !cardHorizons.includes(horizon)) ||
        activeTimeColumns > 1) {
      throw new Error(
        `Map horizons or current-time marker are inconsistent for ${key}: ${JSON.stringify({ cardHorizons, tableHorizons, activeTimeColumns })}`
      )
    }
    const period = await report.locator('.sea-region-report__period').innerText()
    if (!period.startsWith('Vorhersagen von ')) {
      throw new Error(`Forecast start should be visible for ${key}: ${period}`)
    }
    regionalStatuses.add(key)
  }
  const requestsBeforeRefresh = regionalRequestCount
  const refreshResponse = page.waitForResponse(response =>
    response.url().includes('seevorhersageostsee')
  )
  await dispatchPullRefresh()
  await refreshResponse
  if (regionalRequestCount <= requestsBeforeRefresh) {
    throw new Error('Pull-to-refresh should request a fresh regional report')
  }
  await navigateToRegionalPage(page, 2)
  for (const key of regionalStatuses.keys()) {
    const label = await page.locator(
      `#regionalSeaReport-${key} .sea-region-report__status`
    ).innerText()
    if (!label.startsWith('DWD: ') || !label.includes(' · Abruf: ')) {
      throw new Error(`Unexpected online data status after reload for ${key}: ${label}`)
    }
  }
  const failOstseeRequests = route => route.abort()
  await page.route('**/seevorhersageostsee/**', failOstseeRequests)
  await dispatchPullRefresh()
  await page.waitForFunction(() =>
    document.querySelector('#regionalSeaReport-ostsee .sea-region-report__status')
      ?.textContent.includes('Aktualisierung nicht möglich')
  )
  const staleStatus = await report.locator('.sea-region-report__status').innerText()
  if (!staleStatus.includes('DWD: ') || !staleStatus.includes(' · Abruf: ')) {
    throw new Error(`Failed refresh should retain and identify stale data: ${staleStatus}`)
  }
  await page.unroute('**/seevorhersageostsee/**', failOstseeRequests)
  if (!(await scrollHint.isVisible())) {
    throw new Error('Regional time-series scroll hint should appear when content overflows')
  }
  await timeseries.evaluate(element => { element.scrollLeft = 250 })
  await scrollHint.waitFor({ state: 'hidden' })
  const filterToggle = filter.getByRole('button', { name: /Gebiete auswählen/ })
  if (await filterToggle.getAttribute('aria-expanded') !== 'false' ||
      !(await filter.locator('.sea-area-filter__panel').evaluate(element => element.hidden)) ||
      await filterToggle.getAttribute('aria-controls') !==
        await filter.locator('.sea-area-filter__panel').getAttribute('id')) {
    throw new Error('Area-selection button should expose its collapsed panel state')
  }
  await filterToggle.click()
  if (await filterToggle.getAttribute('aria-expanded') !== 'true' ||
      !(await filter.locator('.sea-area-filter__panel').isVisible())) {
    throw new Error('Area selection should open from its explicit button')
  }
  if ((await filter.locator('legend').innerText()) !== 'Sichtbare Seegebiete' ||
      (await filter.locator('.sea-area-filter__help').innerText()) !== '') {
    throw new Error('Filter legend or initial one-area hint is incorrect')
  }
  await filter.getByRole('checkbox', { name: 'Skagerrak', exact: true }).uncheck()
  const preservedScroll = await timeseries.evaluate(element => element.scrollLeft)
  if (preservedScroll !== 250 ||
      await filterToggle.getAttribute('aria-expanded') !== 'true') {
    throw new Error('Filtering should preserve horizontal scroll and the open menu')
  }
  if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 2) {
    throw new Error('Regional filter did not hide only the deselected area')
  }
  if (!(await filterToggle.innerText()).includes('2 von 3')) {
    throw new Error('Regional filter count is incorrect')
  }
  await filter.getByRole('checkbox', { name: 'Kieler Bucht', exact: true }).uncheck()
  if (!(await filter.getByRole('checkbox', { name: 'Mecklenburger Bucht', exact: true }).isDisabled())) {
    throw new Error('Last selected sea area should not be deselectable')
  }
  if ((await filter.locator('.sea-area-filter__help').innerText()) !== 'Mindestens ein Gebiet bleibt ausgewählt.') {
    throw new Error('The one-area restriction should be explained when it applies')
  }
  await filter.getByRole('checkbox', { name: 'Kieler Bucht', exact: true }).check()
  if (!(await filter.getByRole('checkbox', { name: 'Weitere Seegebiete · 2' }).isDisabled()) ||
      !(await filter.locator('.sea-area-filter__help').innerText()).includes('zuerst ein anderes Gebiet')) {
    throw new Error('The remaining fully selected group must be protected')
  }
  await filter.getByRole('checkbox', { name: 'Kieler Bucht', exact: true }).uncheck()
  const panelBounds = await filter.locator('.sea-area-filter__panel').boundingBox()
  const pageBounds = await page.locator('.page[data-page="2"] .sea-region-page').boundingBox()
  const mobileViewport = page.viewportSize()
  if (!panelBounds || !pageBounds ||
      !mobileViewport ||
      panelBounds.y < pageBounds.y - 1 ||
      panelBounds.y + panelBounds.height > pageBounds.y + pageBounds.height + 1 ||
      panelBounds.height > mobileViewport.height * 0.8 + 1) {
    throw new Error('Mobile filter panel should stay within the page and 80% of the viewport')
  }
  await page.evaluate(() => localStorage.setItem('test-offline', '1'))
  await navigateToRegionalPage(page, 2)
  if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 1) {
    throw new Error('Regional filter selection did not survive an offline restart')
  }
  const offlineStatus = await report.locator('.sea-region-report__status').innerText()
  if (!offlineStatus.startsWith('Offline · DWD: ') ||
      !offlineStatus.includes(' · Abruf: ')) {
    throw new Error(`Offline report should identify its last available data: ${offlineStatus}`)
  }
  await page.evaluate(() => {
    const key = 'dwdRegionalSeaReport:ostsee'
    const payload = JSON.parse(localStorage.getItem(key))
    payload.areas.push({ ...payload.areas[0], areaName: 'Neue Bucht' })
    localStorage.setItem(key, JSON.stringify(payload))
  })
  await navigateToRegionalPage(page, 2)
  if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 2) {
    throw new Error('New sea area should be shown alongside the saved selection')
  }
  await page.evaluate(() => {
    const key = 'dwdRegionalSeaReport:ostsee'
    const payload = JSON.parse(localStorage.getItem(key))
    payload.areas = payload.areas.filter(area =>
      area.areaName === 'Skagerrak' || area.areaName === 'Kieler Bucht'
    )
    localStorage.setItem(key, JSON.stringify(payload))
  })
  await navigateToRegionalPage(page, 2)
  if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 2 ||
      !(await report.locator('.sea-area-filter__reset-notice').isVisible())) {
    throw new Error('Disappeared selected areas should reset the filter visibly')
  }
  await filterToggle.click()
  await filter.getByRole('checkbox', { name: 'Skagerrak', exact: true }).uncheck()
  await filter.locator('.sea-area-filter__all').click()
  if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 2) {
    throw new Error('Show all did not restore all sea areas')
  }
  await page.evaluate(() => localStorage.removeItem('test-offline'))
  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(80)
  const atlantic = page.locator('#nordatlantikReport')
  if ((await atlantic.locator('tr.ostsee-ts-area:visible').count()) !== 2) {
    throw new Error('Nordatlantik should retain its independent area selection')
  }
  const atlanticSituation = atlantic.locator('.nordatlantik-report__situation')
  await atlanticSituation.locator('summary').click()
  if (
    (await atlanticSituation.locator('.weatherlage-weekday').allTextContents()).join(',') !== 'Donnerstag' ||
    (await atlanticSituation.locator('.weatherlage-wind-severity--storm').allTextContents()).join(',') !== 'Sturmtief,Sturm' ||
    (await atlanticSituation.locator('.weatherlage-wind-severity--strong').allTextContents()).join(',') !== 'Starker Wind' ||
    (await atlanticSituation.locator('.weatherlage-thunderstorm').allTextContents()).join(',') !== 'Gewitterböen' ||
    (await atlanticSituation.locator('.weatherlage-bft--storm').allTextContents()).join(',') !== '8' ||
    !(await atlanticSituation.innerText()).includes('Sturmtief zur Biskaya')
  ) {
    throw new Error('Nordatlantik weather situation should highlight weekdays and wind warnings without changing the text')
  }
  const thunderstormStyle = await atlanticSituation.locator('.weatherlage-thunderstorm').evaluate(element => {
    const style = getComputedStyle(element)
    return { color: style.color, background: style.backgroundColor }
  })
  if (thunderstormStyle.color !== 'rgb(0, 18, 29)' || thunderstormStyle.background !== 'rgb(215, 184, 255)') {
    throw new Error(`Thunderstorm highlight has unexpected colors: ${JSON.stringify(thunderstormStyle)}`)
  }
  const atlanticStatus = atlantic.locator('.nordatlantik-report__status')
  const currentAtlanticStatus = await atlanticStatus.innerText()
  if (!currentAtlanticStatus.startsWith('DWD: ') ||
      !currentAtlanticStatus.includes(' · Abruf: ')) {
    throw new Error(`Unexpected Nordatlantik data status: ${currentAtlanticStatus}`)
  }
  const atlanticTimeseries = atlantic.locator(
    '.nordatlantik-report__timeseries .ostsee-ts-wrap'
  )
  const atlanticScrollHint = atlantic.locator('.nordatlantik-report__scroll-hint')
  if (!(await atlanticScrollHint.isVisible())) {
    throw new Error('Nordatlantik time-series scroll hint should appear when content overflows')
  }
  await atlanticTimeseries.evaluate(element => { element.scrollLeft = 250 })
  await atlanticScrollHint.waitFor({ state: 'hidden' })
  await navigateToRegionalPage(page, 3)
  const cachedAtlanticStatus = await atlanticStatus.innerText()
  if (!cachedAtlanticStatus.startsWith('DWD: ') ||
      !cachedAtlanticStatus.includes(' · Abruf: ')) {
    throw new Error(`Unexpected online Nordatlantik status after reload: ${cachedAtlanticStatus}`)
  }
  const atlanticFilter = atlantic.locator('.sea-area-filter')
  const atlanticToggle = atlanticFilter.getByRole('button', { name: /Gebiete auswählen/ })
  await atlanticToggle.click()
  await page.evaluate(() => {
    const originalSetItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'dwdSeaAreaFilter:nordatlantik') {
        throw new Error('Storage unavailable')
      }
      return originalSetItem.call(this, key, value)
    }
  })
  await atlanticFilter.getByRole('checkbox', { name: 'Biskaya', exact: true }).uncheck()
  if ((await atlantic.locator('tr.ostsee-ts-area:visible').count()) !== 1) {
    throw new Error('Nordatlantik area filter did not hide the selected area')
  }
  if (!(await atlantic.locator('.sea-area-filter__storage-warning').isVisible())) {
    throw new Error('Storage failure should leave a visible warning')
  }
  await page.keyboard.press('Escape')
  if (await atlanticToggle.getAttribute('aria-expanded') !== 'false' ||
      !(await atlanticFilter.locator('.sea-area-filter__panel').evaluate(element => element.hidden)) ||
      !(await atlanticToggle.evaluate(element => element === document.activeElement)) ||
      (await atlantic.locator('tr.ostsee-ts-area:visible').count()) !== 1) {
    throw new Error('Escape must close the Atlantic filter, restore focus and preserve the selection')
  }
  await atlanticToggle.click()
  await page.setViewportSize({ width: 667, height: 375 })
  await page.waitForFunction(() => {
    const landscapePage = document.querySelector('.page[data-page="3"] .nordatlantik-page')
    return !landscapePage.closest('.page').inert &&
      Math.abs(landscapePage.getBoundingClientRect().left) <= 1
  }, null, { timeout: 5000 })
  const layout = await page.evaluate(() => {
    const landscapePage = document.querySelector('.page[data-page="3"] .nordatlantik-page')
    const panel = landscapePage.querySelector('.sea-area-filter__panel')
    return {
      pageBounds: landscapePage.getBoundingClientRect().toJSON(),
      panelBounds: panel.getBoundingClientRect().toJSON(),
      closeVisible: !panel.querySelector('.sea-area-filter__map-close').hidden,
      expanded: panel.previousElementSibling.getAttribute('aria-expanded'),
      viewportHeight: innerHeight
    }
  })
  const { pageBounds: landscapePageBounds, panelBounds: landscapePanelBounds, closeVisible } = layout
  assert.ok(closeVisible && landscapePanelBounds.top >= landscapePageBounds.top - 1 &&
    landscapePanelBounds.bottom <= landscapePageBounds.bottom + 1 && landscapePanelBounds.left >= landscapePageBounds.left - 1 &&
    landscapePanelBounds.right <= landscapePageBounds.right + 1 && landscapePanelBounds.height >= 50,
    `Landscape filter must remain usable within the page: ${JSON.stringify(layout)}`)
  await page.setViewportSize(initialViewport)
  await page.evaluate(() =>
    localStorage.removeItem('dwdRegionalSeaReport:mittelmeer-ost')
  )
  await navigateToRegionalPage(page, 5)
  const eastMedReport = page.locator('#regionalSeaReport-mittelmeer-ost')
  const eastMedWeather = eastMedReport.locator('.sea-region-report__situation')
  const weatherText = eastMedWeather.locator('.sea-region-report__situation-text')
  const weatherMoreButton = eastMedWeather.locator('.sea-region-report__more')
  await eastMedWeather.locator('summary').click()
  await page.waitForTimeout(100)
  const weatherPreview = await eastMedReport.evaluate(element => {
    const button = element.querySelector('.sea-area-filter__toggle')
    const text = element.querySelector('.sea-region-report__situation-text')
    const timeseries = element.querySelector('.sea-region-report__timeseries')
    const style = getComputedStyle(text)
    return {
      buttonBottom: button.getBoundingClientRect().bottom,
      clientHeight: text.clientHeight,
      fontSize: Number.parseFloat(style.fontSize),
      lineHeight: Number.parseFloat(style.lineHeight),
      viewportHeight: window.innerHeight,
      textLength: text.textContent.length,
      scrollHeight: text.scrollHeight,
      timeseriesHeight: timeseries.getBoundingClientRect().height
    }
  })
  if (weatherPreview.textLength < 600 ||
      weatherPreview.fontSize < 16 ||
      weatherPreview.clientHeight > weatherPreview.lineHeight * 8 + 1 ||
      weatherPreview.scrollHeight <= weatherPreview.clientHeight ||
      weatherPreview.buttonBottom > weatherPreview.viewportHeight ||
      weatherPreview.timeseriesHeight < 32 ||
      !(await weatherMoreButton.isVisible()) ||
      (await weatherMoreButton.getAttribute('aria-expanded')) !== 'false' ||
      (await weatherMoreButton.innerText()) !== 'Weiterlesen' ||
      (await weatherMoreButton.evaluate(element => element.getBoundingClientRect().height)) < 44) {
    throw new Error(
      `Long portrait weather text should be clipped at readable size with an accessible toggle: ${JSON.stringify(weatherPreview)}`
    )
  }
  assert.equal(
    await weatherMoreButton.getAttribute('aria-controls'),
    await weatherText.getAttribute('id')
  )
  const collapsedChevron = await weatherMoreButton.evaluate(element =>
    getComputedStyle(element, '::after').transform
  )
  await weatherMoreButton.focus()
  await page.keyboard.press('Enter')
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'true')
  assert.equal(await weatherMoreButton.innerText(), 'Weniger anzeigen')
  assert.notEqual(
    await weatherMoreButton.evaluate(element =>
      getComputedStyle(element, '::after').transform
    ),
    collapsedChevron,
    'Chevron should point up when the weather text is expanded'
  )
  assert.equal(
    await weatherText.evaluate(element => element.clientHeight > element.scrollHeight - 1),
    true,
    'Expanded weather text should be fully visible'
  )
  await page.keyboard.press('Enter')
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'false')
  await page.setViewportSize({ width: 667, height: 375 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await weatherMoreButton.waitFor({ state: 'hidden', timeout: 1500 })
  await page.setViewportSize(initialViewport)
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await weatherMoreButton.waitFor({ state: 'visible', timeout: 1500 })

  const touchSession = browser.browserType().name() === 'chromium'
    ? await context.newCDPSession(page)
    : null
  const swipe = async (target, dx, dy) => {
    const box = await target.boundingBox()
    const start = { id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 }
    const points = [0.25, 0.5, 0.75, 1].map(step => ({
      id: start.id,
      x: start.x + dx * step,
      y: start.y + dy * step
    }))
    if (touchSession) {
      await dispatchTouch(touchSession, 'touchStart', [start])
      for (const point of points) {
        await dispatchTouch(touchSession, 'touchMove', [point])
      }
      await dispatchTouch(touchSession, 'touchEnd', [])
      return
    }
    await target.evaluate((element, { start, points }) => {
      const sendTouch = (type, point) => {
        const touch = { clientX: point.x, clientY: point.y }
        const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
          touches: type === 'touchend' ? [] : [touch],
          changedTouches: [touch]
        })
        element.dispatchEvent(event)
      }
      sendTouch('touchstart', start)
      points.forEach(point => sendTouch('touchmove', point))
      sendTouch('touchend', points.at(-1))
    }, { start, points })
  }
  await swipe(weatherText, 0, -64)
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'false',
    'Swiping the paragraph must not expand the preview')
  await swipe(weatherMoreButton, -64, 0)
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'false',
    'A horizontal swipe must not expand the preview')
  await swipe(weatherMoreButton, 0, -64)
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'true',
    'An upward swipe on Weiterlesen must expand the preview exactly once')
  assert.equal(await weatherMoreButton.evaluate(element => {
    const container = element.closest('.sea-region-page')
    const scrollable = ['auto', 'scroll'].includes(getComputedStyle(container).overflowY)
    return scrollable &&
      element.getBoundingClientRect().bottom <= container.getBoundingClientRect().bottom +
        container.scrollHeight - container.clientHeight + 1
  }), true, 'The expanded text and its collapse action must be reachable by scrolling')
  await weatherMoreButton.tap()
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'false')
  await weatherMoreButton.tap()
  assert.equal(await weatherMoreButton.getAttribute('aria-expanded'), 'true')
  await page.evaluate(() => document.activeElement.blur())
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(100)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(100)
  assert.equal(
    await weatherMoreButton.getAttribute('aria-expanded'),
    'false',
    'Changing carousel pages should reset the expanded weather text'
  )
  await navigateToRegionalPage(page, 1)
  const shortWeather = page.locator(
    '#regionalSeaReport-nordsee .sea-region-report__situation'
  )
  await shortWeather.locator('summary').click()
  await page.waitForTimeout(100)
  assert.equal(
    await shortWeather.locator('.sea-region-report__more').isVisible(),
    false,
    'Short weather text should not show a read-more button'
  )
  await context.close()
  console.log(`${browserLabel} regional filter, offline, and long-weather portrait checks passed`)
}

async function runLargeSeaAreaFilterCheck (browser) {
  const fixture = fs.readFileSync(
    path.join(root, 'tests', 'fixtures', 'dwd', 'regional-ostsee-forecast.html'),
    'utf8'
  )
  const rows = fixture.match(
    /<tr>\s*<td align="center" colspan="07">Skagerrak[\s\S]*?(?=<\/table>)/
  )[0]
  const names = Array.from({ length: 22 }, (_, index) =>
    index === 0 ? 'Mecklenburger Bucht' : `Seegebiet ${String(index + 1).padStart(2, '0')}`
  )
  const response = fixture.replace(
    '</table>',
    names.map(name => rows.replace('Skagerrak', name)).join('') + '</table>'
  )
  for (const viewport of [{ width: 1200, height: 800 }, { width: 375, height: 667 }]) {
    const context = await browser.newContext({
      viewport,
      isMobile: viewport.width === 375,
      hasTouch: viewport.width === 375,
      serviceWorkers: 'block'
    })
    const page = await context.newPage()
    const initialViewport = page.viewportSize()
    await page.route('https://www.dwd.de/**', route =>
      route.request().url().includes('seevorhersage')
        ? route.fulfill({ contentType: 'text/html', body: response })
        : route.abort()
    )
    await page.route('https://opendata.dwd.de/**', route => route.abort())
    await navigateToRegionalPage(page, 2)
    if (viewport.width === 1200) {
      await page.addStyleTag({ content: '.sea-area-filter__panel::-webkit-scrollbar { width: 18px; }' })
    }
    const report = page.locator('#regionalSeaReport-ostsee')
    const filter = report.locator('.sea-area-filter')
    const filterToggle = filter.getByRole('button', { name: /Gebiete auswählen/ })
    const panel = filter.locator('.sea-area-filter__panel')
    await filterToggle.click()
    if ((await filter.locator('.sea-area-filter__option').getByRole('checkbox').count()) !== 23) {
      throw new Error('Large filter fixture must contain 23 sea areas')
    }
    const carouselTransform = await page.locator('.carousel').evaluate(element => element.style.transform)
    await filterToggle.focus()
    await page.keyboard.press('ArrowRight')
    if (await page.locator('.carousel').evaluate(element => element.style.transform) !== carouselTransform) {
      throw new Error('Arrow keys on the area-selection button must not navigate pages')
    }
    if (viewport.width === 375) {
      await page.waitForFunction(() => {
        const panel = document.querySelector(
          '#regionalSeaReport-ostsee .sea-area-filter__panel'
        )
        return Boolean(
          panel &&
          Number.parseFloat(panel.style.maxHeight) <= window.innerHeight * 0.8 + 1
        )
      })
      const panelBounds = await panel.boundingBox()
      if (!panelBounds || panelBounds.height > viewport.height * 0.8 + 1) {
        throw new Error(
          `Large mobile filter panel should stay within 80% of the viewport: ${JSON.stringify({ panelBounds, viewport })}`
        )
      }
    }
    const assertButtonSpacing = async () => {
      const buttons = await filter.locator('.sea-area-filter__only').evaluateAll(elements =>
        elements.map(element => {
          const rect = element.getBoundingClientRect()
          return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
        })
      )
      const firstActionGap = await filter.locator('.sea-area-filter__option').first().evaluate(option => {
        const label = option.querySelector('label')
        const button = option.querySelector('.sea-area-filter__only')
        if (!label?.lastChild || !button) {
          return Number.POSITIVE_INFINITY
        }
        const range = document.createRange()
        range.selectNodeContents(label.lastChild)
        return button.getBoundingClientRect().left - range.getBoundingClientRect().right
      })
      if (firstActionGap < 0 || firstActionGap > 24) {
        throw new Error(`Area name and its only-this button should stay grouped: ${firstActionGap}px apart`)
      }
      for (let first = 0; first < buttons.length; first += 1) {
        for (let second = first + 1; second < buttons.length; second += 1) {
          const a = buttons[first]
          const b = buttons[second]
          if (a.left < b.right && b.left < a.right &&
              Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom) < 3) {
            throw new Error('Only-this buttons need visible vertical spacing')
          }
        }
      }
    }
    await assertButtonSpacing()
    const labelLines = await filter.getByText('Mecklenburger Bucht', { exact: true }).evaluate(label => {
      const range = document.createRange()
      range.selectNodeContents(label.lastChild)
      return range.getClientRects().length
    })
    if (viewport.width === 1200) {
      const gutter = await panel.evaluate(element => {
        const style = getComputedStyle(element)
        return element.offsetWidth - element.clientWidth -
          parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth)
      })
      assert.ok(gutter >= 18, `Desktop filter must reserve scrollbar width: ${gutter}px`)
      const columns = await filter.locator('.sea-area-filter__options').evaluate(element =>
        getComputedStyle(element).gridTemplateColumns.split(' ').length
      )
      if (columns < 2 || labelLines !== 1) {
        throw new Error(`Desktop filter should use multiple columns without wrapping long names: ${columns} columns, ${labelLines} lines`)
      }
      const listWidth = (await panel.boundingBox()).width
      await filter.getByRole('button', { name: 'Karte', exact: true }).click()
      await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
      assert.ok(Math.abs((await panel.boundingBox()).width - listWidth) <= 1, 'Map must preserve the large list panel width')
      await filter.getByRole('button', { name: 'Liste', exact: true }).click()
      assert.ok(Math.abs((await panel.boundingBox()).width - listWidth) <= 1, 'Returning to the list must preserve its width')
      await filter.locator('.sea-area-filter__only').last().focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Tab')
      const tabState = await page.evaluate(() => ({
        scrollLeft: document.querySelector('#viewport').scrollLeft,
        focusedPage: document.activeElement.closest('.page')?.dataset.page
      }))
      if (tabState.scrollLeft !== 0 || (tabState.focusedPage && tabState.focusedPage !== '2')) {
        throw new Error(`Tab must not focus or scroll to an inactive page: ${JSON.stringify(tabState)}`)
      }
    }
    const checkbox = filter.getByRole('checkbox', { name: 'Seegebiet 16', exact: true })
    await checkbox.scrollIntoViewIfNeeded()
    const before = await panel.evaluate(element => element.scrollTop)
    await checkbox.uncheck()
    const after = await panel.evaluate(element => element.scrollTop)
    if (Math.abs(before - after) > 1 || (viewport.width === 375 && before === 0)) {
      throw new Error(`Changing an area must preserve menu scroll: ${before} -> ${after}`)
    }
    await filter.getByRole('button', { name: 'Nur Seegebiet 16 anzeigen' }).click()
    if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 1 ||
        !(await checkbox.isChecked())) {
      throw new Error('Only-this action must immediately show exactly its own area')
    }
    await filter.getByRole('checkbox', { name: 'Seegebiet 17', exact: true }).check()
    if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 2) {
      throw new Error('Additional areas must be selectable after only-this')
    }
    await page.keyboard.press('Escape')
    if (await filterToggle.getAttribute('aria-expanded') !== 'false' ||
        !(await filter.locator('.sea-area-filter__panel').evaluate(element => element.hidden)) ||
        !(await filterToggle.evaluate(element => element === document.activeElement)) ||
        (await report.locator('tr.ostsee-ts-area:visible').count()) !== 2) {
      throw new Error('Escape must close the regional filter, restore focus and preserve the selection')
    }
    await filterToggle.click()
    await filter.getByRole('button', { name: 'Alle anzeigen' }).click()
    if ((await report.locator('tr.ostsee-ts-area:visible').count()) !== 23) {
      throw new Error('Show all must restore all 23 areas')
    }
    const assertPanelBounds = async () => {
      const panelBounds = await panel.boundingBox()
      const pageBounds = await page.locator('.page[data-page="2"] .sea-region-page').boundingBox()
      if (!panelBounds || !pageBounds ||
          panelBounds.x < pageBounds.x - 1 ||
          panelBounds.x + panelBounds.width > pageBounds.x + pageBounds.width + 1 ||
          panelBounds.y < pageBounds.y - 1 ||
          panelBounds.y + panelBounds.height > pageBounds.y + pageBounds.height + 1) {
        throw new Error(`Large filter must fit inside the page: ${JSON.stringify({ panelBounds, pageBounds })}`)
      }
    }
    await assertPanelBounds()
    if (viewport.width === 375) {
      await filterToggle.click()
      await report.locator('.sea-region-report__situation summary').click()
      await filterToggle.click()
      await assertPanelBounds()
      await filterToggle.click()
      await report.locator('.sea-region-report__situation summary').click()
      await filterToggle.click()
    }
    if (viewport.width === 375) {
      await page.setViewportSize({ width: 667, height: 375 })
      await page.waitForTimeout(300)
    }
    await assertPanelBounds()
    await assertButtonSpacing()
    if (viewport.width === 1200) {
      await page.evaluate(() => document.activeElement?.blur())
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(300)
      const pageState = await page.evaluate(() => ({
        previousInert: document.querySelector('.page[data-page="2"]').inert,
        currentInert: document.querySelector('.page[data-page="3"]').inert
      }))
      if (!pageState.previousInert || pageState.currentInert) {
        throw new Error(`Changing pages must enable the new page for keyboard focus: ${JSON.stringify(pageState)}`)
      }
      const newPageCard = page.locator('.page[data-page="3"] .card[tabindex]').first()
      await newPageCard.focus()
      if (!(await newPageCard.evaluate(element => element === document.activeElement))) {
        throw new Error('Controls on the newly selected page must accept keyboard focus')
      }
      await page.keyboard.press('ArrowLeft')
      await page.waitForTimeout(300)
      const returnedPageInert = await page.locator('.page[data-page="2"]').evaluate(element => element.inert)
      if (returnedPageInert) {
        throw new Error('Returning to a page must restore keyboard access')
      }
    }
    await context.close()
  }
  console.log('US-036 large sea-area filter smoke checks passed')
}

async function runNordatlantikAreaGroupsCheck (browser) {
  const groups = [
    ['Ärmelkanal', ['Str. v. Dover', 'Engl. Kanal-Ost', 'Engl. Kanal-West']],
    ['Irland, Irische See & Keltische See', ['Irland-NW', 'Isle of Man-S', 'Irland-SW', 'Irland-S', 'Great Sole Bank']],
    ['Biskaya & Galicien', ['FitzRoy', 'Biskaya', 'Finisterre']],
    ['Portugal & Madeira', ['Portugal-W', 'Kap Sao Vicente', 'zwischen Portugal und Madeira', 'Madeira-N']],
    ['Gibraltar & Marokko', ['Westl. Gibraltar', 'Gibraltar', 'Casablanca-NW', 'Agadir-SW']],
    ['Kanarische Inseln', ['Kanaren-NE', 'Teneriffa-NE', 'La Palma-N', 'Fuerteventura-S']]
  ]
  const fixture = fs.readFileSync(
    path.join(root, 'tests', 'fixtures', 'dwd', 'streckenwetterbericht.html'),
    'utf8'
  )
  const rows = fixture.match(
    /<tr>\s*<td colspan="7">Westlich Engl\. Kanal[\s\S]*?(?=<\/table>)/
  )[0]
  for (const viewport of [{ width: 1200, height: 800 }, { width: 320, height: 667 }]) {
    let names = groups.flatMap(([, members]) => members).reverse()
    const isMobile = viewport.width === 320
    const context = await browser.newContext({
      viewport, isMobile, hasTouch: isMobile, serviceWorkers: 'block'
    })
    try {
      const page = await context.newPage()
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'onLine', {
          get: () => localStorage.getItem('test-offline') !== '1'
        })
      })
      await page.route('https://www.dwd.de/**', route =>
        route.request().url().includes('streckenseewetterbericht')
          ? route.fulfill({
              contentType: 'text/html',
              body: fixture.replace(rows, names.map(name =>
                rows.replace('Westlich Engl. Kanal', name)).join(''))
            })
          : route.abort()
      )
      await page.route('https://opendata.dwd.de/**', route => route.abort())
      await navigateToRegionalPage(page, 3)
      const report = page.locator('#nordatlantikReport')
      const filter = report.locator('.sea-area-filter')
      const panel = filter.locator('.sea-area-filter__panel')
      const toggle = filter.getByRole('button', { name: /Gebiete auswählen/ })
      const areaInputs = filter.locator('.sea-area-filter__option input')
      const groupInputs = filter.locator('.sea-area-filter__group-toggle')
      const groupInput = label => filter.getByRole('checkbox', {
        name: new RegExp(`^${label} · \\d+$`)
      })
      const assertSelection = async expected => {
        assert.deepEqual(await areaInputs.evaluateAll(inputs =>
          inputs.filter(input => input.checked).map(input => input.value)
        ), groups.flatMap(([, members]) =>
          names.filter(name => members.includes(name) && expected.includes(name)))
          .concat(expected.filter(name => !groups.some(([, members]) => members.includes(name)))))
        assert.deepEqual(await report.locator('tr.ostsee-ts-area:visible .ostsee-ts-area-name')
          .allTextContents(), expected, 'Filtering must retain the report order')
      }
      const groupStates = () => groupInputs.evaluateAll(inputs => inputs.map(input => ({
        name: input.value, checked: input.checked,
        mixed: input.indeterminate, disabled: input.disabled
      })))
      const activateGroup = async label => {
        const input = groupInput(label)
        if (isMobile) {
          await input.locator('..').tap()
        } else {
          await input.focus()
          await page.keyboard.press('Space')
        }
      }
      await toggle.click()
      assert.deepEqual(await filter.locator('.sea-area-filter__group-label').allTextContents(),
        groups.map(([label, members]) => `${label} · ${members.length}`))
      const weatherBefore = await report.locator('.nordatlantik-report__situation').innerHTML()
      const mapsBefore = await page.locator('.nordatlantik-grid').innerHTML()
      const carouselBefore = await page.locator('.carousel').evaluate(element => element.style.transform)
      await assertSelection(names)
      for (const [label, members] of groups) {
        await activateGroup(label)
        await assertSelection(names.filter(name => !members.includes(name)))
        assert.equal(await groupInput(label).evaluate(input => input.indeterminate), false)
        await activateGroup(label)
        await assertSelection(names)
        assert.equal(await page.locator('.carousel').evaluate(element => element.style.transform), carouselBefore)
      }
      await filter.getByRole('checkbox', { name: 'Str. v. Dover', exact: true }).uncheck()
      assert.equal(await groupInput('Ärmelkanal').evaluate(input => input.indeterminate), true)
      await activateGroup('Ärmelkanal')
      await assertSelection(names)
      await groupInput('Ärmelkanal').focus()
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(100)
      assert.equal(await page.locator('.carousel').evaluate(element => element.style.transform), carouselBefore)
      await filter.getByRole('button', { name: 'Nur Biskaya anzeigen', exact: true }).click()
      await assertSelection(['Biskaya'])
      assert.equal(await groupInput('Biskaya & Galicien').evaluate(input => input.indeterminate), true)
      assert.equal(await filter.getByRole('checkbox', { name: 'Biskaya', exact: true }).isDisabled(), true)
      await activateGroup('Biskaya & Galicien')
      const biskayaNames = names.filter(name => groups[2][1].includes(name))
      await assertSelection(biskayaNames)
      assert.equal(await groupInput('Biskaya & Galicien').isDisabled(), true)
      assert.match(await filter.locator('.sea-area-filter__help').innerText(), /zuerst ein anderes Gebiet/)
      await groupInput('Biskaya & Galicien').evaluate(input => {
        input.checked = false
        input.dispatchEvent(new Event('change', { bubbles: true }))
      })
      await assertSelection(biskayaNames)
      assert.equal(await groupInput('Biskaya & Galicien').isChecked(), true)
      await filter.getByRole('checkbox', { name: 'Str. v. Dover', exact: true }).check()
      await activateGroup('Biskaya & Galicien')
      await assertSelection(['Str. v. Dover'])
      await filter.getByRole('button', { name: 'Alle anzeigen', exact: true }).click()
      assert.equal((await groupStates()).every(group => group.checked && !group.mixed), true)
      assert.equal(await report.locator('.nordatlantik-report__situation').innerHTML(), weatherBefore)
      assert.equal(await page.locator('.nordatlantik-grid').innerHTML(), mapsBefore)
      const layout = await panel.evaluate(element => {
        const bounds = element.getBoundingClientRect()
        return {
          fits: element.scrollWidth <= element.clientWidth,
          labels: [...element.querySelectorAll('.sea-area-filter__group-label')].every(label => {
            const rect = label.getBoundingClientRect()
            return rect.height >= 44 && rect.left >= bounds.left && rect.right <= bounds.right
          })
        }
      })
      assert.deepEqual(layout, { fits: true, labels: true })

      await filter.getByRole('checkbox', { name: 'Engl. Kanal-Ost', exact: true }).uncheck()
      await groupInput('Ärmelkanal').focus()
      await panel.evaluate(element => { element.scrollTop = 40 })
      const timeseries = report.locator('.ostsee-ts-wrap')
      await timeseries.evaluate(element => {
        element.scrollTop = 60
        element.scrollLeft = 80
      })
      const viewBefore = await timeseries.evaluate(element => [element.scrollTop, element.scrollLeft])
      const panelScrollBefore = await panel.evaluate(element => element.scrollTop)
      names = names.filter(name => name !== 'FitzRoy' && !groups[5][1].includes(name))
        .concat('Neues Testgebiet')
      await page.evaluate(() => window.dispatchEvent(new Event('online')))
      await filter.locator('.sea-area-filter__option input[value="Neues Testgebiet"]').waitFor({ state: 'attached' })
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
      assert.equal(await groupInput('Ärmelkanal').evaluate(input => input === document.activeElement), true)
      assert.equal(await panel.evaluate(element => element.scrollTop), panelScrollBefore)
      assert.deepEqual(await timeseries.evaluate(element => [element.scrollTop, element.scrollLeft]), viewBefore)
      assert.equal(await groupInput('Kanarische Inseln').count(), 0)
      assert.equal(await filter.getByRole('checkbox', { name: 'Biskaya & Galicien · 2', exact: true }).count(), 1)
      assert.equal(await groupInput('Weitere Seegebiete').isChecked(), true)
      const selected = names.filter(name => name !== 'Engl. Kanal-Ost')
      await assertSelection(selected)
      await activateGroup('Weitere Seegebiete')
      await assertSelection(selected.filter(name => name !== 'Neues Testgebiet'))
      await activateGroup('Weitere Seegebiete')
      await assertSelection(selected)
      const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('dwdSeaAreaFilter:nordatlantik')))
      assert.deepEqual(stored.excluded, ['Engl. Kanal-Ost'])
      assert.deepEqual(stored.known, names, 'Only individual area names may be stored')
      const savedGroupStates = await groupStates()
      await page.keyboard.press('Escape')
      assert.equal(await panel.evaluate(element => element.hidden), true)
      assert.equal(await toggle.evaluate(element => element === document.activeElement), true)
      await page.evaluate(() => document.activeElement.blur())
      await page.keyboard.press('ArrowLeft')
      await page.waitForTimeout(100)
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(100)
      await assertSelection(selected)
      await navigateToRegionalPage(page, 3)
      await toggle.click()
      await assertSelection(selected)
      assert.deepEqual(await groupStates(), savedGroupStates)
      await page.evaluate(() => localStorage.setItem('test-offline', '1'))
      await navigateToRegionalPage(page, 3)
      await toggle.click()
      await assertSelection(selected)
      assert.deepEqual(await groupStates(), savedGroupStates)
      assert.match(await report.locator('.nordatlantik-report__status').innerText(), /^Offline · DWD:/)
    } finally {
      await context.close()
    }
  }
  console.log('US-042 Nordatlantik group selection checks passed (desktop and touch)')
}

;(async () => {
  if (process.argv.includes('--export-weather-legend-preview')) {
    process.stdout.write(createSeaWeatherLegendPreview(fs.readFileSync(path.join(root, 'index.html'), 'utf8')))
    return
  }
  const server = createServer()
  const preview = process.argv.includes('--weather-legend-preview')
  const host = preview ? process.env.US033_TEST_HOST || '127.0.0.1' : '127.0.0.1'
  await new Promise(resolve => server.listen(port, host, resolve))
  if (preview) {
    console.log(`Fixed sea-weather examples: http://${host}:${port}/${weatherPreviewPath}`)
    return
  }

  const browsers = []
  const failures = []
  const colorsOnly = process.argv.includes('--colors-only')
  const weatherLegendOnly = process.argv.includes('--weather-legend-only')
  const groupsOnly = colorsOnly || weatherLegendOnly || process.argv.includes('--groups-only')
  const upperAirOnly = colorsOnly || weatherLegendOnly || process.argv.includes('--upperair-only')
  const attempt = async (name, check) => {
    try {
      await check()
    } catch (error) {
      failures.push(name)
      console.error(`FAILED ${name}\n${error.stack || error}`)
    }
  }
  try {
    const browser = await chromium.launch({ headless: true })
    browsers.push(browser)
    if (colorsOnly || (!groupsOnly && !upperAirOnly)) {
      await attempt('chromium sea weather colors', () => runSeaWeatherColorsCheck(browser))
    }
    if (weatherLegendOnly || (!groupsOnly && !upperAirOnly)) {
      await attempt('chromium sea weather legend', () => runSeaWeatherLegendCheck(browser))
    }
    if (!groupsOnly) {
      await attempt('chromium upper-air legend', () => runUpperAirLegendCheck(browser, navigateToRegionalPage))
    }
    if (!upperAirOnly) {
      await attempt('chromium regional groups', () => runRegionalAreaGroupsCheck(browser, navigateToRegionalPage, false))
      await attempt('chromium Wetterlage & Seewetter groups', () => runBodenAreaGroupsCheck(browser, navigateToRegionalPage, false))
      await attempt('chromium Nordatlantik groups', () => runNordatlantikAreaGroupsCheck(browser))
      if (!groupsOnly) {
        await attempt('chromium carousel navigation', () => runCarouselNavigationCheck(browser))
        await attempt('chromium last carousel page', () => runLastCarouselPageCheck(browser))
        await attempt('chromium map focus indicators', () => runMapFocusIndicatorCheck(browser))
        await attempt('chromium inline image selection', () => runInlineImageSelectionCheck(browser))
        await attempt('chromium desktop', () => runDesktopCheck(browser))
        await attempt('chromium mobile', () => runMobileCheck(browser))
        await attempt('chromium Nordatlantik mobile', () => runNorthAtlanticMobileCheck(browser))
        await attempt('chromium sea-area filter', () => runSeaAreaFilterCheck(browser))
        await attempt('chromium large sea-area filter', () => runLargeSeaAreaFilterCheck(browser))
      }
    }

    const webkitBrowser = await webkit.launch({ headless: true })
    browsers.push(webkitBrowser)
    if (colorsOnly || (!groupsOnly && !upperAirOnly)) {
      await attempt('webkit sea weather colors', () => runSeaWeatherColorsCheck(webkitBrowser, devices['iPhone 13']))
    }
    if (weatherLegendOnly || (!groupsOnly && !upperAirOnly)) {
      await attempt('webkit sea weather legend', () => runSeaWeatherLegendCheck(webkitBrowser, devices['iPhone 13']))
    }
    if (!groupsOnly) {
      await attempt('webkit upper-air legend', () => runUpperAirLegendCheck(webkitBrowser, navigateToRegionalPage))
    }
    if (!upperAirOnly) {
      await attempt('webkit regional groups', () => runRegionalAreaGroupsCheck(webkitBrowser, navigateToRegionalPage, true))
      await attempt('webkit Wetterlage & Seewetter groups', () => runBodenAreaGroupsCheck(webkitBrowser, navigateToRegionalPage, true))
      await attempt('webkit Nordatlantik groups', () => runNordatlantikAreaGroupsCheck(webkitBrowser))
      if (!groupsOnly) {
        await attempt('webkit last carousel page', () => runLastCarouselPageCheck(webkitBrowser))
        await attempt('webkit map focus indicators', () => runMapFocusIndicatorCheck(webkitBrowser))
        await attempt('webkit inline image selection', () => runInlineImageSelectionCheck(webkitBrowser))
        const iphone = devices['iPhone 13']
        await attempt('webkit iPhone sea-area filter', () => runSeaAreaFilterCheck(
          webkitBrowser,
          {
            userAgent: iphone.userAgent,
            viewport: iphone.viewport,
            screen: iphone.screen,
            deviceScaleFactor: iphone.deviceScaleFactor,
            isMobile: iphone.isMobile,
            hasTouch: iphone.hasTouch
          },
          'WebKit iPhone-profile'
        ))
      }
    }
  } finally {
    await Promise.all(browsers.map(browser => browser.close()))
    await new Promise(resolve => server.close(resolve))
  }
  if (failures.length > 0) {
    throw new Error(`${failures.length} browser check(s) failed: ${failures.join(', ')}`)
  }
})().catch(error => {
  console.error(error)
  process.exit(1)
})
