const assert = require('node:assert/strict')

async function runUpperAirLegendCheck (browser, navigateToPage) {
  const profiles = [
    { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false },
    { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
    { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
    { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
    { viewport: { width: 1180, height: 820 }, isMobile: true, hasTouch: true }
  ]
  for (const profile of profiles) {
    const context = await browser.newContext(profile)
    try {
      await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort())
      const page = await context.newPage()
      const errors = []
      const onPageError = error => errors.push(error.message)
      page.on('pageerror', onPageError)
      await navigateToPage(page, 6)
      await page.waitForFunction(() => {
        const carousel = document.querySelector('.carousel')
        return carousel.getAnimations().every(animation => animation.playState !== 'running') &&
          Math.abs(document.querySelector('.page[data-page="6"]').getBoundingClientRect().left) < 1
      })
      const legend = page.locator('.upperair-legend')
      const summary = legend.locator('summary')
      const content = legend.getByRole('region', { name: 'Höhenwetter lesen und für den Törn einordnen' })
      assert.equal(await legend.evaluate(element => element.open), false)
      const triggerBounds = await summary.boundingBox()
      const switcherBounds = await page.locator('#pageSwitcherToggle').boundingBox()
      assert.ok(triggerBounds.height >= 44)
      assert.ok(Math.abs(triggerBounds.y - switcherBounds.y) <= 1, 'Legend and page selection share a row')
      assert.ok(switcherBounds.x - (triggerBounds.x + triggerBounds.width) >= 4)
      assert.ok(switcherBounds.x - (triggerBounds.x + triggerBounds.width) <= 12, 'Legend sits directly left of page selection')
      if (profile.hasTouch) {
        await summary.tap()
      } else {
        await summary.click()
      }
      assert.equal(await page.locator('#viewport').evaluate(element => element.scrollLeft), 0)
      assert.equal(await legend.evaluate(element => element.open), true)
      await summary.focus()
      await page.keyboard.press('Escape')
      assert.equal(await legend.evaluate(element => element.open), false)
      await page.keyboard.press('Enter')
      await content.waitFor({ state: 'visible' })
      assert.deepEqual(await content.locator('.upperair-legend__levels h2').allTextContents(), [
        'Höhenströmung und Wetterentwicklung 500 hPa · etwa 5,5 km über dem Meer',
        'Feuchtigkeit in mittleren Höhen 700 hPa · etwa 3 km über dem Meer',
        'Temperatur und Luftmassen 850 hPa · etwa 1,5 km über dem Meer'
      ])
      assert.deepEqual(await content.locator('.upperair-legend__height-list li').allTextContents(), [
        'Verkehrsflugzeuge: 9–12 km · FL 300–400',
        '500 hPa: etwa 5,5 km · FL 180',
        '700 hPa: etwa 3 km · FL 100',
        '850 hPa: etwa 1,5 km · FL 050',
        'Meer: Bezugshöhe für die Bedingungen an Bord'
      ])
      const text = await content.innerText()
      assert.match(text, /552 = 5\.520 m/)
      assert.match(text, /Jetstream.*nicht gesondert dargestellt/)
      assert.match(text, /Luftfeuchtigkeit in Prozent/)
      assert.match(text, /Farben und Linien kennzeichnen feuchte und trockene Bereiche/)
      assert.match(text, /Feuchte Bereiche können auf Wolken und mögliche Niederschläge hinweisen/)
      assert.match(text, /Mit Bodenwetterkarte und Seewetterbericht abgleichen/)
      assert.match(text, /Hohe Feuchtigkeit bedeutet nicht automatisch Regen/)
      assert.match(text, /Auch bei trockener Höhenluft sind tiefe Wolken und Seenebel möglich/)
      assert.match(text, /Keine direkten Angaben zu Temperatur, Wind oder Böen an der Wasseroberfläche/)
      assert.match(text, /Einzelkarten sind keine Entscheidungshilfe zum Auslaufen/)
      assert.match(text, /Aktuelle Berichte und Warnungen beachten/)
      assert.match(text, /Analysen verbinden Messungen mit Modellberechnungen/)
      assert.match(text, /Mit zunehmendem Vorhersagezeitraum steigt die Unsicherheit/)
      assert.equal(await content.getByRole('img', { name: /Schematische Höhenlinien/ }).count(), 1)
      assert.equal(await content.getByRole('img', { name: /Höhenvergleich von Meer bis Reiseflughöhe/ }).count(), 1)
      assert.match(text, /FL 180 entspricht 18\.000 Fuß/)

      const upperAirImage = page.locator('.upperair-grid img').first()
      await upperAirImage.dispatchEvent('mousedown')
      await page.waitForTimeout(650)
      assert.equal(await page.locator('.info-overlay').count(), 0, 'Long-press must not show a card hint')
      await upperAirImage.dispatchEvent('mouseup')

      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme, reducedTransparency: 'reduce' })
        const layout = await page.locator('.upperair-page').evaluate(element => {
          const panel = element.querySelector('.upperair-legend__content')
          const grid = element.querySelector('.upperair-grid')
          const panelBounds = panel.getBoundingClientRect()
          const controls = element.querySelector('.upperair-controls')
          const selectorBounds = document.querySelector('#pageSwitcherToggle').getBoundingClientRect()
          const summaryBounds = element.querySelector('summary').getBoundingClientRect()
          const gridBounds = grid.getBoundingClientRect()
          return {
            left: panelBounds.left,
            right: panelBounds.right,
            width: panelBounds.width,
            top: panelBounds.top,
            bottom: panelBounds.bottom,
            gridTop: gridBounds.top,
            gridBottom: gridBounds.bottom,
            controlsPosition: getComputedStyle(controls).position,
            panelPosition: getComputedStyle(panel).position,
            overflow: panel.scrollWidth > panel.clientWidth,
            scrollable: panel.scrollHeight > panel.clientHeight,
            color: getComputedStyle(panel).color,
            background: getComputedStyle(panel).backgroundColor,
            pageWidth: element.closest('.page').getBoundingClientRect().width,
            selectorRight: selectorBounds.right,
            controlsGap: selectorBounds.left - summaryBounds.right,
            rows: Array.from(grid.querySelectorAll('.upper-row'), row => row.getBoundingClientRect().height)
          }
        })
        assert.ok(
          layout.left >= 0 && layout.right <= profile.viewport.width,
          `The legend must stay within the viewport: ${JSON.stringify(layout)}`
        )
        assert.equal(
          layout.overflow,
          false,
          `The legend must not overflow horizontally: ${JSON.stringify(layout)}`
        )
        assert.equal(layout.pageWidth, profile.viewport.width, 'Opening the legend must not widen the carousel page')
        assert.ok(layout.width <= 352, 'The legend matches the 22rem Bodenwetter panel width')
        assert.ok(layout.selectorRight <= profile.viewport.width)
        assert.ok(layout.controlsGap >= 4 && layout.controlsGap <= 12, 'Controls stay adjacent when the legend is open')
        assert.equal(layout.controlsPosition, 'absolute', 'Controls float above the chart grid')
        assert.equal(layout.panelPosition, 'absolute', 'The legend panel floats over the charts')
        assert.ok(layout.gridTop <= layout.top, 'Charts remain behind the floating controls')
        assert.ok(layout.bottom > layout.gridTop && layout.top < layout.gridBottom, 'The panel overlays the chart area')
        assert.ok(layout.rows.every(height => height > 0), 'All three chart rows remain visible')
        assert.equal(layout.scrollable, true)
        assert.equal(layout.color, 'rgb(255, 255, 255)')
        assert.equal(layout.background, 'rgb(36, 61, 87)')
      }

      await content.focus()
      await page.keyboard.press('ArrowRight')
      assert.equal(await page.locator('.page[data-page="6"]').evaluate(element => element.inert), false)
      await content.dispatchEvent('touchstart', {
        touches: [{ identifier: 0, clientX: 220, clientY: 160 }],
        changedTouches: [{ identifier: 0, clientX: 220, clientY: 160 }]
      })
      await content.dispatchEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 0, clientX: 20, clientY: 160 }]
      })
      assert.equal(await page.locator('.page[data-page="6"]').evaluate(element => element.inert), false)
      await content.evaluate(element => { element.scrollTop = element.scrollHeight })
      assert.ok(await content.evaluate(element => element.scrollTop > 0))
      await page.keyboard.press('Escape')
      assert.equal(await legend.evaluate(element => element.open), false)
      assert.equal(await summary.evaluate(element => element === document.activeElement), true)
      const switcher = page.locator('#pageSwitcherToggle')
      if (profile.hasTouch) {
        await switcher.tap()
      } else {
        await switcher.click()
      }
      await page.locator('#pageOverview').waitFor({ state: 'visible' })
      assert.equal(await page.locator('#viewport').evaluate(element => element.scrollLeft), 0)
      await page.keyboard.press('Escape')
      const columns = await page.locator('.upper-row').first().locator('.card:visible').count()
      assert.equal(columns, profile.viewport.width <= 767 && profile.viewport.height > profile.viewport.width ? 2 : 4)
      assert.deepEqual(errors, [], 'Upper-air legend must not cause runtime errors')

      if (!profile.isMobile) {
        await page.evaluate(() => navigator.serviceWorker.ready)
        await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
        // WebKit reports a network pageerror for the pre-existing missing manifest offline.
        page.off('pageerror', onPageError)
        await context.setOffline(true)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.locator('.page[data-page="6"]').waitFor({ state: 'visible' })
        await summary.click()
        await content.waitFor({ state: 'visible' })
        assert.match(await content.innerText(), /nicht als aktuelle Wetterbewertung/)
        await page.keyboard.press('Escape')
      }
    } finally {
      await context.close()
    }
  }
  console.log(`US-056 upper-air legend checks passed (${browser.browserType().name()}, desktop, phone, tablet, offline)`)
}

module.exports = { runUpperAirLegendCheck }
