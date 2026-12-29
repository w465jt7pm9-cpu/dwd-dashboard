const layoutParam = 'prototyp111'
const originalUrl = 'https://opendata.dwd.de/weather/charts/analysis/Z__C_EDZW_LATEST_tka01%2Cana_bwkman_dwdsk_O_000000_000000_LATEST_WVHASW.png'
const snapshotUrl = 'https://opendata.dwd.de/weather/charts/analysis/Z__C_EDZW_20261229032615_tka01%2Cana_bwkman_dwdsk_O_000000_000000_202612290000_WVHASW.png'
const imageUrl = './images/issue111-seewetter-20261229-00utc.png'
const imageAlt = 'DWD-Bodenanalyse für Nordatlantik und Europa mit Isobaren, Fronten und Zugpfeilen für Hochs und Tiefs'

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
      <option value="a">A · Karten umschalten</option>
      <option value="b">B · Karten untereinander</option>
    </select>
    <div role="group" aria-label="Wetterkarte" class="issue111-map-choice">
      <button type="button" aria-pressed="true" data-map="analysis">Bodenanalyse</button>
      <button type="button" aria-pressed="false" data-map="trend">Seewettertrend</button>
    </div>`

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
      <form method="dialog"><button autofocus>Schließen</button></form>
    </header>
    <div class="issue111-zoom-surface" tabindex="0" role="region" aria-label="Vergrößerte Karte, horizontal und vertikal scrollbar">
      <img alt="${imageAlt}">
    </div>`

  controls.before(chooser)
  analysis.after(trend)
  document.body.append(dialog)
  report.tabIndex = -1

  const layout = chooser.querySelector('select')
  const mapChoice = chooser.querySelector('.issue111-map-choice')
  const mapButtons = [...mapChoice.querySelectorAll('button')]
  const analysisLegend = controls.querySelector('.boden-seewetter-front-legend')
  const zoom = trend.querySelector('.issue111-zoom')
  let selectedMap = 'analysis'

  function render () {
    const stacked = layout.value === 'b'
    const showAnalysis = stacked || selectedMap === 'analysis'
    analysis.hidden = !showAnalysis
    analysisLegend.hidden = !showAnalysis
    trend.hidden = !stacked && selectedMap !== 'trend'
    mapChoice.hidden = stacked
    mapButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.map === selectedMap))
    })
  }

  layout.value = new URLSearchParams(location.search).get(layoutParam)
  layout.addEventListener('change', () => {
    const url = new URL(location.href)
    url.searchParams.set(layoutParam, layout.value)
    history.replaceState(history.state, '', url)
    render()
  })
  mapButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedMap = button.dataset.map
      if (selectedMap === 'trend') analysisLegend.open = false
      render()
    })
  })
  zoom.addEventListener('click', () => {
    dialog.querySelector('img').src = imageUrl
    dialog.showModal()
  })
  dialog.addEventListener('keydown', event => event.stopPropagation())
  dialog.addEventListener('close', () => zoom.focus({ preventScroll: true }))
  trend.querySelector('.issue111-report-link').addEventListener('click', event => {
    event.preventDefault()
    report.focus({ preventScroll: true })
    report.scrollIntoView({ block: 'start' })
  })
  render()
}
