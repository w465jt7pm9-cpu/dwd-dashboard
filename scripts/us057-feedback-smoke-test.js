const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US057_TEST_PORT || 4178)
const githubOrigin = 'https://github.com'
const feedbackFormUrl = `${githubOrigin}/w465jt7pm9-cpu/dwd-dashboard/issues/new?template=feedback.yml`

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

function checkFeedbackForm () {
  const directory = path.join(root, '.github', 'ISSUE_TEMPLATE')
  const config = fs.readFileSync(path.join(directory, 'config.yml'), 'utf8')
  assert.match(config, /blank_issues_enabled:\s*false/)
  const forms = fs.readdirSync(directory).filter(name => /\.ya?ml$/.test(name) && name !== 'config.yml')
  assert.deepEqual(forms, ['feedback.yml'], 'Feedback needs no choice of issue type')
  const form = fs.readFileSync(path.join(directory, forms[0]), 'utf8')
  assert.match(form, /keine persönlichen oder vertraulichen Daten/)
  assert.match(form, /Screenshots sind freiwillig/)
  const fields = form.split(/^  - type: /m).slice(1).filter(field => !field.startsWith('markdown'))
  assert.deepEqual(fields.map(field => ({
    id: field.match(/id: (\w+)/)?.[1],
    required: /required:\s*true/.test(field)
  })), [
    { id: 'feedback', required: true },
    { id: 'expectation', required: false },
    { id: 'details', required: false }
  ])
}

async function checkFeedbackLink (page, link) {
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    link.click()
  ])
  await popup.waitForLoadState('domcontentloaded')
  assert.equal(popup.url(), feedbackFormUrl)
  await popup.close()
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
  const githubRequests = []
  context.on('request', request => {
    if (new URL(request.url()).origin === githubOrigin) githubRequests.push(request.url())
  })

  try {
    await context.route('**/*', route => {
      const requestUrl = new URL(route.request().url())
      if (requestUrl.origin === `http://127.0.0.1:${port}`) {
        return route.continue()
      }
      if (requestUrl.origin === githubOrigin) {
        return route.fulfill({
          contentType: 'text/html',
          body: 'GitHub issue form mock'
        })
      }
      return route.abort()
    })
    await page.goto(`http://127.0.0.1:${port}/index.html`, {
      waitUntil: 'domcontentloaded'
    })
    assert.deepEqual(githubRequests, [], 'Loading the app must not contact GitHub')

    const toggle = page.locator('#pageSwitcherToggle')
    const overview = page.locator('#pageOverview')
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    const overviewEntry = overview.getByRole('button', { name: 'Feedback geben', exact: true })
    assert.ok((await overviewEntry.boundingBox()).height >= 44)
    await overviewEntry.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Feedback geben', exact: true })
    await dialog.waitFor({ state: 'visible' })
    const notice = await dialog.locator('#feedbackDialogIntro').innerText()
    assert.match(notice, /GitHub.*externen Dienst/)
    assert.match(notice, /Internetverbindung.*GitHub-Konto/)
    assert.match(notice, /öffentlich/)
    assert.match(notice, /überträgt nichts automatisch/)
    assert.match(notice, /vor.*absendest/)
    assert.match(notice, /keine persönlichen oder vertraulichen Daten/)
    assert.match(notice, /Screenshots sind freiwillig/)

    for (const viewport of [
      { width: 919, height: 988 },
      { width: 375, height: 667 }
    ]) {
      await page.setViewportSize(viewport)
      const noticeGap = await dialog.evaluate(element => {
        const intro = element.querySelector('#feedbackDialogIntro')
        const link = element.querySelector('a')
        return link.getBoundingClientRect().top - intro.getBoundingClientRect().bottom
      })
      assert.ok(
        noticeGap >= 8,
        `Feedback notice must be separated from its controls at ${viewport.width}x${viewport.height}; got ${noticeGap}px`
      )
    }

    const formLink = dialog.getByRole('link')
    assert.equal(await formLink.count(), 1)
    assert.deepEqual(await formLink.evaluate(link => ({
      text: link.innerText,
      label: link.getAttribute('aria-label'),
      href: link.href,
      target: link.target,
      rel: link.rel,
      externalCue: getComputedStyle(link, '::after').content.includes('↗')
    })), {
      text: 'Formular auf GitHub öffnen',
      label: 'Formular auf GitHub öffnen (öffnet in neuem Tab)',
      href: feedbackFormUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      externalCue: true
    })
    assert.deepEqual(githubRequests, [], 'Opening the notice must not contact GitHub')

    const close = dialog.getByRole('button', { name: 'Schließen' })
    await close.focus()
    await page.keyboard.press('Shift+Tab')
    assert.equal(await formLink.evaluate(link => link === document.activeElement), true)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await overview.isVisible(), true, 'Escape closes only the feedback dialog')
    await page.waitForFunction(() => document.activeElement.matches('.page-overview__feedback'))
    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'visible' })

    await checkFeedbackLink(page, formLink)
    assert.equal(await overview.isVisible(), true)
    assert.equal(await page.locator('.page[data-page="0"]').evaluate(element => element.inert), false)
    await close.click()
    await dialog.waitFor({ state: 'hidden' })
    await page.waitForFunction(() =>
      document.activeElement.matches('.page-overview__feedback')
    )
    assert.equal(await page.evaluate(() => document.activeElement.matches('.page-overview__feedback')), true)

    await toggle.click()
    await overview.waitFor({ state: 'hidden' })
    await toggle.click()
    await overview.waitFor({ state: 'visible' })
    await overview.locator('.page-overview__item').nth(7).click()
    await page.waitForFunction(() =>
      document.querySelector('.page[data-page="7"]')?.inert === false
    )
    await page.waitForTimeout(300)

    const footerEntry = page.locator('.links-page__footer').getByRole('button', { name: 'Feedback geben', exact: true })
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 768, height: 1024 },
      { width: 1280, height: 900 }
    ]) {
      await page.setViewportSize(viewport)
      await page.waitForFunction(() =>
        Math.abs(document.querySelector('.page[data-page="7"]').getBoundingClientRect().left) <= 1
      )
      await footerEntry.scrollIntoViewIfNeeded()
      assert.ok((await footerEntry.boundingBox()).height >= 44)
    }

    await page.setViewportSize({ width: 320, height: 568 })
    await page.waitForFunction(() =>
      Math.abs(document.querySelector('.page[data-page="7"]').getBoundingClientRect().left) <= 1
    )
    await footerEntry.focus()
    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'visible' })
    const dialogBounds = await dialog.boundingBox()
    assert.ok(dialogBounds.x >= 0 && dialogBounds.y >= 0)
    assert.ok(dialogBounds.x + dialogBounds.width <= 320)
    assert.ok(dialogBounds.y + dialogBounds.height <= 568)
    assert.equal(await page.locator('.page[data-page="7"]').evaluate(element => element.inert), false)

    await checkFeedbackLink(page, formLink)
    assert.equal(await page.locator('.page[data-page="7"]').evaluate(element => element.inert), false)
    console.log(`US-057 feedback checks passed (${browserType.name()})`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function main () {
  checkFeedbackForm()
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
