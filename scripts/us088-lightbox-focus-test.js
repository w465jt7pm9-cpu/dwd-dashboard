const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US088_TEST_PORT || 4176)
const mimeTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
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
    viewport: { width: 1280, height: 800 },
    serviceWorkers: 'block'
  })
  const page = await context.newPage()

  try {
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === `http://127.0.0.1:${port}`) {
        return route.continue()
      }
      return route.abort()
    })
    await page.goto(`http://127.0.0.1:${port}/`, {
      waitUntil: 'domcontentloaded'
    })

    await page.locator('#pageSwitcherToggle').click()
    const overview = page.locator('#pageOverview')
    await overview.waitFor({ state: 'visible' })
    await overview.locator('.page-overview__item').nth(6).click()
    await page.waitForFunction(() =>
      document.querySelector('.page[data-page="6"]')?.inert === false
    )

    const image = page.locator('.page[data-page="6"] img[data-base][data-path]').first()
    const imageHandle = await image.elementHandle()
    const unloadedNeighbor = page.locator('.page[data-page="6"] img[data-base][data-path]').nth(1)
    const unloadedNeighborHandle = await unloadedNeighbor.elementHandle()
    const lightbox = page.locator('#lightbox')
    const weatherPanel = page.locator('#lightboxWeatherlage')

    assert.equal(await image.evaluate(element => element.tabIndex), -1)
    assert.equal(await image.getAttribute('role'), null)
    await image.evaluate(element => {
      element.src = '/missing-lightbox-test-image.png'
    })
    await page.waitForFunction(
      element => element.complete && element.naturalWidth === 0,
      imageHandle
    )
    await unloadedNeighbor.evaluate(element => {
      element.src = '/missing-lightbox-neighbor.png'
    })
    await page.waitForFunction(
      element => element.complete && element.naturalWidth === 0,
      unloadedNeighborHandle
    )
    assert.equal(await image.evaluate(element => element.tabIndex), -1)
    assert.equal(await image.getAttribute('role'), null)
    assert.equal(await unloadedNeighbor.evaluate(element => element.tabIndex), -1)
    assert.equal(await unloadedNeighbor.getAttribute('role'), null)
    await image.evaluate(element => element.click())
    assert.equal(
      await lightbox.evaluate(element => element.classList.contains('open')),
      false,
      `${browserType.name()}: a failed image cannot open an empty lightbox`
    )

    await image.evaluate(async element => {
      element.src = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="navy"/></svg>'
      )
      await element.decode()
    })
    await page.waitForFunction(
      element => element.tabIndex === 0 && element.getAttribute('role') === 'button',
      imageHandle
    )

    assert.equal(await image.getAttribute('role'), 'button')
    assert.equal(await image.evaluate(element => element.tabIndex), 0)
    assert.match(await image.getAttribute('aria-label'), /vergrößern/i)

    const previous = page.locator('#lbPrev')
    const next = page.locator('#lbNext')

    async function assertFocus (locator, message) {
      const element = await locator.elementHandle()
      try {
        await page.waitForFunction(
          expected => expected === document.activeElement,
          element,
          { timeout: 3000 }
        )
      } catch (error) {
        const active = await page.evaluate(() => {
          const element = document.activeElement
          return {
            tag: element?.tagName,
            id: element?.id,
            className: element?.className,
            role: element?.getAttribute('role'),
            ariaHidden: element?.getAttribute('aria-hidden')
          }
        })
        throw new Error(`${message}; actual focus: ${JSON.stringify(active)}`, { cause: error })
      }
      assert.equal(
        await locator.evaluate(current => current === document.activeElement),
        true,
        message
      )
    }

    async function waitForLightbox (open) {
      await page.waitForFunction(
        expectedOpen => document.querySelector('#lightbox')?.classList.contains('open') === expectedOpen,
        open
      )
    }

    async function openWithKey (key) {
      await image.focus()
      await page.keyboard.press(key)
      await waitForLightbox(true)
      assert.equal(await lightbox.getAttribute('role'), 'dialog')
      assert.equal(await lightbox.getAttribute('aria-modal'), 'true')
      await assertFocus(previous, `${browserType.name()}: focus starts on the visible previous control`)
      assert.equal(
        await previous.evaluate(element => element.matches(':focus-visible')),
        true,
        `${browserType.name()}: keyboard opening exposes a visible focus indicator`
      )
    }

    await openWithKey('Enter')
    const originalLightboxSource = await page.locator('#lightboxImg').getAttribute('src')
    await next.click()
    assert.equal(
      await page.locator('#lightboxImg').getAttribute('src'),
      originalLightboxSource,
      `${browserType.name()}: unloaded images stay out of the lightbox gallery`
    )
    await unloadedNeighbor.evaluate(async element => {
      element.src = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="teal"/></svg>'
      )
      await element.decode()
    })
    await page.waitForFunction(
      element => element.tabIndex === 0 && element.getAttribute('role') === 'button',
      unloadedNeighborHandle
    )
    assert.equal(
      await page.locator('#lightboxImg').getAttribute('src'),
      originalLightboxSource,
      `${browserType.name()}: loading a sibling preserves the current image`
    )
    await previous.focus()
    await weatherPanel.evaluate(element => {
      element.textContent = 'Langer Wetterlagebericht. '.repeat(300)
      element.classList.remove('is-hidden')
    })
    await page.waitForFunction(() => {
      const panel = document.querySelector('#lightboxWeatherlage')
      return panel.scrollHeight > panel.clientHeight
    })
    await page.keyboard.press('Tab')
    await assertFocus(next, `${browserType.name()}: Tab reaches the next control`)
    await page.keyboard.press('Tab')
    await assertFocus(
      weatherPanel,
      `${browserType.name()}: Tab reaches the scrollable weather report`
    )
    await page.keyboard.press('PageDown')
    await page.waitForFunction(() =>
      document.querySelector('#lightboxWeatherlage').scrollTop > 0
    )
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(() =>
      document.querySelector('#lightboxWeatherlage').classList.contains('is-hidden')
    )
    await assertFocus(
      next,
      `${browserType.name()}: navigation moves focus before hiding the report`
    )
    assert.equal(
      await page.locator('#lightboxImg').getAttribute('src'),
      await unloadedNeighbor.evaluate(element => element.src)
    )
    await page.keyboard.press('Escape')
    await waitForLightbox(false)
    await assertFocus(image, `${browserType.name()}: Escape restores focus after scrolling`)

    await openWithKey('Enter')
    await page.keyboard.press('Tab')
    await assertFocus(next, `${browserType.name()}: Tab reaches the next visible control`)
    await page.keyboard.press('Tab')
    await assertFocus(previous, `${browserType.name()}: Tab wraps inside the lightbox`)
    await page.keyboard.press('Shift+Tab')
    await assertFocus(next, `${browserType.name()}: Shift+Tab wraps inside the lightbox`)
    await page.keyboard.press('Escape')
    await waitForLightbox(false)
    await assertFocus(image, `${browserType.name()}: Escape restores focus to the opener`)

    await openWithKey('Space')
    await page.keyboard.press('Escape')
    await waitForLightbox(false)
    await assertFocus(image, `${browserType.name()}: Space activation restores focus`)

    await image.click()
    await waitForLightbox(true)
    await page.keyboard.press('Escape')
    await waitForLightbox(false)
    await assertFocus(image, `${browserType.name()}: pointer activation restores focus`)

    await image.evaluate(element => element.click())
    await waitForLightbox(true)
    await assertFocus(
      previous,
      `${browserType.name()}: coordinate-less activation opens the lightbox`
    )
    await page.keyboard.press('Escape')
    await waitForLightbox(false)
    await assertFocus(image, `${browserType.name()}: assistive activation restores focus`)

    await context.setOffline(true)
    await page.waitForFunction(() => navigator.onLine === false)
    assert.equal(await image.getAttribute('role'), 'button')
    assert.equal(await image.evaluate(element => element.tabIndex), 0)
    await openWithKey('Enter')
    await page.keyboard.press('Escape')
    await waitForLightbox(false)
    await assertFocus(image, `${browserType.name()}: loaded offline image stays operable`)

    console.log(`US-088 Lightbox focus checks passed (${browserType.name()})`)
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
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
    })
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
