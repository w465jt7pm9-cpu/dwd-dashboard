const assert = require('assert/strict')
const fs = require('fs')
const http = require('http')
const path = require('path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const fixture = name => fs.readFileSync(path.join(root, 'tests', 'fixtures', 'dwd', name), 'utf8')
const row = (name, position) => `<tr><td colspan="7">${name} ${position} WT: 11 C</td></tr>` +
  '<tr><td>Fr</td><td>00</td><td>W</td><td>4</td><td>5</td><td>1</td><td>SH</td></tr>'
const extraTimes = ['Fr 12', 'Fr 18', 'Sa 00', 'Sa 06', 'Sa 12', 'Sa 18', 'So 00', 'So 06', 'So 12', 'So 18']
  .map(time => {
    const [day, hour] = time.split(' ')
    return `<tr><td>${day}</td><td>${hour}</td><td>W</td><td>4</td><td>5</td><td>1</td><td>SH</td></tr>`
  }).join('')
const extraAreas = row('Testgebiet Nord mit besonders langem Namen', '(55.51N 6.01E)') +
  row('Testgebiet Sued', '(55.52N 6.02E)') +
  row('Dogger', '(55.20N 1.80E)')
const regional = fixture('regional-nordsee-forecast.html').replace('</table>', extraTimes + extraAreas + row('Ohne Position', '') + '</table>')
const east = regional
const atlantic = fixture('streckenwetterbericht.html').replace('</table>',
  extraAreas + row('Südlicher Testpunkt', '(27.50N 14.20W)') + row('Ohne Position', '') + '</table>')

function createServer () {
  const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }
  return http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const target = path.resolve(root, pathname === '/' ? 'index.html' : pathname.slice(1))
    if (!target.startsWith(root + path.sep)) return response.writeHead(403).end()
    fs.readFile(target, (error, content) => {
      if (error) return response.writeHead(404).end()
      response.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream' })
      response.end(content)
    })
  })
}

async function mockDwd (page, regionalFixture = regional) {
  await page.addInitScript(({ regional, east, atlantic }) => {
    const originalFetch = window.fetch
    window.fetch = (input, options) => {
      const url = typeof input === 'string' ? input : input.url
      if (url.startsWith('https://www.dwd.de/') || url.startsWith('https://opendata.dwd.de/')) {
        if (!navigator.onLine) return Promise.reject(new TypeError('Offline'))
        if (url.includes('streckenseewetterbericht')) return Promise.resolve(new Response(atlantic, { headers: { 'Content-Type': 'text/html' } }))
        if (url.includes('seevorhersage') || url.includes('seewettermittelmeer')) {
          return Promise.resolve(new Response(url.includes('seewettermittelmeerost') ? east : regional, { headers: { 'Content-Type': 'text/html' } }))
        }
        return Promise.reject(new TypeError('Unmocked DWD request'))
      }
      return originalFetch(input, options)
    }
  }, { regional: regionalFixture, east, atlantic })
  await page.route('https://**', route => route.abort())
}

async function checkStableViewSwitch (filter, label, { checkListReachable = false } = {}) {
  const listButton = filter.locator('.sea-area-filter__list-view')
  const mapButton = filter.locator('.sea-area-filter__map-view')
  const panel = filter.locator('.sea-area-filter__panel')
  if (await listButton.getAttribute('aria-pressed') !== 'true') await listButton.click()
  await panel.evaluate(element => { element.scrollTop = 0 })
  const measure = () => panel.evaluate(element => {
    const panel = element.getBoundingClientRect()
    const list = element.querySelector('.sea-area-filter__list-view').getBoundingClientRect()
    const map = element.querySelector('.sea-area-filter__map-view').getBoundingClientRect()
    return { top: panel.top, height: panel.height, left: panel.left, width: panel.width, list: list.top, map: map.top }
  })
  const before = await measure()
  await mapButton.click()
  await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
  const map = await measure()
  await listButton.click()
  const after = await measure()
  const stableDimensions = ['top', 'height', 'list', 'map', 'left', 'width']
  for (const [view, layout] of [['map', map], ['list', after]]) {
    for (const key of stableDimensions) {
      assert.ok(Math.abs(layout[key] - before[key]) <= 1,
        `${label}: ${key} moves in ${view}: ${JSON.stringify({ before, layout })}`)
    }
  }
  if (checkListReachable) {
    const lastOptionVisible = await panel.evaluate(element => {
      element.scrollTop = element.scrollHeight
      const options = element.querySelectorAll('.sea-area-filter__option')
      const last = options[options.length - 1].getBoundingClientRect()
      const bounds = element.getBoundingClientRect()
      return last.top >= bounds.top && last.bottom <= bounds.bottom
    })
    assert.ok(lastOptionVisible, `${label}: the last list option remains reachable`)
    await panel.evaluate(element => { element.scrollTop = 0 })
  }
  await mapButton.click()
  await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
}

async function assertMapCovered (surface, label) {
  const transparent = await surface.locator('canvas').evaluate(canvas => {
    const { width, height } = canvas
    const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
    const isTransparent = (x, y) => pixels[(y * width + x) * 4 + 3] !== 255
    for (let x = 0; x < width; x++) {
      if (isTransparent(x, 0) || isTransparent(x, height - 1)) return true
    }
    for (let y = 0; y < height; y++) {
      if (isTransparent(0, y) || isTransparent(width - 1, y)) return true
    }
    return false
  })
  assert.equal(transparent, false, `${label}: map has no uncovered edge`)
}

async function runBrowserChecks (engine, name, url) {
  const browser = await engine.launch()
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    await mockDwd(page)
    await page.goto(url)
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 30000 })
    const reports = [
      ['nordsee', '#regionalSeaReport-nordsee', 5],
      ['ostsee', '#regionalSeaReport-ostsee', 5],
      ['nordatlantik', '#nordatlantikReport', 6],
      ['mittelmeer-west', '#regionalSeaReport-mittelmeer-west', 5],
      ['mittelmeer-ost', '#regionalSeaReport-mittelmeer-ost', 5]
    ]
    for (const [key, selector, count] of reports) {
      await page.evaluate(() => document.activeElement.blur())
      await page.keyboard.press('ArrowRight')
      const filter = page.locator(`${selector} .sea-area-filter`)
      const toggle = filter.locator('.sea-area-filter__toggle')
      await toggle.waitFor({ state: 'visible' })
      await page.waitForFunction(selector => {
        const page = document.querySelector(selector)?.closest('.page')
        return page && !page.inert && Math.abs(page.getBoundingClientRect().left) <= 1
      }, selector, { timeout: 5000 })
      if (key === 'nordsee') {
        const area = page.locator(`${selector} .ostsee-ts-area__label`).filter({ hasText: 'Dt.Bucht-Nord' })
        const areaButton = area.getByRole('button', { name: 'Dt.Bucht-Nord', exact: true })
        const climateValue = area.locator('.water-climate__value')
        const climateNote = area.locator('.water-climate p')
        assert.match(await climateValue.innerText(), /↓ −\d,\d °C/)
        assert.match(await climateValue.getAttribute('aria-label'), /kühler als das Klimamittel/)
        assert.equal(await climateNote.isHidden(), true)
        await climateValue.click()
        assert.equal(await areaButton.getAttribute('aria-expanded'), 'false', 'the delta does not open the details')
        const indicator = element => {
          const marker = getComputedStyle(element, '::before')
          const button = element.getBoundingClientRect()
          const name = element.querySelector('.ostsee-ts-area-name').getBoundingClientRect()
          return {
            beforeName: marker.content === '""' && name.left > button.left &&
              name.left < element.closest('th').getBoundingClientRect().right,
            pointsDown: new DOMMatrixReadOnly(marker.transform).b > 0
          }
        }
        assert.deepEqual(await areaButton.evaluate(indicator), { beforeName: true, pointsDown: true })
        await areaButton.focus()
        assert.notEqual(await areaButton.evaluate(element => getComputedStyle(element).outlineStyle), 'none',
          'keyboard focus is visible')
        await page.keyboard.press('Enter')
        assert.equal(await areaButton.getAttribute('aria-expanded'), 'true', 'keyboard opens climate details')
        assert.equal(await climateNote.isVisible(), true)
        assert.equal(await areaButton.isVisible(), true, 'the area name remains visible when open')
        assert.deepEqual(await areaButton.evaluate(indicator), { beforeName: true, pointsDown: false })
        assert.match(await climateNote.innerText(), /^Klimamittel für den gesamten November: \d+,\d °C \(1991–2020\)$/)
        const font = element => {
          const { fontSize, fontWeight } = getComputedStyle(element)
          return { fontSize, fontWeight }
        }
        assert.deepEqual(await climateNote.evaluate(font), await area.locator('.ostsee-ts-meta').evaluate(font),
          'expanded climate details use the same compact typography as the water temperature')
        await page.keyboard.press('Enter')
        assert.equal(await climateNote.isHidden(), true)
        const nameBounds = await areaButton.boundingBox()
        const minHeight = await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches ? 44 : 24)
        assert.ok(nameBounds.height >= minHeight, 'the area name has a usable touch target')
        const besideName = { x: nameBounds.width - 3, y: nameBounds.height / 2 }
        await areaButton.tap({ position: besideName })
        assert.equal(await climateNote.isVisible(), true, 'tapping beside the area name opens the details')
        await climateValue.tap()
        assert.equal(await climateNote.isVisible(), true, 'the delta does not close the details')
        await areaButton.tap({ position: besideName })
        assert.equal(await climateNote.isHidden(), true)
        const missing = page.locator(`${selector} .ostsee-ts-area__label`).filter({ hasText: 'Ohne Position' })
        assert.match(await missing.locator('.water-climate__value').innerText(), /Klimareferenz nicht verfügbar/)
        await missing.getByRole('button', { name: 'Ohne Position', exact: true }).click()
        assert.equal(await missing.locator('.water-climate p').isVisible(), true)
        const longName = page.locator(`${selector} .ostsee-ts-area__label`)
          .filter({ hasText: 'Testgebiet Nord mit besonders langem Namen' })
        for (const [theme, width] of [['day', 320], ['night', 393]]) {
          await page.evaluate(theme => {
            document.documentElement.dataset.theme = theme
            document.documentElement.style.fontSize = '20px'
          }, theme)
          await page.setViewportSize({ width, height: 568 })
          for (const label of [area, missing, longName]) {
            const layout = await label.evaluate(element => {
              const label = element.getBoundingClientRect()
              const disclosure = element.querySelector('.water-climate__toggle').getBoundingClientRect()
              const areaName = element.querySelector('.ostsee-ts-area-name')
              const scroller = element.closest('.ostsee-ts-wrap')
              scroller.scrollLeft = 0
              const wrap = scroller.getBoundingClientRect()
              const times = Array.from(element.closest('table').querySelectorAll('thead tr:first-child th:not(:first-child)'))
              const completeTimes = times.filter(time => time.getBoundingClientRect().right <= wrap.right + 1).length
              const range = document.createRange()
              range.selectNodeContents(areaName)
              return {
                name: areaName.textContent,
                labelWidth: label.width,
                totalTimes: times.length,
                completeTimes,
                extends: disclosure.right > label.right,
                fits: disclosure.right <= wrap.right + 1 &&
                  [...range.getClientRects()].every(rect => rect.left >= label.left - 1 && rect.right <= disclosure.right + 1),
                height: disclosure.height
              }
            })
            assert.ok(layout.fits && layout.extends && layout.totalTimes >= 10 &&
              layout.completeTimes >= (width === 320 ? 2 : 3) && layout.height >= minHeight,
              `${name} ${theme}: readable climate and time columns: ${JSON.stringify(layout)}`)
          }
        }
        await page.evaluate(() => { document.documentElement.style.fontSize = '' })
        await page.setViewportSize({ width: 393, height: 852 })
        await areaButton.scrollIntoViewIfNeeded()
        const sticky = await area.evaluate(element => {
          const wrap = element.closest('.ostsee-ts-wrap')
          wrap.scrollLeft = 0
          const left = element.getBoundingClientRect().left
          wrap.scrollLeft = 180
          const label = element.getBoundingClientRect()
          const button = element.querySelector('.water-climate__toggle')
          const target = button.getBoundingClientRect()
          const hit = document.elementFromPoint(target.right - 3, target.top + target.height / 2)
          const result = {
            scroll: wrap.scrollLeft,
            shift: label.left - left,
            targetExtends: target.right > label.right,
            targetHit: button.contains(hit)
          }
          wrap.scrollLeft = 0
          return result
        })
        assert.ok(sticky.scroll > 0 && Math.abs(sticky.shift) <= 1 && sticky.targetExtends && sticky.targetHit,
          `${name}: the overflow stays clickable when the label sticks: ${JSON.stringify(sticky)}`)
        const corner = await area.evaluate(async element => {
          const wrap = element.closest('.ostsee-ts-wrap')
          const header = wrap.querySelector('thead tr:first-child')
          const blank = header.cells[0]
          const before = { left: wrap.scrollLeft, top: wrap.scrollTop }
          const { left, right, top, height } = blank.getBoundingClientRect()
          const y = top + height / 2
          wrap.scrollTop += element.getBoundingClientRect().top - top
          const results = []
          for (const offset of [0, 180, 0]) {
            wrap.scrollLeft = offset
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            const hits = document.elementsFromPoint((left + right) / 2, y)
            results.push({
              scroll: wrap.scrollLeft,
              label: hits.includes(element),
              headerInCorner: hits.some(hit => hit.closest('tr') === header),
              headerAlongside: document.elementsFromPoint(right + 8, y)
                .some(hit => hit.closest('tr') === header && hit.closest('th') !== blank)
            })
          }
          wrap.scrollLeft = before.left
          wrap.scrollTop = before.top
          return results
        })
        assert.ok(corner[1].scroll > 0 && corner[2].scroll === 0 &&
          corner.every(sample => sample.label && !sample.headerInCorner && sample.headerAlongside),
        `${name}: only the scrolled row label shows through the top-left corner: ${JSON.stringify(corner)}`)
        await areaButton.focus()
        await page.keyboard.press('Enter')
        const timeseries = page.locator(`${selector} .ostsee-ts-wrap`)
        const bottom = await timeseries.evaluate(element => {
          element.scrollTop = element.scrollHeight
          return element.scrollTop
        })
        assert.ok(bottom > 0, 'the expanded report can scroll vertically')
        await context.setOffline(true)
        await page.waitForFunction(() => document.querySelector('#regionalSeaReport-nordsee .sea-region-report__status')?.textContent.includes('Offline'))
        assert.equal(await climateNote.isVisible(), true, 'climate details stay open after refresh')
        assert.equal(await areaButton.evaluate(element => element === document.activeElement), true, 'climate focus survives refresh')
        assert.equal(await timeseries.evaluate(element => element.scrollTop), bottom,
          'refresh preserves the scroll position at the bottom of the expanded report')
        await context.setOffline(false)
        await page.waitForFunction(() => !document.querySelector('#regionalSeaReport-nordsee .sea-region-report__status')?.textContent.includes('Offline'))
        assert.equal(await climateNote.isVisible(), true)
        await areaButton.press('Enter')
      }
      await toggle.click()
      assert.equal(await page.locator('#pageSwitcherToggle').isHidden(), true, `${key}: page switcher is unavailable while the filter is open`)
      const actualNames = await filter.locator('.sea-area-filter__option input').evaluateAll(inputs => inputs.map(input => input.value))
      assert.equal(actualNames.length, count, `${key}: ${actualNames.join(', ')}`)
      assert.equal(await filter.locator('.sea-area-filter__list-view').getAttribute('aria-pressed'), 'true')
      assert.match(await filter.locator('.sea-area-filter__list').innerText(), /Keine gültige DWD-Referenzposition/)
      assert.equal(await filter.getByRole('checkbox', { name: 'Ohne Position', exact: true }).count(), 1)
      if (key === 'nordatlantik') {
        await page.setViewportSize({ width: 1032, height: 1376 })
        await page.waitForFunction(() => !document.querySelector('.carousel')
          .getAnimations().some(animation => animation.playState === 'running'))
        const width = await filter.locator('.sea-area-filter__panel').evaluate(panel => panel.getBoundingClientRect().width)
        assert.ok(width < 750, `${name}: North Atlantic list uses a geographic panel width before opening the map: ${width}`)
        await checkStableViewSwitch(filter, `${name} North Atlantic iPad`)
        const surface = filter.locator('.sea-area-map__surface')
        await assertMapCovered(surface, `${name} initial North Atlantic`)
        const allVisible = await surface.evaluate(element => {
          const bounds = element.getBoundingClientRect()
          return [...element.querySelectorAll('.sea-area-map__marker')].every(marker => {
            const rect = marker.getBoundingClientRect()
            return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
              rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
          })
        })
        assert.ok(allVisible, `${name}: every initial North Atlantic marker remains visible`)
        await surface.focus()
        for (let i = 0; i < 12; i++) await page.keyboard.press('-')
        for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) {
          for (let i = 0; i < 12; i++) await page.keyboard.press(key)
          await assertMapCovered(surface, `${name} zoomed out and panned ${key}`)
        }
        await page.keyboard.press('+')
        await assertMapCovered(surface, `${name} zoomed in`)
        await page.keyboard.press('Home')
        await assertMapCovered(surface, `${name} reset`)
        await page.setViewportSize({ width: 393, height: 852 })
      }
      await checkStableViewSwitch(filter, `${name} ${key} portrait`)
      assert.equal(await filter.getByRole('button', { name: 'Zurücksetzen' }).count(), 0, `${key}: no reset button`)
      assert.equal(await filter.locator('.sea-area-filter__list').isVisible(), false)
      assert.equal(await filter.locator('.sea-area-map__source').count(), 0, `${key}: no source line`)
      assert.match(await filter.locator('.sea-area-map__surface').getAttribute('aria-label'), /Natural Earth/)
      if (key === 'nordsee') {
        await filter.locator('.sea-area-map__surface').focus()
        await context.setOffline(true)
        await page.waitForFunction(() => document.querySelector('#regionalSeaReport-nordsee .sea-region-report__status')?.textContent.includes('Offline'))
        assert.match(await page.locator('#regionalSeaReport-nordsee .ostsee-ts-area__label')
          .filter({ hasText: 'Dt.Bucht-Nord' }).locator('.water-climate__value').innerText(), /↓ −\d,\d °C/,
        'the climate reference remains available offline')
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true', 'filter stays open after offline rerender')
        assert.equal(await page.locator('#pageSwitcherToggle').isHidden(), true, 'page switcher stays hidden after rerender')
        await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
        assert.equal(await filter.locator('.sea-area-filter__map-view').getAttribute('aria-pressed'), 'true', 'map survives offline rerender')
        await page.waitForFunction(() => document.activeElement.classList.contains('sea-area-map__surface'))
        await context.setOffline(false)
        await page.waitForFunction(() => !document.querySelector('#regionalSeaReport-nordsee .sea-region-report__status')?.textContent.includes('Offline'))
        await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
        await page.setViewportSize({ width: 568, height: 320 })
        await filter.locator('.sea-area-filter__map-close').waitFor({ state: 'visible' })
        await page.waitForFunction(() => {
          const carousel = document.querySelector('.carousel')
          return !carousel.getAnimations().some(animation => animation.playState === 'running')
        })
        await checkStableViewSwitch(filter, `${name} landscape`, { checkListReachable: true })
        await assertMapCovered(filter.locator('.sea-area-map__surface'), `${name} landscape`)
        const layout = await filter.locator('.sea-area-filter__panel').evaluate(panel => {
          const bounds = panel.getBoundingClientRect()
          const map = panel.querySelector('.sea-area-map__surface').getBoundingClientRect()
          return { fits: panel.scrollHeight <= panel.clientHeight + 1 && map.bottom <= bounds.bottom + 1, height: map.height }
        })
        assert.ok(layout.fits && layout.height >= 120, 'landscape map remains visible')
        await filter.locator('.sea-area-filter__map-close').click()
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
        assert.equal(await page.locator('#pageSwitcherToggle').isVisible(), true, `${key}: page switcher returns when the filter closes`)
        await page.setViewportSize({ width: 393, height: 852 })
        await toggle.click()
        await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
      }
      if (key === 'nordatlantik') {
        await page.setViewportSize({ width: 568, height: 320 })
        await filter.locator('.sea-area-filter__map-close').waitFor({ state: 'visible' })
        await assertMapCovered(filter.locator('.sea-area-map__surface'), `${name} North Atlantic landscape`)
        const allVisible = await filter.locator('.sea-area-map__surface').evaluate(surface => {
          const bounds = surface.getBoundingClientRect()
          return [...surface.querySelectorAll('.sea-area-map__marker')].every(marker => {
            const rect = marker.getBoundingClientRect()
            return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
              rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
          })
        })
        assert.ok(allVisible, 'reset includes southern areas even near the coastline extent')
        await page.setViewportSize({ width: 393, height: 852 })
        await page.waitForTimeout(100)
        await page.setViewportSize({ width: 375, height: 667 })
        await page.waitForTimeout(100)
        const compactLayout = await filter.locator('.sea-area-filter__panel').evaluate(panel => {
          const panelBounds = panel.getBoundingClientRect()
          const mapBounds = panel.querySelector('.sea-area-map__surface').getBoundingClientRect()
          return {
            bottomGap: panelBounds.bottom - mapBounds.bottom,
            leftGap: mapBounds.left - panelBounds.left,
            rightGap: panelBounds.right - mapBounds.right,
            status: panel.querySelector('.sea-area-filter__map-status').textContent,
            mapHidden: panel.querySelector('.sea-area-filter__map').hidden
          }
        })
        assert.ok(compactLayout.bottomGap <= 16,
          `iPhone SE map should use panel height without empty background: ${JSON.stringify(compactLayout)}`)
        assert.ok(compactLayout.leftGap <= 16 && compactLayout.rightGap <= 16,
          `iPhone SE map should use panel width without empty background: ${JSON.stringify(compactLayout)}`)
      }
      if (key === 'nordsee') {
        const single = filter.getByRole('button', { name: /^Dogger: ausgewählt$/ })
        await single.focus()
        await page.keyboard.press('Enter')
        const deselected = filter.getByRole('button', { name: /^Dogger: ausgeblendet$/ })
        assert.equal(await deselected.count(), 1)
        assert.match(await toggle.innerText(), new RegExp(`${count - 1} von ${count}`))
        await deselected.tap()
        assert.match(await toggle.innerText(), new RegExp(`${count} von ${count}`))
        const surface = filter.locator('.sea-area-map__surface')
        const carousel = await page.locator('#carousel').evaluate(element => element.style.transform)
        const before = await surface.locator('canvas').evaluate(canvas => canvas.toDataURL())
        if (name === 'Chromium') {
          const cdp = await context.newCDPSession(page)
          const bounds = await surface.boundingBox()
          const x = bounds.x + bounds.width / 2
          const y = bounds.y + bounds.height / 2
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 40, y: y + 15, id: 1 }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
          const panned = await surface.locator('canvas').evaluate(canvas => canvas.toDataURL())
          assert.notEqual(panned, before, 'one finger moves the map')
          await assertMapCovered(surface, 'one-finger pan')
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 30, y, id: 2 }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 30, y, id: 2 }, { x: x + 30, y, id: 3 }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 60, y, id: 2 }, { x: x + 60, y, id: 3 }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
          assert.notEqual(await surface.locator('canvas').evaluate(canvas => canvas.toDataURL()), panned, 'two fingers zoom')
          await assertMapCovered(surface, 'two-finger zoom')
          assert.match(await toggle.innerText(), new RegExp(`${count} von ${count}`), 'gestures do not select an area')
          assert.equal(await page.locator('#carousel').evaluate(element => element.style.transform), carousel, 'gestures do not navigate carousel')
          await surface.focus()
          await page.keyboard.press('Home')
          await cdp.detach()
        }
        await surface.focus()
        await page.keyboard.press('+')
        assert.notEqual(await surface.locator('canvas').evaluate(canvas => canvas.toDataURL()), before, 'keyboard zoom changes map')
        await page.keyboard.press('ArrowRight')
        assert.equal(await page.locator('#carousel').evaluate(element => element.style.transform), carousel, 'map keys do not navigate carousel')
        await page.keyboard.press('Home')
        assert.equal(await surface.locator('canvas').evaluate(canvas => canvas.toDataURL()), before, 'Home restores the initial map')
        await surface.focus()
        await page.keyboard.press('+')
      }
      const group = filter.locator('.sea-area-map__marker').filter({ hasText: /^[2-9][0-9]*$/ }).first()
      await group.focus()
      await page.keyboard.press('Enter')
      const dialog = filter.locator('.sea-area-map__dialog')
      assert.equal(await dialog.evaluate(element => element.open), true, `${key}: group dialog`)
      await page.waitForFunction(element => {
        const dialog = element.getBoundingClientRect()
        const map = element.parentElement.querySelector('.sea-area-map__surface').getBoundingClientRect()
        const x = (Math.max(0, map.left) + Math.max(Math.max(0, map.left), Math.min(innerWidth, map.right))) / 2
        const y = (Math.max(0, map.top) + Math.max(Math.max(0, map.top), Math.min(innerHeight, map.bottom))) / 2
        const expectedX = Math.max(8, Math.min(innerWidth - dialog.width - 8, x - dialog.width / 2))
        const expectedY = Math.max(8, Math.min(innerHeight - dialog.height - 8, y - dialog.height / 2))
        return Math.abs(dialog.left - expectedX) < 2 && Math.abs(dialog.top - expectedY) < 2
      }, await dialog.elementHandle())
      const dialogLayout = await dialog.evaluate(element => {
        const dialog = element.getBoundingClientRect()
        const map = element.parentElement.querySelector('.sea-area-map__surface').getBoundingClientRect()
        const centerX = (Math.max(0, map.left) + Math.min(innerWidth, map.right)) / 2
        const centerY = (Math.max(0, map.top) + Math.min(innerHeight, map.bottom)) / 2
        return {
          insideViewport: dialog.left >= 0 && dialog.top >= 0 &&
            dialog.right <= innerWidth && dialog.bottom <= innerHeight,
          overlapsMap: dialog.left < map.right && dialog.right > map.left &&
            dialog.top < map.bottom && dialog.bottom > map.top,
          centerX,
          centerY,
          dialog: { left: dialog.left, top: dialog.top, right: dialog.right, bottom: dialog.bottom },
          map: { left: map.left, top: map.top, right: map.right, bottom: map.bottom }
        }
      })
      assert.ok(dialogLayout.insideViewport && dialogLayout.overlapsMap,
        `${key}: group dialog starts visibly over the map: ${JSON.stringify(dialogLayout)}`)
      const groupNames = await dialog.locator('input').evaluateAll(inputs => inputs.map(input => input.value))
      const item = dialog.locator('input').first()
      const areaName = await item.inputValue()
      const zoomedCanvas = key === 'nordsee'
        ? await filter.locator('.sea-area-map__surface canvas').evaluate(canvas => canvas.toDataURL())
        : null
      await item.uncheck()
      assert.equal(await dialog.evaluate(element => element.open), true, `${key}: dialog stays open`)
      assert.match(await toggle.innerText(), new RegExp(`${count - 1} von ${count}`))
      if (zoomedCanvas) {
        await page.waitForTimeout(100)
        assert.equal(await filter.locator('.sea-area-map__surface canvas').evaluate(canvas => canvas.toDataURL()),
          zoomedCanvas, 'selection does not reset the zoomed map')
      }
      await page.keyboard.press('Escape')
      assert.equal(await dialog.evaluate(element => element.open), false)
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true', `${key}: Escape closes dialog, not filter`)
      try {
        await page.waitForFunction(({ selector, groupNames }) => {
          const map = document.querySelector(`${selector} .sea-area-map__surface`)
          const markers = [...map.querySelectorAll('.sea-area-map__marker')].filter(marker =>
            JSON.parse(marker.dataset.group).some(name => groupNames.includes(name)))
          return markers.length ? markers.includes(document.activeElement) : document.activeElement === map
        }, { selector, groupNames }, { timeout: 5000 })
      } catch (error) {
        const active = await page.evaluate(() => ({
          tag: document.activeElement.tagName,
          className: document.activeElement.className,
          group: document.activeElement.dataset.group
        }))
        throw new Error(`${name} ${key}: focus did not return to ${JSON.stringify(groupNames)}: ${JSON.stringify(active)}`, { cause: error })
      }
      if (key === 'nordsee') {
        await filter.locator('.sea-area-map__surface').focus()
        await page.keyboard.press('Home')
        await page.setViewportSize({ width: 1200, height: 900 })
        await page.waitForTimeout(700)
        await checkStableViewSwitch(filter, `${name} desktop`)
        const panelWidth = await filter.locator('.sea-area-filter__panel').evaluate(panel => panel.getBoundingClientRect().width)
        assert.ok(panelWidth <= 1200, `map panel fits the desktop viewport: ${panelWidth}`)
        const desktopGroup = filter.locator('.sea-area-map__marker').filter({ hasText: /^[2-9][0-9]*$/ }).first()
        await desktopGroup.focus()
        await page.keyboard.press('Enter')
        await page.waitForFunction(element => {
          const box = element.getBoundingClientRect()
          const map = element.parentElement.querySelector('.sea-area-map__surface').getBoundingClientRect()
          return element.open && box.left >= 0 && box.top >= 0 &&
            box.right <= innerWidth && box.bottom <= innerHeight &&
            Math.abs((box.left + box.right - map.left - map.right) / 2) < 2 &&
            Math.abs((box.top + box.bottom - map.top - map.bottom) / 2) < 2
        }, await dialog.elementHandle())
        const desktopLayout = await dialog.evaluate(element => {
          const box = element.getBoundingClientRect()
          const map = element.parentElement.querySelector('.sea-area-map__surface').getBoundingClientRect()
          return {
            x: Math.abs((box.left + box.right - map.left - map.right) / 2),
            y: Math.abs((box.top + box.bottom - map.top - map.bottom) / 2),
            dialog: { left: box.left, right: box.right },
            map: { left: map.left, right: map.right },
            visible: box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight
          }
        })
        assert.ok(desktopLayout.visible && desktopLayout.x < 2 && desktopLayout.y < 2,
          `desktop dialog starts centered over the map: ${JSON.stringify(desktopLayout)}`)
        await page.setViewportSize({ width: 568, height: 320 })
        await page.waitForTimeout(700)
        const landscapeLayout = await dialog.evaluate(element => {
          const box = element.getBoundingClientRect()
          const close = element.querySelector('.sea-area-map__dialog-close').getBoundingClientRect()
          return {
            dialogVisible: box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight,
            closeVisible: close.left >= 0 && close.top >= 0 && close.right <= innerWidth && close.bottom <= innerHeight
          }
        })
        assert.ok(landscapeLayout.dialogVisible && landscapeLayout.closeVisible,
          `dialog and close button remain visible in landscape: ${JSON.stringify(landscapeLayout)}`)
        await page.keyboard.press('Escape')
        await page.setViewportSize({ width: 393, height: 852 })
        await page.waitForTimeout(100)
      }
      await filter.locator('.sea-area-filter__list-view').click()
      const listItem = filter.getByRole('checkbox', { name: areaName, exact: true })
      assert.equal(await listItem.isChecked(), false, `${key}: list reflects map`)
      assert.equal(await page.evaluate(({ key, areaName }) =>
        JSON.parse(localStorage.getItem(`dwdSeaAreaFilter:${key}`)).excluded.includes(areaName), { key, areaName }), true)
      await filter.locator('.sea-area-filter__all').click()
      await filter.locator('.sea-area-filter__map-view').click()
      await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
      assert.equal(await page.evaluate(key => localStorage.getItem(`dwdSeaAreaMapView:${key}`), key), 'map')
      await toggle.click()
      assert.equal(await page.locator('#pageSwitcherToggle').isVisible(), true, `${key}: page switcher returns when the filter closes`)
    }

    await page.reload()
    const filter = page.locator('#regionalSeaReport-mittelmeer-ost .sea-area-filter')
    await filter.locator('.sea-area-filter__toggle').waitFor({ state: 'visible' })
    await filter.locator('.sea-area-filter__toggle').click()
    await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    assert.equal(await filter.locator('.sea-area-filter__map-view').getAttribute('aria-pressed'), 'true', 'view restored')
    const offlineAssets = new Set()
    page.on('response', response => {
      if (response.fromServiceWorker()) offlineAssets.add(new URL(response.url()).pathname)
    })
    await context.setOffline(true)
    await page.reload()
    for (const asset of ['/js/water-temperature-climate.js', '/js/water-temperature-climate-data.js']) {
      assert.ok(offlineAssets.has(asset), `${name}: ${asset} loaded from the service worker offline`)
    }
    const offlineFilter = page.locator('#regionalSeaReport-mittelmeer-ost .sea-area-filter')
    await offlineFilter.locator('.sea-area-filter__toggle').waitFor({ state: 'visible' })
    await offlineFilter.locator('.sea-area-filter__toggle').click()
    await offlineFilter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    assert.match(await page.locator('#regionalSeaReport-mittelmeer-ost .sea-region-report__status').innerText(), /Offline/)
    assert.deepEqual(errors, [])
    console.log(`${name}: five reports, selection, grouping, persistence and offline passed`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runFallbackCheck (url) {
  const browser = await chromium.launch()
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  try {
    await mockDwd(page)
    await page.route('**/data/ne-10m-coastline-us054.json', route => route.fulfill({ status: 503, body: 'unavailable' }))
    await page.goto(url)
    await page.keyboard.press('ArrowRight')
    const filter = page.locator('#regionalSeaReport-nordsee .sea-area-filter')
    await filter.locator('.sea-area-filter__toggle').click()
    await filter.locator('.sea-area-filter__map-view').click()
    await filter.locator('.sea-area-filter__map-status').getByText(/Karte ist nicht verfügbar/).waitFor()
    assert.equal(await filter.locator('.sea-area-filter__list').isVisible(), true)
    assert.equal(await filter.locator('.sea-area-filter__option input').count(), 5)
    console.log('Missing coastline fallback passed')
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runOutOfBoundsCheck (url) {
  const browser = await chromium.launch()
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  try {
    await mockDwd(page, regional.replace('55.50N 6.00E', '55.50N 80.00E'))
    await page.goto(url)
    await page.keyboard.press('ArrowRight')
    const filter = page.locator('#regionalSeaReport-nordsee .sea-area-filter')
    await filter.locator('.sea-area-filter__toggle').click()
    await filter.locator('.sea-area-filter__map-view').click()
    await filter.locator('.sea-area-filter__map-status').getByText(/fehlen lokale Küstendaten/).waitFor()
    assert.equal(await filter.locator('.sea-area-filter__list').isVisible(), true)
    assert.equal(await filter.locator('.sea-area-filter__option input').count(), 5)
    console.log('Out-of-bounds coastline fallback passed')
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runCoverageFallbackCheck (url) {
  const browser = await chromium.launch()
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  try {
    await mockDwd(page, regional.replace('55.50N 6.00E', '9.99S 69.99E'))
    await page.goto(url)
    await page.keyboard.press('ArrowRight')
    const filter = page.locator('#regionalSeaReport-nordsee .sea-area-filter')
    await filter.locator('.sea-area-filter__toggle').click()
    await filter.locator('.sea-area-filter__map-view').click()
    await filter.locator('.sea-area-filter__map-status').getByText(/kann nicht alle Gebiete/).waitFor()
    assert.equal(await filter.locator('.sea-area-filter__list').isVisible(), true)
    assert.equal(await filter.locator('.sea-area-filter__list-view').getAttribute('aria-pressed'), 'true')
    assert.equal(await filter.locator('.sea-area-filter__option input').count(), 5)
    console.log('Insufficient coastline coverage fallback passed')
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runStorageFailureCheck (url) {
  const browser = await chromium.launch()
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  try {
    await page.addInitScript(() => {
      const get = Storage.prototype.getItem
      const set = Storage.prototype.setItem
      Storage.prototype.getItem = function (key) {
        if (key.startsWith('dwdSeaAreaMapView:')) throw new Error('Storage unavailable')
        return get.call(this, key)
      }
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith('dwdSeaAreaMapView:')) throw new Error('Storage unavailable')
        return set.call(this, key, value)
      }
    })
    await mockDwd(page)
    await page.goto(url)
    await page.keyboard.press('ArrowRight')
    const filter = page.locator('#regionalSeaReport-nordsee .sea-area-filter')
    await filter.locator('.sea-area-filter__toggle').click()
    assert.equal(await filter.locator('.sea-area-filter__list-view').getAttribute('aria-pressed'), 'true')
    await filter.locator('.sea-area-filter__map-view').click()
    await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    assert.match(await filter.locator('.sea-area-filter__map-status').innerText(), /nicht dauerhaft gespeichert/)
    console.log('Unavailable view storage fallback passed')
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runBodenMapCheck (engine, name, url) {
  const browser = await engine.launch()
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const names = ['Südwestliche Nordsee', 'Deutsche Bucht', 'Fischer', 'Skagerrak', 'Kattegat',
    'Belte und Sund', 'Westliche Ostsee', 'Südliche Ostsee', 'Südöstliche Ostsee', 'Unbekanntes Gebiet']
  const report = '<pre><b>Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 12:30 MEZ<br>' +
    '<b>Aktuelle Wetterlage</b><br>Ein Hoch liegt über der Nordsee.<br><b>Vorhersage für Montag bis Dienstag</b><br>' +
    names.map(area => `<b>${area}</b><br><b>Montag</b><br>Westliche Winde 4.`).join('<br>') + '</pre>'
  try {
    await page.addInitScript(report => {
      const originalFetch = window.fetch
      // This test covers report and app-shell caching, not external weather images.
      const imageSource = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        ...imageSource,
        set (value) {
          const url = new URL(value, location.href)
          imageSource.set.call(this, url.hostname === 'www.dwd.de' ? '/images/icon-192.png' : value)
        }
      })
      window.fetch = (input, options) => {
        const requestUrl = typeof input === 'string' ? input : input.url
        if (requestUrl.includes('seewetternordostsee')) {
          if (!navigator.onLine) return Promise.reject(new TypeError('Offline'))
          return Promise.resolve(new Response(report, { headers: { 'Content-Type': 'text/html' } }))
        }
        return originalFetch(input, options)
      }
    }, report)
    await page.route('https://**', route => route.abort())
    await page.goto(url)
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 30000 })
    const current = page.locator('#bodenSeewetterCurrent')
    const toggle = current.getByRole('button', { name: /Gebiete auswählen/ })
    await toggle.waitFor()
    await toggle.click()
    const filter = current.locator('.sea-area-filter')
    const list = filter.locator('.sea-area-filter__list')
    const bight = list.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true })
    const unknown = list.getByRole('checkbox', { name: 'Unbekanntes Gebiet', exact: true })
    await unknown.waitFor({ state: 'attached', timeout: 10000 })
    assert.deepEqual(await list.locator('.sea-area-filter__option input').evaluateAll(inputs => inputs.map(input => input.value)),
      names.filter(area => area === 'Südwestliche Nordsee' || area === 'Deutsche Bucht' || area === 'Fischer')
        .concat(names.filter(area => !['Südwestliche Nordsee', 'Deutsche Bucht', 'Fischer', 'Unbekanntes Gebiet'].includes(area)))
        .concat('Unbekanntes Gebiet'))
    const hint = await unknown.getAttribute('aria-describedby')
    assert.match(await list.locator(`#${hint}`).innerText(), /Keine Kartenzuordnung/)
    await filter.getByRole('button', { name: 'Karte', exact: true }).click()
    await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    const source = filter.locator('.sea-area-filter__map-source')
    assert.equal(await source.isVisible(), true)
    await source.locator('summary').click()
    assert.match(await source.innerText(), /DWD-Zeitreihen.*Mittelwerte/s)
    assert.match(await source.innerText(), /keine Koordinaten des Textberichts.*keine Gebietsgrenzen/s)
    await source.locator('summary').click()
    await page.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.match(await filter.locator('.sea-area-filter__map-status').innerText(), /Unbekanntes Gebiet/)
    assert.match(await filter.locator('.sea-area-map__surface').getAttribute('aria-label'), /Mittelwerte/)
    const markers = filter.locator('.sea-area-map__marker')
    const groups = await markers.evaluateAll(buttons => buttons.map(button => JSON.parse(button.dataset.group)))
    assert.equal(groups.flat().length, 9)
    assert.equal(groups.flat().includes('Unbekanntes Gebiet'), false)
    const bightGroup = groups.find(group => group.includes('Deutsche Bucht'))
    const marker = filter.locator('.sea-area-map__surface').getByRole('button', { name: /Deutsche Bucht/ })
    await marker.focus()
    await page.keyboard.press('Enter')
    const dialog = filter.locator('.sea-area-map__dialog[open]')
    if (bightGroup.length > 1) {
      await dialog.waitFor({ state: 'visible' })
      await dialog.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true }).uncheck()
      await dialog.getByRole('button', { name: 'Schließen' }).click()
    }
    assert.equal(await current.locator('[data-sea-area="Deutsche Bucht"]').isHidden(), true)
    await filter.getByRole('button', { name: 'Liste', exact: true }).click()
    assert.equal(await source.isHidden(), true)
    assert.equal(await bight.isChecked(), false)
    assert.equal(await unknown.isChecked(), true)
    await unknown.uncheck()
    assert.equal(await current.locator('[data-sea-area="Unbekanntes Gebiet"]').isHidden(), true)
    await filter.getByRole('button', { name: 'Karte', exact: true }).click()
    for (const viewport of [{ width: 320, height: 568 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      await page.setViewportSize(viewport)
      const surface = filter.locator('.sea-area-map__surface')
      await surface.waitFor({ state: 'visible' })
      assert.ok((await surface.boundingBox()).height >= 120, `${name}: map remains usable at ${viewport.width}px`)
      assert.equal(await filter.locator('.sea-area-filter__panel').evaluate(element =>
        element.scrollWidth <= element.clientWidth), true, `${name}: filter fits at ${viewport.width}px`)
    }
    await page.setViewportSize({ width: 393, height: 852 })
    await context.setOffline(true)
    await page.reload()
    await toggle.waitFor()
    await toggle.click()
    await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    assert.match(await current.locator('.boden-seewetter-status').innerText(), /Offline/)
    assert.match(await filter.locator('.sea-area-filter__map-status').innerText(), /Unbekanntes Gebiet/)
    assert.equal(await current.locator('[data-sea-area="Deutsche Bucht"]').isHidden(), true)
    await filter.getByRole('button', { name: 'Liste', exact: true }).click()
    assert.equal(await bight.isChecked(), false)
    assert.equal(await unknown.isChecked(), false)
    assert.deepEqual(errors, [])
    console.log(`${name}: current report map, missing positions and offline passed`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runBodenMapLayoutCheck (engine, name, url) {
  const browser = await engine.launch()
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, serviceWorkers: 'block' })
  const page = await context.newPage()
  try {
    await page.addInitScript(() => {
      const originalFetch = window.fetch
      window.fetch = (input, options) => {
        const requestUrl = typeof input === 'string' ? input : input.url
        if (requestUrl.includes('seewetternordostsee')) {
          const names = ['Südwestliche Nordsee', 'Deutsche Bucht', 'Fischer', 'Skagerrak', 'Kattegat',
            'Belte und Sund', 'Westliche Ostsee', 'Südliche Ostsee', 'Südöstliche Ostsee']
          const report = '<pre><b>Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 12:30 MEZ<br>' +
            '<b>Aktuelle Wetterlage</b><br>Ein Hoch.<br><b>Vorhersage für Montag</b><br>' +
            names.map(area => `<b>${area}</b><br><b>Montag</b><br>Wind 4.`).join('<br>') + '</pre>'
          return Promise.resolve(new Response(report, { headers: { 'Content-Type': 'text/html' } }))
        }
        return originalFetch(input, options)
      }
    })
    await page.route('https://**', route => route.abort())
    await page.goto(url)
    const filter = page.locator('#bodenSeewetterCurrent .sea-area-filter')
    const pageSwitcher = page.locator('#pageSwitcherToggle')
    assert.equal(await pageSwitcher.isVisible(), true)
    await filter.getByRole('button', { name: /Gebiete auswählen/ }).click()
    assert.equal(await pageSwitcher.isHidden(), true)
    await pageSwitcher.evaluate(element => element.focus())
    assert.equal(await pageSwitcher.evaluate(element => element === document.activeElement), false)
    await filter.getByRole('button', { name: 'Karte', exact: true }).click()
    await filter.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    assert.equal(await filter.locator('.sea-area-filter__map-status').innerText(), '')
    assert.equal(await filter.locator('.sea-area-filter__map-status').isVisible(), false)
    assert.notEqual(await filter.locator('.sea-area-filter__map-status').evaluate(element =>
      getComputedStyle(element).display), 'none')
    await page.setViewportSize({ width: 1032, height: 1376 })
    await checkStableViewSwitch(filter, `${name} iPad`)
    const labels = await filter.locator('.sea-area-map__label').allTextContents()
    for (const area of ['Westliche Ostsee', 'Südliche Ostsee', 'Südöstliche Ostsee']) {
      assert.ok(labels.includes(area), `${name}: ${area} is fully readable on iPad: ${labels.join(', ')}`)
    }
    const labelsFit = await filter.locator('.sea-area-map__surface').evaluate(surface => {
      const bounds = surface.getBoundingClientRect()
      const labels = [...surface.querySelectorAll('.sea-area-map__label')].map(element => element.getBoundingClientRect())
      const markers = [...surface.querySelectorAll('.sea-area-map__marker')].map(element => element.getBoundingClientRect())
      const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
      return labels.every((label, index) =>
        label.left >= bounds.left - 1 && label.right <= bounds.right + 1 &&
        label.top >= bounds.top - 1 && label.bottom <= bounds.bottom + 1 &&
        !markers.some(marker => overlaps(label, marker)) &&
        !labels.slice(index + 1).some(other => overlaps(label, other)))
    })
    assert.ok(labelsFit, `${name}: labels fit without overlapping markers or one another`)
    async function checkMapFills () {
      await page.waitForFunction(() => {
        const panel = document.querySelector('#bodenSeewetterCurrent .sea-area-filter__panel')
        const surface = panel?.querySelector('.sea-area-map__surface')
        if (!surface) return false
        const style = getComputedStyle(panel)
        const gap = panel.getBoundingClientRect().bottom - surface.getBoundingClientRect().bottom -
          parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom)
        return gap >= -1 && gap <= 2
      }, null, { timeout: 5000 })
    }
    for (const viewport of [
      { width: 393, height: 852 },
      { width: 1024, height: 768 },
      { width: 844, height: 390 }
    ]) {
      await page.setViewportSize(viewport)
      await checkMapFills()
      assert.equal(await pageSwitcher.isHidden(), true, `${name}: page switcher stays hidden at ${viewport.width}px`)
      assert.equal(await filter.locator('.sea-area-filter__panel').evaluate(element =>
        element.scrollWidth <= element.clientWidth), true, `${name}: map fits at ${viewport.width}px`)
    }
    await page.setViewportSize({ width: 1024, height: 768 })
    await checkMapFills()
    const groups = await filter.locator('.sea-area-map__marker').evaluateAll(buttons =>
      buttons.map(button => JSON.parse(button.dataset.group)))
    const singleArea = groups.find(group => group.length === 1)?.[0]
    assert.ok(singleArea, `${name}: a single marker is available`)
    await filter.getByRole('button', { name: 'Liste', exact: true }).click()
    await filter.getByRole('button', { name: `Nur ${singleArea} anzeigen`, exact: true }).click()
    await filter.getByRole('button', { name: 'Karte', exact: true }).click()
    const markers = filter.locator('.sea-area-map__marker')
    const displayedGroups = await markers.evaluateAll(buttons => buttons.map(button => JSON.parse(button.dataset.group)))
    const singleIndex = displayedGroups.findIndex(group => group.length === 1 && group[0] === singleArea)
    assert.notEqual(singleIndex, -1, `${name}: the marker stays selectable`)
    const marker = markers.nth(singleIndex)
    await marker.focus()
    await page.keyboard.press('Enter')
    assert.match(await filter.locator('.sea-area-filter__map-status').innerText(), /Mindestens ein Gebiet/)
    await checkMapFills()
    await filter.getByRole('button', { name: 'Alle anzeigen' }).click()
    assert.equal(await filter.locator('.sea-area-filter__map-status').innerText(), '')
    await checkMapFills()
    await page.keyboard.press('Escape')
    assert.equal(await pageSwitcher.isVisible(), true)
    assert.equal(await filter.locator('.sea-area-filter__toggle').evaluate(element => element === document.activeElement), true)
    console.log(`${name}: current report map fills the filter panel`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function runBodenMapFallbackChecks (url) {
  const browser = await chromium.launch()
  try {
    for (const [area, blocked, expected] of [
      ['Unbekanntes Gebiet', '', /keine gültigen Referenzpositionen/i],
      ['Deutsche Bucht', 'coast', /Küstendaten konnten nicht geladen/],
      ['Deutsche Bucht', 'map', /Karte ist nicht verfügbar/],
      ['Deutsche Bucht', 'positions', /keine gültigen Referenzpositionen/i]
    ]) {
      const context = await browser.newContext({ serviceWorkers: 'block' })
      const page = await context.newPage()
      try {
        await page.addInitScript(area => {
          const originalFetch = window.fetch
          window.fetch = (input, options) => {
            const requestUrl = typeof input === 'string' ? input : input.url
            if (requestUrl.includes('seewetternordostsee')) {
              const body = `<pre><b>Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 12:30 MEZ<br><b>Aktuelle Wetterlage</b><br>Ein Hoch.<br><b>Vorhersage für Montag</b><br><b>${area}</b><br><b>Montag</b><br>Wind 4.</pre>`
              return Promise.resolve(new Response(body, { headers: { 'Content-Type': 'text/html' } }))
            }
            return originalFetch(input, options)
          }
        }, area)
        await page.route('https://**', route => route.abort())
        if (blocked === 'coast') {
          await page.route('**/data/ne-10m-coastline-us054.json', route => route.fulfill({ status: 503, body: 'unavailable' }))
        } else if (blocked === 'map') {
          await page.route('**/js/sea-area-map.js', route => route.fulfill({ status: 503, body: 'unavailable' }))
        } else if (blocked === 'positions') {
          await page.route('**/js/boden-seewetter-positionen.js', route => route.fulfill({ status: 503, body: 'unavailable' }))
        }
        await page.goto(url)
        const filter = page.locator('#bodenSeewetterCurrent .sea-area-filter')
        await filter.getByRole('button', { name: /Gebiete auswählen/ }).click()
        await filter.getByRole('button', { name: 'Karte', exact: true }).click()
        const status = filter.locator('.sea-area-filter__map-status')
        await status.getByText(expected).waitFor()
        assert.match(await status.innerText(), /Liste bleibt nutzbar/)
        assert.equal(await filter.locator('.sea-area-filter__list').isVisible(), true)
        assert.equal(await filter.getByRole('checkbox', { name: area, exact: true }).isChecked(), true)
      } finally {
        await context.close()
      }
    }
    console.log('Current report missing positions and coastline fallback passed')
  } finally {
    await browser.close()
  }
}

async function runPrototypeCheck (engine, name, url) {
  const browser = await engine.launch()
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, serviceWorkers: 'block' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'SeaAreaMap', {
        configurable: true,
        set (map) {
          const create = map.create
          map.create = options => {
            window.prototypePoints = options.areas
            return create(options)
          }
          Object.defineProperty(window, 'SeaAreaMap', { value: map, configurable: true })
        }
      })
    })
    await page.goto(`${url}us058-prototyp.html`)
    await page.locator('.sea-area-map__marker').first().waitFor({ state: 'visible' })
    assert.equal(await page.locator('#areas input').count(), 9)
    assert.equal(await page.locator('#areas li').count(), 17)
    assert.equal(await page.locator('#areas input:checked').count(), 9)
    const points = await page.evaluate(() => window.prototypePoints)
    assert.equal(points.length, 9)
    assert.deepEqual(Object.fromEntries(points.map(point => [point.areaName, point.position])), {
      'Südwestliche Nordsee': '52.75N 2.55E',
      'Deutsche Bucht': '54.67N 6.72E',
      Fischer: '57.00N 6.20E',
      Skagerrak: '58.30N 9.80E',
      Kattegat: '57.00N 11.40E',
      'Belte und Sund': '55.50N 10.88E',
      'Westliche Ostsee': '54.66N 11.55E',
      'Südliche Ostsee': '55.17N 15.17E',
      'Südöstliche Ostsee': '55.50N 19.00E'
    })
    const bightSection = page.locator('.area').filter({ has: page.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true }) })
    assert.match(await bightSection.innerText(), /54\.67N 6\.72E · Mittel aus 4 Punkten/)
    await bightSection.locator('summary').click()
    assert.equal(await bightSection.locator('li:visible').count(), 4)
    const bight = page.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true })
    await bight.uncheck()
    assert.equal(await bight.isChecked(), false)
    const markers = page.locator('.sea-area-map__marker')
    const groups = await markers.evaluateAll(buttons => buttons.map(button => JSON.parse(button.dataset.group)))
    assert.equal(groups.flat().filter(point => point === 'Deutsche Bucht').length, 1)
    const marker = markers.nth(groups.findIndex(group => group.includes('Deutsche Bucht')))
    await marker.focus()
    await page.keyboard.press('Enter')
    const dialog = page.locator('.sea-area-map__dialog[open]')
    if (await dialog.isVisible()) {
      const option = dialog.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true })
      assert.equal(await option.isChecked(), false)
      await option.click()
      assert.equal(await bight.isChecked(), true)
      await page.getByRole('button', { name: 'Schließen' }).click()
    } else {
      assert.equal(await bight.isChecked(), true)
    }
    await page.getByRole('button', { name: 'Gesamtansicht' }).click()
    await page.setViewportSize({ width: 320, height: 568 })
    assert.equal(await page.locator('body').evaluate(element => element.scrollWidth <= window.innerWidth), true)
    await page.setViewportSize({ width: 1280, height: 800 })
    assert.equal(await page.locator('body').evaluate(element => element.scrollWidth <= window.innerWidth), true)
    await page.route('**/data/ne-10m-coastline-us054.json', route => route.fulfill({ status: 503, body: 'unavailable' }))
    await page.reload()
    await page.getByRole('status').filter({ hasText: 'Die Karte konnte nicht geladen werden' }).waitFor()
    assert.equal(await page.locator('#areas input').count(), 9)
    await page.route('**/js/sea-area-map.js', route => route.fulfill({ status: 503, body: 'unavailable' }))
    await page.reload()
    await page.getByRole('status').filter({ hasText: 'Die Karte konnte nicht geladen werden' }).waitFor()
    assert.equal(await page.locator('#areas input').count(), 9)
    await page.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true }).uncheck()
    assert.equal(await page.getByRole('checkbox', { name: 'Deutsche Bucht', exact: true }).isChecked(), false)
    await page.unroute('**/js/sea-area-map.js')
    await page.route('**/js/boden-seewetter-positionen.js', route => route.fulfill({ status: 503, body: 'unavailable' }))
    await page.reload()
    await page.getByRole('status').filter({ hasText: 'Karte und Liste sind nicht verfügbar' }).waitFor()
    assert.equal(await page.locator('#areas input').count(), 0)
    assert.deepEqual(errors, [])
    console.log(`${name}: US-058 prototype mapping and selection passed`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function main () {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${server.address().port}/`
  try {
    await runBrowserChecks(chromium, 'Chromium', url)
    await runBrowserChecks(webkit, 'WebKit', url)
    await runFallbackCheck(url)
    await runOutOfBoundsCheck(url)
    await runCoverageFallbackCheck(url)
    await runStorageFailureCheck(url)
    await runBodenMapCheck(chromium, 'Chromium', url)
    await runBodenMapCheck(webkit, 'WebKit', url)
    await runBodenMapLayoutCheck(chromium, 'Chromium', url)
    await runBodenMapLayoutCheck(webkit, 'WebKit', url)
    await runBodenMapFallbackChecks(url)
    await runPrototypeCheck(chromium, 'Chromium', url)
    await runPrototypeCheck(webkit, 'WebKit', url)
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
