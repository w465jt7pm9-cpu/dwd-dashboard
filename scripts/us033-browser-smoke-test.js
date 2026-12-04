const http = require('http')
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const root = path.resolve(__dirname, '..')
const port = Number(process.env.US033_TEST_PORT || 4173)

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

async function navigateToRegionalPage (page, pageIndex) {
  await page.goto(`http://127.0.0.1:${port}/index.html`, {
    waitUntil: 'domcontentloaded'
  })
  await page.waitForTimeout(750)
  for (let index = 0; index < pageIndex; index += 1) {
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(80)
  }
  await page.waitForTimeout(250)
}

async function navigateToNordsee (page) {
  await navigateToRegionalPage(page, 7)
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
  return seaCard(page, 7)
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
  if (!result.zoomed || !result.transform.includes('scale(1.18)')) {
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
  if (result.zoomed || !result.transform.includes('scale(1)')) {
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
  if (result.zoomed || !result.transform.includes('scale(1)')) {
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
    scale: Number(
      element.querySelector('img')?.style.transform.match(/scale\(([^)]+)\)/)?.[1] ||
        1
    ),
    zoomed: element.classList.contains('is-inline-zoomed'),
    lightboxOpen: Boolean(
      document.querySelector('#lightbox')?.classList.contains('open')
    )
  }))
}

async function getResolutionBoundScale (card) {
  return card.evaluate(element => {
    const image = element.querySelector('img')
    if (!image?.naturalWidth || !image.naturalHeight) {
      return 3
    }

    const rect = element.getBoundingClientRect()
    const fitScale = Math.min(
      rect.width / image.naturalWidth,
      rect.height / image.naturalHeight
    )
    const displayedWidth = image.naturalWidth * fitScale
    const displayedHeight = image.naturalHeight * fitScale
    const nativeScale = Math.min(
      image.naturalWidth / (displayedWidth * window.devicePixelRatio),
      image.naturalHeight / (displayedHeight * window.devicePixelRatio)
    )
    return Math.max(1, Math.min(3, nativeScale))
  })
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

  await assertRegionalMapsAreUncropped(page, 7)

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
  if (!result.zoomed || !result.transform.includes('scale(1.18)')) {
    throw new Error(`Desktop wheel zoom failed: ${JSON.stringify(result)}`)
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'hidden') {
    throw new Error('Desktop card horizon should be hidden while zoomed')
  }

  for (let index = 0; index < 15; index += 1) {
    await page.mouse.wheel(0, -500)
  }
  result = await getCardZoom(page, card)
  const desktopResolutionLimit = await getResolutionBoundScale(card)
  if (Math.abs(result.scale - desktopResolutionLimit) > 0.01) {
    throw new Error(
      `Desktop resolution limit failed: ${JSON.stringify({ result, desktopResolutionLimit })}`
    )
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
  if (result.zoomed || !result.transform.includes('scale(1)')) {
    throw new Error(`Desktop reset failed: ${JSON.stringify(result)}`)
  }
  if ((await horizon.evaluate(element => getComputedStyle(element).visibility)) !== 'visible') {
    throw new Error('Desktop card horizon should return after zoom reset')
  }

  await card.dblclick({ position: { x: 80, y: 80 } })
  result = await getCardZoom(page, card)
  if (!result.zoomed || !result.transform.includes('scale(2)')) {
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
  if (result.zoomed || !result.transform.includes('scale(1)')) {
    throw new Error(`Desktop double-click reset failed: ${JSON.stringify(result)}`)
  }

  const secondCard = page.locator(
    '.page[data-page="7"] .sea-region-grid .card'
  ).nth(1)
  await secondCard.hover()
  await page.mouse.wheel(0, -500)
  await page.waitForTimeout(50)
  const secondResult = await getCardZoom(page, secondCard)
  if (!secondResult.zoomed || !secondResult.transform.includes('scale(1.18)')) {
    throw new Error(`Second card wheel zoom failed: ${JSON.stringify(secondResult)}`)
  }

  await page.keyboard.press('+')
  await page.waitForTimeout(50)
  const firstResultAfterSecondZoom = await getCardZoom(page, card)
  const secondResultAfterPlus = await getCardZoom(page, secondCard)
  if (firstResultAfterSecondZoom.zoomed) {
    throw new Error('Plus key changed the first card instead of the hovered card')
  }
  if (!secondResultAfterPlus.transform.includes('scale(1.36)')) {
    throw new Error(`Plus key did not change second card: ${JSON.stringify(secondResultAfterPlus)}`)
  }

  await page.keyboard.press('-')
  await page.waitForTimeout(50)
  const secondResultAfterMinus = await getCardZoom(page, secondCard)
  if (!secondResultAfterMinus.transform.includes('scale(1.18)')) {
    throw new Error(`Minus key did not change second card: ${JSON.stringify(secondResultAfterMinus)}`)
  }

  await card.focus()
  await page.keyboard.press('Escape')
  await card.click({ position: { x: 80, y: 80 } })
  result = await getCardZoom(page, card)
  if (result.lightboxOpen) {
    throw new Error('Card tap/click opened the Lightbox')
  }

  for (const pageIndex of [3, 8, 9, 10]) {
    await runRegionalPageDesktopCheck(browser, pageIndex)
  }

  await page.close()
  console.log('US-033 and US-035 desktop Playwright smoke checks passed')
}

async function runMobileCheck (browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  })
  const page = await context.newPage()
  await navigateToNordsee(page)
  await assertRegionalMapsAreUncropped(page, 7)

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
  if (result.zoomed || !result.transform.includes('scale(1)')) {
    throw new Error(`Mobile double-tap reset failed: ${JSON.stringify(result)}`)
  }

  await dispatchDoubleTap(session, tapPoint)
  result = await getCardZoom(page, card)
  if (!result.zoomed || !result.transform.includes('scale(2)')) {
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
  if (result.zoomed || !result.transform.includes('scale(1)')) {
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
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3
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
  await card.evaluate(element => {
    const image = element.querySelector('img')
    Object.defineProperties(image, {
      naturalWidth: { configurable: true, value: 640 },
      naturalHeight: { configurable: true, value: 468 }
    })
  })
  const iphoneResolutionLimit = await getResolutionBoundScale(card)
  if (iphoneResolutionLimit >= 1.5) {
    throw new Error(
      `Expected a lower iPhone zoom cap for the 640px map, got ${iphoneResolutionLimit}`
    )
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
    result.lightboxOpen ||
    result.scale > iphoneResolutionLimit + 0.01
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
    Math.abs(result.scale - iphoneResolutionLimit) > 0.01
  ) {
    throw new Error(
      `Double-tap exceeded the iPhone resolution limit: ${JSON.stringify({
        result,
        iphoneResolutionLimit
      })}`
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

;(async () => {
  const server = createServer()
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve))

  const browser = await chromium.launch({ headless: true })
  try {
    await runDesktopCheck(browser)
    await runMobileCheck(browser)
    await runNorthAtlanticMobileCheck(browser)
  } finally {
    await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
})().catch(error => {
  console.error(error)
  process.exit(1)
})
