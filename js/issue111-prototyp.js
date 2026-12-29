const layoutParam = 'prototyp111'
const originalUrl = 'https://opendata.dwd.de/weather/charts/analysis/Z__C_EDZW_LATEST_tka01%2Cana_bwkman_dwdsk_O_000000_000000_LATEST_WVHASW.png'
const snapshotUrl = 'https://opendata.dwd.de/weather/charts/analysis/Z__C_EDZW_20261229032615_tka01%2Cana_bwkman_dwdsk_O_000000_000000_202612290000_WVHASW.png'
const imageUrl = './images/issue111-seewetter-20261229-00utc.png'
const imageAlt = 'DWD-Bodenanalyse für Nordatlantik und Europa mit Isobaren, Fronten und Zugpfeilen für Hochs und Tiefs'
const analysisUrl = './images/issue111-bodenanalyse-20261229-00utc.png'
const analysisSource = 'https://opendata.dwd.de/weather/charts/analysis/Z__C_EDZW_20261229012032_tka01%2Cana_bwkman_dwdna_O_000000_000000_202612290000_WV12.png'
const alignedMaps = `
  <div class="issue111-aligned-maps">
    <img class="issue111-aligned-analysis" src="${analysisUrl}" loading="lazy"
      alt="DWD-Bodenanalyse, Ausschnitt Nord- und Ostsee">
    <img class="issue111-aligned-trend" src="${imageUrl}" loading="lazy"
      alt="DWD-Seewettertrend, Ausschnitt Nord- und Ostsee mit Zugpfeilen" aria-hidden="true">
  </div>`

const page = document.getElementById('bodenSeewetterPage')
const controls = page.querySelector('.boden-seewetter-map-controls')
const analysis = page.querySelector('.boden-seewetter-analysis-card')
const report = document.getElementById('bodenSeewetterCurrent')

const stylesheet = document.createElement('link')
stylesheet.rel = 'stylesheet'
stylesheet.href = './css/issue111-prototyp.css'
stylesheet.addEventListener('load', initialize, { once: true })
document.head.append(stylesheet)

function initialize () {
  page.classList.add('issue111-prototype')
  const chooser = document.createElement('section')
  chooser.className = 'issue111-chooser'
  chooser.innerHTML = `
    <label for="issue111-layout">UX-Prototyp #111</label>
    <select id="issue111-layout">
      <option value="a">A · Am selben Ort überblenden</option>
      <option value="b">B · Karten untereinander</option>
    </select>`

  const comparison = document.createElement('section')
  comparison.className = 'issue111-comparison'
  comparison.setAttribute('aria-label', 'Vergleich im gemeinsamen Kartenausschnitt')
  comparison.innerHTML = `
    <div class="issue111-actions">
      <button type="button" class="issue111-toggle" disabled>24-h-Trend zeigen</button>
      <button type="button" class="issue111-enlarge" aria-haspopup="dialog">Ausschnitt vergrößern</button>
    </div>
    <p class="issue111-map-status" role="status">Bodenanalyse · 29.12.2026, 00 UTC</p>
    ${alignedMaps}
    <p class="issue111-source">Feste DWD-Ausgaben · gemeinsamer Nord-/Ostsee-Ausschnitt ·
      <a href="${analysisSource}">Original der Bodenanalyse</a> ·
      <a href="${snapshotUrl}">Original des Seewettertrends</a> ·
      <a href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a></p>`

  const trend = document.createElement('section')
  trend.className = 'issue111-trend'
  trend.setAttribute('aria-labelledby', 'issue111-trend-title')
  trend.hidden = true
  trend.innerHTML = `
    <h2 id="issue111-trend-title">DWD-Seewetter: Analyse mit 24-h-Trend</h2>
    <p><strong>Feste Beispielkarte:</strong> Analyse vom <time datetime="2026-12-29T00:00:00Z">29.12.2026, 00 UTC</time> · Trend bis <time datetime="2026-12-30T00:00:00Z">30.12.2026, 00 UTC</time>.</p>
    <p>Die Pfeile zeigen, wohin die Druckgebiete in den 24 Stunden ab Analysezeit voraussichtlich ziehen – nicht die Windrichtung.</p>
    <button type="button" class="issue111-zoom" aria-label="DWD-Seewetterkarte vergrößern" aria-haspopup="dialog">
      <img src="${imageUrl}" alt="${imageAlt}" loading="lazy">
      <span>Karte vergrößern</span>
    </button>
    <details>
      <summary>Zeichen erklärt</summary>
      <dl>
        <dt>WKN · Weakening</dt><dd>Das Druckgebiet schwächt sich ab.</dd>
        <dt>INTSF · Intensifying</dt><dd>Das Druckgebiet verstärkt sich: Ein Tief vertieft sich, ein Hoch baut sich auf.</dd>
        <dt>FLN · Filling</dt><dd>Das Tief füllt sich auf: Sein Kerndruck steigt.</dd>
        <dt>NOSIG · No significant change</dt><dd>Die Stärke ändert sich voraussichtlich nicht wesentlich. Das Druckgebiet kann trotzdem weiterziehen.</dd>
      </dl>
    </details>
    <a class="issue111-report-link" href="#bodenSeewetterCurrent">Zum Seewetterbericht und zur Revierwahl</a>
    <p class="issue111-source">Quelle: Deutscher Wetterdienst, Seewetteramt Hamburg ·
      <a href="${snapshotUrl}">Original dieser Ausgabe</a> ·
      <a href="${originalUrl}">Aktuelle DWD-Karte</a> ·
      <a href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a> · unverändert</p>`

  const dialog = document.createElement('dialog')
  dialog.className = 'issue111-dialog'
  dialog.setAttribute('aria-labelledby', 'issue111-zoom-title')
  dialog.innerHTML = `
    <header>
      <h2 id="issue111-zoom-title">DWD-Seewetterkarte</h2>
      <button type="button" class="issue111-toggle" hidden disabled>24-h-Trend zeigen</button>
      <form method="dialog"><button autofocus>Schließen</button></form>
    </header>
    <div class="issue111-zoom-surface" tabindex="0" role="region" aria-label="Vergrößerte Karte, horizontal und vertikal scrollbar">
      <img class="issue111-full-image" alt="${imageAlt}">
      ${alignedMaps}
    </div>`

  controls.before(chooser)
  analysis.before(comparison)
  analysis.after(trend)
  document.body.append(dialog)
  report.tabIndex = -1

  const layout = chooser.querySelector('select')
  const analysisLegend = controls.querySelector('.boden-seewetter-front-legend')
  const zoom = trend.querySelector('.issue111-zoom')
  const enlarge = comparison.querySelector('.issue111-enlarge')
  const mapStatus = comparison.querySelector('.issue111-map-status')
  const dialogToggle = dialog.querySelector('.issue111-toggle')
  const toggles = [comparison.querySelector('.issue111-toggle'), dialogToggle]
  const maps = [
    comparison.querySelector('.issue111-aligned-maps'),
    dialog.querySelector('.issue111-aligned-maps')
  ]
  let showTrend = false
  let dialogOpener

  function render () {
    const stacked = layout.value === 'b'
    comparison.hidden = stacked
    analysis.hidden = !stacked
    analysisLegend.hidden = !stacked && showTrend
    trend.hidden = !stacked && !showTrend
    zoom.hidden = !stacked
    mapStatus.textContent = showTrend
      ? 'Analyse mit 24-h-Trend · ab 29.12.2026, 00 UTC'
      : 'Bodenanalyse · 29.12.2026, 00 UTC'
    toggles.forEach(button => {
      button.textContent = showTrend ? 'Bodenanalyse zeigen' : '24-h-Trend zeigen'
    })
    maps.forEach(map => {
      map.classList.toggle('is-trend', showTrend)
      map.querySelector('.issue111-aligned-analysis').setAttribute('aria-hidden', String(showTrend))
      map.querySelector('.issue111-aligned-trend').setAttribute('aria-hidden', String(!showTrend))
    })
  }

  layout.value = new URLSearchParams(location.search).get(layoutParam)
  layout.addEventListener('change', () => {
    const url = new URL(location.href)
    url.searchParams.set(layoutParam, layout.value)
    history.replaceState(history.state, '', url)
    render()
  })
  toggles.forEach(button => {
    button.addEventListener('click', () => {
      showTrend = !showTrend
      if (showTrend) analysisLegend.open = false
      render()
    })
  })

  const comparisonImages = [...maps[0].querySelectorAll('img')]
  comparisonImages.forEach(image => { image.loading = 'eager' })
  Promise.all(comparisonImages.map(image => image.decode())).then(() => {
    toggles.forEach(button => { button.disabled = false })
    enlarge.disabled = false
  }).catch(() => {
    mapStatus.textContent = 'Der Vergleich konnte nicht geladen werden. Die Originalkarten sind verlinkt.'
  })

  function openZoom (opener, aligned) {
    dialogOpener = opener
    const fullImage = dialog.querySelector('.issue111-full-image')
    fullImage.hidden = aligned
    dialogToggle.hidden = !aligned
    maps[1].hidden = !aligned
    if (!aligned) fullImage.src = imageUrl
    dialog.showModal()
  }
  enlarge.disabled = true
  enlarge.addEventListener('click', () => openZoom(enlarge, true))
  zoom.addEventListener('click', () => openZoom(zoom, false))
  dialog.addEventListener('keydown', event => event.stopPropagation())
  dialog.addEventListener('close', () => dialogOpener.focus({ preventScroll: true }))
  trend.querySelector('.issue111-report-link').addEventListener('click', event => {
    event.preventDefault()
    report.focus({ preventScroll: true })
    report.scrollIntoView({ block: 'start' })
  })
  render()
}
