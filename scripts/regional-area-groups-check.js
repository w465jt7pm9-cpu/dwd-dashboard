const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const regions = [
  ['nordsee', 1, 'seevorhersagenordsee', [
    ['Deutsche Bucht & Küste', ['Dt.Bucht-Nord', 'Dt.Bucht-West', 'Ostfr.Kueste', 'Elbe_1', 'Nordfr.Kueste']],
    ['IJsselmeer', ['IJsselmeer']],
    ['Südwestliche Nordsee', ['Humber', 'Themse']],
    ['Ärmelkanal', ['Engl-Kan.E', 'Engl-Kan.W']],
    ['Mittlere Nordsee', ['Dogger', 'Fischer', 'Forties']],
    ['Nördliche Nordsee', ['Utsira-Sued', 'Utsira-Nord', 'Viking']],
    ['Skagerrak', ['Skagerrak']]
  ]],
  ['ostsee', 2, 'seevorhersageostsee', [
    ['Skagerrak & Kattegat', ['Skagerrak', 'Kattegat']],
    ['Belte, Sund & westliche Ostsee', ['Belte/Sund', 'Kieler_Bucht', 'Meckl.Bucht', 'Westl.Ostsee-Nordost']],
    ['Rügen & Boddengewässer', ['Westl.Ruegen', 'Boddengew.Ost']],
    ['Südliche & südöstliche Ostsee', ['Suedl.Ostsee-Sued', 'Suedl.Ostsee-West', 'Suedl.Ostsee-Nordost', 'Suedoestl.Ostsee']],
    ['Zentrale & nördliche Ostsee', ['Zentrale_Ostsee', 'Noerdl.Ostsee']],
    ['Rigaischer Meerbusen', ['Rigaisch.Meerb.']]
  ]],
  ['mittelmeer-west', 4, 'seevorhersagemmwest', [
    ['Alborán & Kap Palos', ['Alboran', 'Palos']],
    ['Balearen', ['Ibiza-W', 'Mallorca-SE', 'Mallorca-N']],
    ['Golfe du Lion & Ligurisches Meer', ['Golfe du Lion', 'Ligurisches Meer']],
    ['Westlich von Korsika und Sardinien', ['Westlich Korsika/Sardinien']],
    ['Tyrrhenisches Meer', ['Tyrrhenisches Meer-Nord', 'Liparische Inseln-N']]
  ]],
  ['mittelmeer-ost', 5, 'seevorhersagemmost', [
    ['Adria', ['Adria-Nord', 'Adria-Mitte', 'Adria-Sued']],
    ['Ionisches Meer', ['Ionisches MEER-Nord', 'Ionisches Meer-Sued']],
    ['Ägäisches Meer', ['Aegaeis-Nord', 'Aegaeis-Sued']],
    ['Taurus-Küste', ['Taurus-West', 'Taurus-Ost']]
  ]]
]

async function runRegionalAreaGroupsCheck (browser, navigateToRegionalPage, isMobile) {
  const fixture = fs.readFileSync(path.join(__dirname, '..', 'tests', 'fixtures', 'dwd', 'regional-ostsee-forecast.html'), 'utf8')
  const rows = fixture.match(/<tr>\s*<td align="center" colspan="07">Skagerrak[\s\S]*?(?=<\/table>)/)[0]
  const reports = new Map(regions.map(([key, , , groups]) => [key, groups.flatMap(([, names]) => names).reverse()]))
  const context = await browser.newContext({
    viewport: isMobile ? { width: 320, height: 667 } : { width: 1200, height: 800 },
    isMobile, hasTouch: isMobile, serviceWorkers: 'block'
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', {
      get: () => !localStorage.getItem('test-offline')
    }))
    await page.route('https://opendata.dwd.de/**', route => route.abort())
    await page.route('https://www.dwd.de/**', route => {
      const region = regions.find(([, , urlPart]) => route.request().url().includes(urlPart))
      if (!region) return route.abort()
      const body = reports.get(region[0]).map(name => {
        const area = rows.replace('Skagerrak', name)
        if (name === 'Adria-Nord') return area.replace(' (58.30N   9.80E)', '')
        if (name === 'Adria-Mitte') return area.replace('58.30N   9.80E', '99N 200E')
        return area
      }).join('')
      return route.fulfill({ contentType: 'text/html', body: fixture.replace(rows, body) })
    })

    for (const [key, pageIndex, , groups] of regions) {
      await navigateToRegionalPage(page, pageIndex)
      const report = page.locator(`#regionalSeaReport-${key}`)
      const toggle = report.getByRole('button', { name: /Gebiete auswählen/ })
      const panel = report.locator('.sea-area-filter__panel')
      const checkbox = name => panel.getByRole('checkbox', { name, exact: true })
      const visibleNames = () => report.locator('tr.ostsee-ts-area:visible th').evaluateAll(cells =>
        cells.map(cell => cell.firstChild.textContent.trim()))
      const names = reports.get(key)
      const [label, members] = groups[0]
      const group = checkbox(`${label} · ${members.length}`)
      const lone = members[0]
      await toggle.click()
      assert.equal(await panel.getByRole('group', { name: 'Sichtbare Seegebiete' }).count(), 1)
      assert.deepEqual(await visibleNames(), names)
      assert.deepEqual(await panel.locator('.sea-area-filter__group').evaluateAll(elements => elements.map(el => [
        el.querySelector('h4').textContent,
        [...el.querySelectorAll('.sea-area-filter__option input')].map(input => input.value)
      ])), groups.map(([title, areas]) => [`${title} · ${areas.length}`, names.filter(name => areas.includes(name))]))
      assert.equal(await panel.evaluate(el => el.scrollWidth <= el.clientWidth &&
        [...el.querySelectorAll('h4 label')].every(label => label.getBoundingClientRect().height >= 44)), true)
      if (key === 'nordsee' && isMobile) {
        for (const width of [375, 320]) {
          await page.setViewportSize({ width, height: 667 })
          const fits = await group.evaluate(input => {
            const label = input.closest('label')
            const text = document.createRange()
            text.selectNodeContents(label.querySelector('span'))
            const lines = [...text.getClientRects()]
            return lines.length === 1 && lines[0].right <= label.getBoundingClientRect().right
          })
          assert.ok(fits, `North Sea coastal group name and count should fit on one line at ${width}px`)
        }
      }
      if (key === 'mittelmeer-ost') {
        assert.deepEqual(await report.locator('.ostsee-ts-meta').filter({ hasText: 'Keine gültige DWD-Referenzposition' })
          .evaluateAll(cells => cells.map(cell => cell.parentElement.firstChild.textContent.trim())),
        ['Adria-Mitte', 'Adria-Nord'])
      }

      const pairedKey = { nordsee: 'ostsee', ostsee: 'nordsee', 'mittelmeer-west': 'mittelmeer-ost', 'mittelmeer-ost': 'mittelmeer-west' }[key]
      const pairedVisible = () => page.locator(`#regionalSeaReport-${pairedKey} tr.ostsee-ts-area:not([hidden]) th`)
        .evaluateAll(cells => cells.map(cell => cell.firstChild.textContent.trim()))
      await page.locator(`#regionalSeaReport-${pairedKey} tr.ostsee-ts-area`).first().waitFor({ state: 'attached' })
      const otherBefore = await pairedVisible()
      if (key === 'nordsee' || key === 'ostsee') {
        await checkbox('Skagerrak').uncheck()
        assert.deepEqual(await pairedVisible(), otherBefore)
        await checkbox('Skagerrak').check()
      }
      if (key === 'nordsee') {
        await panel.getByRole('button', { name: 'Nur IJsselmeer anzeigen' }).click()
        assert.equal(await checkbox('IJsselmeer · 1').isDisabled(), true)
        assert.equal(await checkbox('IJsselmeer').isDisabled(), true)
        assert.match(await panel.locator('.sea-area-filter__help').innerText(), /zuerst ein anderes Gebiet/)
        await panel.getByRole('button', { name: 'Alle anzeigen' }).click()
      }
      if (isMobile) {
        await group.locator('..').tap()
      } else {
        await group.focus()
        await page.keyboard.press('Space')
      }
      assert.deepEqual(await visibleNames(), names.filter(name => !members.includes(name)))
      assert.equal(await toggle.innerText(), `Gebiete auswählen · ${names.length - members.length} von ${names.length}`)
      await panel.getByRole('button', { name: `Nur ${lone} anzeigen`, exact: true }).click()
      assert.equal(await checkbox(lone).isDisabled(), true)
      assert.equal(await group.evaluate(el => el.indeterminate), true)
      await group.click()
      assert.equal(await group.isDisabled(), true)
      assert.deepEqual(await visibleNames(), names.filter(name => members.includes(name)))
      assert.deepEqual(await pairedVisible(), otherBefore)
      await panel.getByRole('button', { name: 'Alle anzeigen' }).click()
      await checkbox(lone).uncheck()
      if (key === 'nordsee') {
        const selected = await visibleNames()
        const press = (x, y) => isMobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
        const bounds = await toggle.boundingBox()
        await press(1, bounds.y + bounds.height / 2)
        assert.equal(await panel.isHidden(), true)
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
        assert.equal(await toggle.evaluate(el => el === document.activeElement && !el.closest('.page').inert), true)
        assert.deepEqual(await visibleNames(), selected)
        if (isMobile) {
          await press(1, bounds.y + bounds.height / 2)
          assert.equal(await report.evaluate(el => el.closest('.page').inert), true)
          await navigateToRegionalPage(page, pageIndex)
        } else {
          await toggle.click()
          const playback = page.locator('.page:not([inert]) .sea-region-playback')
          const open = playback.locator('.sea-region-playback__open')
          await open.click()
          assert.equal(await panel.isHidden(), true)
          assert.equal(await open.isVisible(), true, 'Dismissing the filter must not start playback')
          await open.click()
          await playback.getByRole('button', { name: 'Daumenkino schließen' }).click()
        }
        await toggle.click()
        assert.deepEqual(await visibleNames(), selected)
      }
      if (key === 'mittelmeer-ost') {
        const hint = await checkbox(lone).getAttribute('aria-describedby')
        assert.ok(hint)
        assert.equal(await panel.locator(`#${hint}:visible`).innerText(), 'Keine gültige DWD-Referenzposition')
      }
      await group.focus()
      await page.keyboard.press('ArrowRight')
      assert.equal(await report.evaluate(el => el.closest('.page').inert), false)
      const wrap = report.locator('.ostsee-ts-wrap')
      await wrap.evaluate(el => { el.scrollTop = 55; el.scrollLeft = 75 })
      await panel.evaluate(el => { el.scrollTop = 35 })
      const scroll = async () => [await panel.evaluate(el => el.scrollTop), ...await wrap.evaluate(el => [el.scrollTop, el.scrollLeft])]
      const before = await scroll()
      assert.ok(before[1] > 0 && (!isMobile || before[0] > 0), `Expected scrollable content for ${key}: ${before}`)
      await page.keyboard.press('Space')
      assert.deepEqual(await scroll(), before)
      await checkbox(lone).uncheck()
      await group.focus()
      await panel.evaluate((el, top) => { el.scrollTop = top }, before[0])
      const beforeRefresh = await scroll()
      const newName = `${lone}-Neu`
      const updated = names.concat(newName)
      reports.set(key, updated)
      await page.evaluate(() => window.dispatchEvent(new Event('online')))
      await checkbox('Weitere Seegebiete · 1').waitFor()
      assert.equal(await checkbox(newName).isChecked(), true)
      assert.equal(await group.evaluate(el => el === document.activeElement && el.indeterminate), true)
      assert.deepEqual(await scroll(), beforeRefresh)
      await page.keyboard.press('Escape')
      assert.equal(await toggle.evaluate(el => el === document.activeElement), true)
      await page.evaluate(() => localStorage.setItem('test-offline', '1'))
      await navigateToRegionalPage(page, pageIndex)
      await toggle.click()
      assert.match(await report.locator('.sea-region-report__status').innerText(), /^Offline/)
      assert.deepEqual(await visibleNames(), updated.filter(name => name !== lone))
      assert.equal(await group.evaluate(el => el.indeterminate), true)
      await page.evaluate(storageKey => {
        const setItem = Storage.prototype.setItem
        Storage.prototype.setItem = function (key, value) {
          if (key === storageKey) throw new DOMException('Storage unavailable', 'QuotaExceededError')
          return setItem.call(this, key, value)
        }
      }, `dwdSeaAreaFilter:${key}`)
      await panel.getByRole('button', { name: `Nur ${lone} anzeigen`, exact: true }).click()
      assert.equal(await report.locator('.sea-area-filter__storage-warning').isVisible(), true)
      assert.deepEqual(await visibleNames(), [lone])
      reports.set(key, names.filter(name => !members.includes(name)))
      await page.evaluate(() => {
        localStorage.removeItem('test-offline')
        window.dispatchEvent(new Event('online'))
      })
      await report.locator('.sea-area-filter__reset-notice').waitFor()
      assert.equal(await group.count(), 0)
      assert.deepEqual(await visibleNames(), reports.get(key))
      reports.set(key, names)
    }
  } finally {
    await context.close()
  }
  console.log(`US-043–046 regional group selection checks passed (${browser.browserType().name()})`)
}

async function runBodenAreaGroupsCheck (browser, navigateToRegionalPage, isMobile) {
  const reportFor = areas => `<pre><b>Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 12:30 MEZ<br><b>Aktuelle Wetterlage</b><br>Ein Hoch liegt über dem Nordatlantik.<br><b>Vorhersage für Montag bis Dienstag</b><br>${areas.map(name => `<b>${name}</b><br><b>Montag</b><br>Südliche Winde 3 bis 4.`).join('<br>')}</pre>`
  const midterm = '<pre><b>Mittelfrist-Seewetterbericht für Nord- und Ostsee</b><br>am 06.12.2026, 23.06 UTC.<br><b>Wetterlage und -entwicklung:</b><br>Ein Hoch verlagert sich zum Atlantik.<br><b>Vorhersagen für die Nordsee:</b><br>Donnerstag: Nordwest um 6.<br><b>Meeresoberflächentemperaturen:</b><br>Norden 8 bis 10 Grad.<br><b>Vorhersagen für die Ostsee einschl. Skagerrak und Kattegat:</b><br>Freitag: Ost um 5.<br><b>Meeresoberflächentemperaturen:</b><br>Osten 5 bis 8 Grad.</pre>'
  let names = ['Südwestliche Nordsee', 'Deutsche Bucht', 'Skagerrak', 'Fischer']
  const context = await browser.newContext({
    viewport: isMobile ? { width: 320, height: 568 } : { width: 1200, height: 800 },
    isMobile, hasTouch: isMobile, serviceWorkers: 'block'
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', {
      get: () => !localStorage.getItem('test-offline')
    }))
    await page.route('https://opendata.dwd.de/**', route => route.abort())
    await page.route('https://www.dwd.de/**', route => {
      const url = route.request().url()
      if (url.includes('seewetternordostsee')) {
        return route.fulfill({ contentType: 'text/html', body: reportFor(names) })
      }
      if (url.includes('mittelfristseewetterbericht')) {
        return route.fulfill({ contentType: 'text/html', body: midterm })
      }
      return route.abort()
    })
    await navigateToRegionalPage(page, 0)
    const report = page.locator('#bodenSeewetterCurrent')
    const midtermPanel = page.locator('#bodenSeewetterMidterm')
    const toggle = report.getByRole('button', { name: /Gebiete auswählen/ })
    const panel = report.locator('.sea-area-filter__panel')
    const checkbox = name => panel.getByRole('checkbox', { name, exact: true })
    const north = checkbox('Nordsee · 3')
    const baltic = checkbox('Ostsee · 1')
    const visibleNames = () => report.locator('[data-sea-area]:not([hidden])')
      .evaluateAll(areas => areas.map(area => area.dataset.seaArea))
    const activate = async input => {
      if (isMobile) {
        await input.locator('..').tap()
      } else {
        await input.focus()
        await page.keyboard.press('Space')
      }
    }
    await midtermPanel.locator('h2').waitFor()
    const midtermBefore = await midtermPanel.innerText()
    const mapState = () => page.locator('#bodenSeewetterPage .card').evaluateAll(cards => cards.map(card => [
      card.querySelector('img').dataset.path, card.hidden, getComputedStyle(card).display
    ]))
    const mapsBefore = await mapState()
    assert.equal(mapsBefore.length, 6)
    await toggle.click()
    assert.deepEqual(await panel.locator('.sea-area-filter__group').evaluateAll(elements => elements.map(el => [
      el.querySelector('h4').textContent,
      [...el.querySelectorAll('.sea-area-filter__option input')].map(input => input.value)
    ])), [
      ['Nordsee · 3', ['Südwestliche Nordsee', 'Deutsche Bucht', 'Fischer']],
      ['Ostsee · 1', ['Skagerrak']]
    ])
    assert.equal(await panel.evaluate(el => el.scrollWidth <= el.clientWidth &&
      [...el.querySelectorAll('h4 label')].every(label => label.getBoundingClientRect().height >= 44)), true)

    await checkbox('Fischer').uncheck()
    assert.equal(await north.evaluate(el => el.indeterminate), true)
    await activate(north)
    assert.deepEqual(await visibleNames(), names)
    assert.equal(await north.evaluate(el => el.checked && !el.indeterminate), true)
    assert.equal(await baltic.isChecked(), true)
    assert.equal(await toggle.innerText(), 'Gebiete auswählen · 4 von 4')
    await activate(north)
    assert.deepEqual(await visibleNames(), ['Skagerrak'])
    assert.equal(await baltic.isDisabled(), true)
    assert.equal(await checkbox('Skagerrak').isDisabled(), true)
    assert.match(await panel.locator('.sea-area-filter__help').innerText(), /zuerst ein anderes Gebiet/)
    assert.match(await report.locator('.boden-seewetter__situation').innerText(), /Ein Hoch liegt/)
    assert.equal(await midtermPanel.innerText(), midtermBefore)
    assert.deepEqual(await mapState(), mapsBefore)
    assert.equal(await page.evaluate(() => localStorage.getItem('dwdSeaAreaFilter:nordsee') ??
      localStorage.getItem('dwdSeaAreaFilter:ostsee')), null)
    await panel.getByRole('button', { name: 'Nur Deutsche Bucht anzeigen' }).click()
    assert.deepEqual(await visibleNames(), ['Deutsche Bucht'])
    assert.equal(await north.evaluate(el => el.indeterminate), true)
    assert.equal(await baltic.evaluate(el => !el.checked && !el.indeterminate), true)
    await panel.getByRole('button', { name: 'Alle anzeigen' }).click()
    assert.equal(await north.evaluate(el => el.checked && !el.indeterminate), true)

    const bounds = await toggle.boundingBox()
    if (isMobile) {
      await page.touchscreen.tap(1, bounds.y + bounds.height / 2)
    } else {
      await page.mouse.click(1, bounds.y + bounds.height / 2)
    }
    assert.equal(await panel.isHidden(), true)
    assert.equal(await toggle.evaluate(el => el === document.activeElement && !el.closest('.page').inert), true)
    assert.deepEqual(await visibleNames(), names)
    assert.equal(await page.locator('#lightbox').getAttribute('aria-hidden'), 'true')
    await toggle.click()
    await checkbox('Fischer').uncheck()
    await page.keyboard.press('Escape')
    assert.equal(await panel.isHidden(), true)
    assert.equal(await toggle.evaluate(el => el === document.activeElement), true)
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('dwdSeaAreaFilter:boden-seewetter')))
    assert.deepEqual(stored, { known: names, excluded: ['Fischer'] })

    const selected = names.filter(name => name !== 'Fischer')
    await navigateToRegionalPage(page, 0)
    await toggle.click()
    assert.deepEqual(await visibleNames(), selected)
    assert.equal(await north.evaluate(el => el.indeterminate), true)
    await page.evaluate(() => localStorage.setItem('test-offline', '1'))
    await navigateToRegionalPage(page, 0)
    await toggle.click()
    assert.match(await report.locator('.boden-seewetter-status').innerText(), /^Offline/)
    assert.deepEqual(await visibleNames(), selected)
    assert.equal(await north.evaluate(el => el.indeterminate), true)

    await north.focus()
    await panel.evaluate(el => { el.scrollTop = 30 })
    const panelScroll = await panel.evaluate(el => el.scrollTop)
    assert.ok(await panel.evaluate(el => el.scrollHeight <= el.clientHeight || el.scrollTop > 0),
      'The area menu should scroll when its content overflows')
    names = names.concat('Testgebiet')
    await page.evaluate(() => {
      localStorage.removeItem('test-offline')
      window.dispatchEvent(new Event('online'))
    })
    await checkbox('Weitere Seegebiete · 1').waitFor()
    assert.equal(await checkbox('Testgebiet').isChecked(), true)
    assert.equal(await north.evaluate(el => el === document.activeElement && el.indeterminate), true)
    assert.equal(await panel.evaluate(el => el.scrollTop), panelScroll)

    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem
      Storage.prototype.setItem = function (key, value) {
        if (key === 'dwdSeaAreaFilter:boden-seewetter') {
          throw new DOMException('Storage unavailable', 'QuotaExceededError')
        }
        return setItem.call(this, key, value)
      }
    })
    await panel.getByRole('button', { name: 'Nur Skagerrak anzeigen' }).click()
    assert.equal(await report.locator('.sea-area-filter__storage-warning').isVisible(), true)
    assert.deepEqual(await visibleNames(), ['Skagerrak'])
    names = ['Südwestliche Nordsee', 'Deutsche Bucht']
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await report.locator('.sea-area-filter__reset-notice').waitFor()
    assert.deepEqual(await visibleNames(), names)
    assert.equal(await panel.locator('.sea-area-filter__group-toggle').count(), 1)
  } finally {
    await context.close()
  }
  console.log(`US-047 Wetterlage & Seewetter group selection checks passed (${browser.browserType().name()})`)
}

module.exports = { runBodenAreaGroupsCheck, runRegionalAreaGroupsCheck }
