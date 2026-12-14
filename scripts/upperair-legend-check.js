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
        'Oben lenkt500 hPa · etwa 5,5 km',
        'Mitte befeuchtet700 hPa · etwa 3 km',
        'Unten zeigt die Luftmasse850 hPa · etwa 1,5 km'
      ])
      const text = await content.innerText()
      assert.match(text, /552 bedeutet etwa 5\.520 m/)
      assert.match(text, /Jetstream.*nicht direkt/)
      assert.match(text, /keinen Regen am Boot/)
      assert.match(text, /keinen Hafenwind/)
      assert.match(text, /Seewetterberichte und Warnungen/)
      assert.match(text, /keine Eintrittswahrscheinlichkeit/)
      assert.equal(await content.getByRole('img', { name: /Schematische Höhenlinien/ }).count(), 1)
      assert.equal(await content.getByRole('img', { name: /Vom Segelboot bis zur Reiseflughöhe/ }).count(), 1)
      assert.match(text, /FL 180 steht für 18\.000 Fuß Druckhöhe/)

      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme, reducedTransparency: 'reduce' })
        const layout = await page.locator('.upperair-page').evaluate(element => {
          const panel = element.querySelector('.upperair-legend__content')
          const grid = element.querySelector('.upperair-grid')
          const panelBounds = panel.getBoundingClientRect()
          const selectorBounds = document.querySelector('#pageSwitcherToggle').getBoundingClientRect()
          const summaryBounds = element.querySelector('summary').getBoundingClientRect()
          return {
            left: panelBounds.left,
            right: panelBounds.right,
            bottom: panelBounds.bottom,
            gridTop: grid.getBoundingClientRect().top,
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
        assert.ok(layout.left >= 0 && layout.right <= profile.viewport.width)
        assert.equal(layout.overflow, false, 'The legend must not overflow horizontally')
        assert.equal(layout.pageWidth, profile.viewport.width, 'Opening the legend must not widen the carousel page')
        assert.ok(layout.selectorRight <= profile.viewport.width)
        assert.ok(layout.controlsGap >= 4 && layout.controlsGap <= 12, 'Controls stay adjacent when the legend is open')
        assert.ok(layout.bottom <= layout.gridTop + 1, 'The legend must not cover the charts')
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
        assert.match(await content.innerText(), /keine aktuelle Wetterbewertung/)
        await page.keyboard.press('Escape')
      }
    } finally {
      await context.close()
    }
  }
  console.log(`US-056 upper-air legend checks passed (${browser.browserType().name()}, desktop, phone, tablet, offline)`)
}

module.exports = { runUpperAirLegendCheck }
