const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium, webkit } = require('playwright')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US057_TEST_PORT || 4178)
const githubOrigin = 'https://github.com'
const bugFormUrl = `${githubOrigin}/w465jt7pm9-cpu/dwd-dashboard/issues/new?template=bug_report.yml`
const featureFormUrl = `${githubOrigin}/w465jt7pm9-cpu/dwd-dashboard/issues/new?template=feature_request.yml`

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

function assertRequiredField (template, id) {
  const fieldStart = template.indexOf(`id: ${id}`)
  assert.notEqual(fieldStart, -1, `GitHub form field ${id} exists`)
  const nextField = template.indexOf('\n  - type:', fieldStart)
  const field = template.slice(fieldStart, nextField === -1 ? undefined : nextField)
  assert.match(field, /required:\s*true/, `GitHub form field ${id} is required`)
}

function checkIssueForms () {
  const directory = path.join(root, '.github', 'ISSUE_TEMPLATE')
  const config = fs.readFileSync(path.join(directory, 'config.yml'), 'utf8')
  const bugForm = fs.readFileSync(path.join(directory, 'bug_report.yml'), 'utf8')
  const featureForm = fs.readFileSync(path.join(directory, 'feature_request.yml'), 'utf8')

  assert.match(config, /blank_issues_enabled:\s*false/)
  for (const id of ['page', 'observed', 'expected', 'reproduction', 'device_browser', 'connection']) {
    assertRequiredField(bugForm, id)
  }
  assert.match(bugForm, /Weitere Details oder Screenshot \(optional\)/)
  assert.match(bugForm, /keine persönlichen[\s\S]*vertraulichen Daten/)
  for (const id of ['problem_or_goal', 'desired_result']) {
    assertRequiredField(featureForm, id)
  }
  assert.match(featureForm, /id: solution_idea/)
  assert.doesNotMatch(
    featureForm.slice(featureForm.indexOf('id: solution_idea')),
    /required:\s*true/,
    'A proposed solution remains optional'
  )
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
    const overviewEntry = overview.locator('.page-overview__feedback')
    assert.ok((await overviewEntry.boundingBox()).height >= 44)
    await overviewEntry.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Hilfe & Feedback' })
    await dialog.waitFor({ state: 'visible' })
    const notice = await dialog.locator('#feedbackDialogIntro').innerText()
    assert.match(notice, /GitHub.*externen Dienst/)
    assert.match(notice, /Internetverbindung.*GitHub-Konto/)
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
        const links = element.querySelector('.feedback-dialog__links')
        return links.getBoundingClientRect().top - intro.getBoundingClientRect().bottom
      })
      assert.ok(
        noticeGap >= 8,
        `Feedback notice must be separated from its controls at ${viewport.width}x${viewport.height}; got ${noticeGap}px`
      )
    }

    const formLinks = dialog.locator('.feedback-dialog__links a')
    assert.deepEqual(await formLinks.evaluateAll(links => links.map(link => ({
      text: link.innerText,
      label: link.getAttribute('aria-label'),
      href: link.href,
      target: link.target,
      rel: link.rel,
      externalCue: getComputedStyle(link, '::after').content.includes('↗')
    }))), [
      {
        text: 'Fehler melden',
        label: 'Fehler melden auf GitHub (öffnet in neuem Tab)',
        href: bugFormUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        externalCue: true
      },
      {
        text: 'Verbesserung vorschlagen',
        label: 'Verbesserung vorschlagen auf GitHub (öffnet in neuem Tab)',
        href: featureFormUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        externalCue: true
      }
    ])
    assert.deepEqual(githubRequests, [], 'Opening the notice must not contact GitHub')

    const [bugPopup] = await Promise.all([
      page.waitForEvent('popup'),
      formLinks.first().click()
    ])
    await bugPopup.waitForLoadState('domcontentloaded')
    assert.equal(bugPopup.url(), bugFormUrl)
    await bugPopup.close()
    assert.equal(await overview.isVisible(), true)
    assert.equal(await page.locator('.page[data-page="0"]').evaluate(element => element.inert), false)
    await dialog.getByRole('button', { name: 'Schließen' }).click()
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

    const footerEntry = page.locator('.links-page__footer [data-feedback-open]')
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

    const [featurePopup] = await Promise.all([
      page.waitForEvent('popup'),
      formLinks.nth(1).click()
    ])
    await featurePopup.waitForLoadState('domcontentloaded')
    assert.equal(featurePopup.url(), featureFormUrl)
    await featurePopup.close()
    assert.equal(await page.locator('.page[data-page="7"]').evaluate(element => element.inert), false)
    console.log(`US-057 feedback checks passed (${browserType.name()})`)
  } finally {
    await context.close()
    await browser.close()
  }
}

async function main () {
  checkIssueForms()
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
