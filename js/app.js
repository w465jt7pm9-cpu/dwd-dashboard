document.addEventListener('DOMContentLoaded', () => {
  const seaMapPlaybackStates = new WeakMap()

  function initializeSeaMapPlayback () {
    const icon = path =>
      `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`
    const icons = {
      play: icon('M8 4v16l12-8z'),
      pause: icon('M6 4h4v16H6z M14 4h4v16h-4z'),
      previous: icon('M15.5 4 7 12l8.5 8 1.5-1.6L10.3 12 17 5.6z'),
      next: icon('M8.5 4 17 12l-8.5 8L7 18.4 13.7 12 7 5.6z'),
      overview: icon('M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z')
    }
    const ballSectors = [
      'M12 12V2a10 10 0 0 1 10 10Z',
      'M12 12V2a10 10 0 0 1 0 20Z',
      'M12 12V2a10 10 0 1 1-10 10Z',
      'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z'
    ]

    document.querySelectorAll(
      '.sea-region-page, .nordatlantik-page, .boden-seewetter-page'
    ).forEach(pageElement => {
      const grid = pageElement.querySelector(
        '.sea-region-grid, .nordatlantik-grid, .boden-seewetter-grid'
      )
      const cards = Array.from(grid?.querySelectorAll('.card') || [])
      if (!grid || cards.length < 2) {
        return
      }

      const controls = document.createElement('div')
      controls.className = 'sea-region-playback'
      controls.setAttribute('role', 'group')
      controls.setAttribute(
        'aria-label',
        pageElement.classList.contains('boden-seewetter-page')
          ? 'Bodenluftdruckkarten-Steuerung'
          : 'Seegangskarten-Steuerung'
      )
      controls.innerHTML = [
        `<button type="button" class="sea-region-playback__open" title="Daumenkino">${icons.play}<span>Daumenkino</span></button>`,
        `<button type="button" class="sea-region-playback__previous" aria-label="Vorheriger Zeithorizont" title="Vorheriger Zeithorizont">${icons.previous}</button>`,
        `<button type="button" class="sea-region-playback__toggle" aria-label="Animation abspielen" title="Animation abspielen">${icons.play}</button>`,
        `<button type="button" class="sea-region-playback__next" aria-label="Nächster Zeithorizont" title="Nächster Zeithorizont">${icons.next}</button>`,
        '<output class="sea-region-playback__horizon" aria-live="polite" aria-atomic="true"><span class="sea-region-playback__horizon-text" aria-hidden="true"></span><span class="sea-region-playback__horizon-compact" aria-hidden="true"></span><svg class="sea-region-playback__ball" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path/></svg><span class="sea-region-playback__screenreader"></span></output>',
        `<button type="button" class="sea-region-playback__overview" aria-label="Daumenkino schließen" title="Daumenkino schließen">${icons.overview}<span class="sea-region-playback__overview-full">Daumenkino schließen</span><span class="sea-region-playback__overview-short">Schließen</span></button>`
      ].join('')
      const controlsContainer = pageElement.querySelector(
        '.boden-seewetter-map-controls'
      )
      if (controlsContainer) {
        controlsContainer.append(controls)
      } else {
        pageElement.insertBefore(controls, grid)
      }

      const openButton = controls.querySelector('.sea-region-playback__open')
      const previousButton = controls.querySelector(
        '.sea-region-playback__previous'
      )
      const toggleButton = controls.querySelector(
        '.sea-region-playback__toggle'
      )
      const nextButton = controls.querySelector('.sea-region-playback__next')
      const overviewButton = controls.querySelector(
        '.sea-region-playback__overview'
      )
      const horizonOutput = controls.querySelector(
        '.sea-region-playback__horizon'
      )
      const horizonText = controls.querySelector(
        '.sea-region-playback__horizon-text'
      )
      const horizonCompact = controls.querySelector(
        '.sea-region-playback__horizon-compact'
      )
      const horizonAnnouncement = controls.querySelector(
        '.sea-region-playback__screenreader'
      )
      const ballPath = controls.querySelector('.sea-region-playback__ball path')
      const horizonLabels = cards.map(card =>
        card.querySelector(
          '.sea-region-card__label, .nordatlantik-card__label, .boden-seewetter-card__label'
        )?.textContent.trim()
      )
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const compactLevels = ['full', 'short', 'icon', 'tight']
      const playbackState = { active: false, weatherWasOpen: null, stopPlayback }
      seaMapPlaybackStates.set(pageElement, playbackState)
      let activeIndex = 0
      let timerId = null
      let transitionTimerId = null
      let transitionFrameId = null

      function clearCardZoom (card) {
        if (card.classList.contains('is-inline-zoomed')) {
          card.dispatchEvent(
            new window.KeyboardEvent('keydown', {
              key: 'Escape',
              bubbles: false
            })
          )
        }
      }

      function clearTransition () {
        if (transitionFrameId !== null) {
          window.cancelAnimationFrame(transitionFrameId)
          transitionFrameId = null
        }
        if (transitionTimerId !== null) {
          window.clearTimeout(transitionTimerId)
          transitionTimerId = null
        }
        grid.classList.remove('is-sea-map-transitioning')
        cards.forEach(card => {
          card.classList.remove(
            'is-sea-map-transition-in',
            'is-sea-map-transition-out',
            'is-sea-map-fade-in',
            'is-sea-map-fade-out'
          )
        })
      }

      function controlsFitOneRow () {
        const style = window.getComputedStyle(controls)
        const items = Array.from(controls.children).filter(
          item => window.getComputedStyle(item).display !== 'none'
        )
        const requiredWidth =
          items.reduce((width, item) => width + item.getBoundingClientRect().width, 0) +
          (Number.parseFloat(style.columnGap) || 0) * Math.max(items.length - 1, 0) +
          Number.parseFloat(style.paddingLeft) +
          Number.parseFloat(style.paddingRight)
        return requiredWidth <= controls.clientWidth + 0.5
      }

      // Font metrics differ by platform and text settings, so measure instead of using breakpoints.
      function updateCompactLevel () {
        if (!controls.classList.contains('is-active')) {
          return
        }
        const currentText = horizonText.textContent
        const currentCompact = horizonCompact.textContent
        let selectedLevel = compactLevels[compactLevels.length - 1]
        controls.classList.add('is-measuring')
        for (const level of compactLevels) {
          controls.dataset.compact = level
          const fits = horizonLabels.every(label => {
            horizonText.textContent = label ?? ''
            horizonCompact.textContent = label?.replace(' · Lauf ', ' · ') ?? ''
            return controlsFitOneRow()
          })
          if (fits) {
            selectedLevel = level
            break
          }
        }
        horizonText.textContent = currentText
        horizonCompact.textContent = currentCompact
        controls.classList.remove('is-measuring')
        controls.dataset.compact = selectedLevel
      }

      function setActiveIndex (index, animate = false) {
        clearTransition()
        const previousIndex = activeIndex
        activeIndex = (index + cards.length) % cards.length
        const previousCard = cards[previousIndex]
        const activeCard = cards[activeIndex]
        clearCardZoom(previousCard)
        controls.classList.add('is-active')
        pageElement.classList.add('is-sea-playback-active')
        updatePageSwitcherLocation()
        grid.classList.add('is-sea-map-single-view')

        const isAnimatedChange =
          animate && !reducedMotion.matches && previousIndex !== activeIndex
        cards.forEach((card, cardIndex) => {
          card.hidden =
            cardIndex !== activeIndex &&
            !(isAnimatedChange && cardIndex === previousIndex)
        })
        horizonText.textContent = horizonLabels[activeIndex]
        horizonCompact.textContent = horizonLabels[activeIndex]?.replace(' · Lauf ', ' · ')
        const ballProgressIndex =
          pageElement.classList.contains('boden-seewetter-page')
            ? activeIndex - 1
            : activeIndex
        ballPath.setAttribute(
          'd',
          ballProgressIndex < 0
            ? ''
            : ballSectors[Math.min(ballProgressIndex, ballSectors.length - 1)]
        )
        horizonAnnouncement.textContent =
          `Prognosehorizont ${horizonLabels[activeIndex]}, Karte ${activeIndex + 1} von ${cards.length}`

        if (!isAnimatedChange) {
          return
        }

        grid.classList.add('is-sea-map-transitioning')
        previousCard.classList.add('is-sea-map-transition-out')
        activeCard.classList.add('is-sea-map-transition-in')
        void activeCard.offsetWidth
        transitionFrameId = window.requestAnimationFrame(() => {
          transitionFrameId = null
          previousCard.classList.add('is-sea-map-fade-out')
          activeCard.classList.add('is-sea-map-fade-in')
        })
        transitionTimerId = window.setTimeout(() => {
          clearTransition()
          previousCard.hidden = true
        }, 280)
      }

      function stopPlayback () {
        if (timerId !== null) {
          window.clearInterval(timerId)
          timerId = null
        }
        toggleButton.innerHTML = icons.play
        toggleButton.setAttribute('aria-label', 'Animation abspielen')
        toggleButton.title = 'Animation abspielen'
        horizonOutput.setAttribute('aria-live', 'polite')
      }

      function startPlayback () {
        cards.forEach(clearCardZoom)
        setActiveIndex(activeIndex)
        toggleButton.innerHTML = icons.pause
        toggleButton.setAttribute('aria-label', 'Animation pausieren')
        toggleButton.title = 'Animation pausieren'
        horizonOutput.setAttribute('aria-live', 'off')
        timerId = window.setInterval(() => {
          if (document.visibilityState === 'hidden') {
            stopPlayback()
            return
          }
          setActiveIndex(activeIndex + 1, true)
        }, 2000)
      }

      function openPlayback () {
        const situation = pageElement.querySelector(
          '.sea-region-report__situation, .nordatlantik-report__situation'
        )
        playbackState.active = true
        playbackState.weatherWasOpen = situation ? situation.open : null
        if (situation) {
          situation.open = false
        }
        cards.forEach(clearCardZoom)
        setActiveIndex(0)
        updateCompactLevel()
        if (!reducedMotion.matches) {
          startPlayback()
        }
        toggleButton.focus({ preventScroll: true })
      }

      function showOverview () {
        stopPlayback()
        clearTransition()
        cards.forEach(card => {
          clearCardZoom(card)
          card.hidden = false
        })
        controls.classList.remove('is-active')
        pageElement.classList.remove('is-sea-playback-active')
        grid.classList.remove('is-sea-map-single-view')
        const situation = pageElement.querySelector(
          '.sea-region-report__situation, .nordatlantik-report__situation'
        )
        if (situation && playbackState.weatherWasOpen !== null) {
          situation.open = playbackState.weatherWasOpen
        }
        playbackState.active = false
        playbackState.weatherWasOpen = null
        updatePageSwitcherLocation()
      }

      openButton.addEventListener('click', openPlayback)
      previousButton.addEventListener('click', () => {
        stopPlayback()
        setActiveIndex(activeIndex - 1)
      })
      nextButton.addEventListener('click', () => {
        stopPlayback()
        setActiveIndex(activeIndex + 1)
      })
      toggleButton.addEventListener('click', () => {
        if (timerId === null) {
          startPlayback()
        } else {
          stopPlayback()
        }
      })
      overviewButton.addEventListener('click', () => {
        showOverview()
        openButton.focus({ preventScroll: true })
      })

      controls.addEventListener('click', event => event.stopPropagation())
      controls.addEventListener(
        'touchstart',
        event => event.stopPropagation(),
        { passive: true }
      )
      controls.addEventListener('keydown', event => {
        if (['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(event.key)) {
          event.stopPropagation()
        }
      })
      ;['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(type => {
        grid.addEventListener(
          type,
          () => {
            if (timerId !== null &&
                !((type === 'pointerdown' || type === 'touchstart') && getOpenSeaAreaFilterToggle())) {
              stopPlayback()
            }
          },
          { capture: true, passive: true }
        )
      })
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          stopPlayback()
        }
      })
      window.addEventListener('resize', updateCompactLevel)
      document.fonts?.addEventListener?.('loadingdone', updateCompactLevel)

    })
  }

  initializeSeaMapPlayback()

  const IMAGE_BASE_URLS = {
    WX_URL: 'https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten',
    WX_ROOT: 'https://www.dwd.de/DWD/wetter',
    WX_SEE: 'https://www.dwd.de/DWD/wetter/wv_spez/seewetter'
  }

  const REFRESH_INTERVAL_MS = 5 * 60 * 1000
  const NORDATLANTIK_CURRENT_SLOT_UPDATE_INTERVAL_MS = 60 * 1000
  const NORDATLANTIK_MAP_FORECAST_HOURS = [0, 36, 60, 84]
  const HOUR_IN_MS = 60 * 60 * 1000
  const LONG_PRESS_DURATION_MS = 600
  const EDGE_TAP_ZONE_PX = 26
  const BODEN_SEEWETTER_PAGE_INDEX = 0
  const NORDATLANTIK_PAGE_INDEX = 3
  const TEXT_PAGE_INDEX = 7
  const LAND_PAGE_INDEX = 8
  const NORDSEE_REPORT_PAGE_INDEX = 1
  const OSTSEE_REPORT_PAGE_INDEX = 2
  const WESTMED_REPORT_PAGE_INDEX = 4
  const EASTMED_REPORT_PAGE_INDEX = 5
  const SEEGANG_REFRESH_WINDOW_UTC_HOURS = [7, 19]
  const SEEGANG_REFRESH_WINDOW_SPAN_MINUTES = 90
  const NORDATLANTIK_REPORT_REFRESH_TTL_MS = 5 * 60 * 1000
  const BODEN_SEEWETTER_REFRESH_TTL_MS = 5 * 60 * 1000
  const BODEN_SEEWETTER_STALE_AFTER_MS = 18 * 60 * 60 * 1000
  const BODEN_MIDTERM_STALE_AFTER_MS = 30 * 60 * 60 * 1000
  const BODEN_ANALYSIS_CYCLE_UTC_HOURS = [0, 12]
  const BODEN_FORECAST_RELEASE_UTC_HOURS = {
    RUN_00: 7,
    RUN_12: 19
  }
  const ENABLE_BODEN_UTC_SCENARIO_TEST =
    new URLSearchParams(window.location.search).get('test') === 'us015-utc'

  const LIGHTBOX_MIN_SCALE = 1
  const LIGHTBOX_MAX_SCALE = 4
  const LIGHTBOX_WHEEL_STEP = 0.18
  const LIGHTBOX_DOUBLE_TAP_SCALE = 2
  const LIGHTBOX_NAV_HIDE_DELAY_MS = 1800
  const LIGHTBOX_DOUBLE_TAP_DELAY_MS = 300
  const LIGHTBOX_PAGE_SWIPE_MIN_DISTANCE_PX = 40
  const LIGHTBOX_PAGE_SWIPE_MAX_DURATION_MS = 800
  const LIGHTBOX_CLOSE_SWIPE_MIN_DISTANCE_PX = 80
  const LIGHTBOX_CLOSE_SWIPE_MAX_DURATION_MS = 700
  const LIGHTBOX_IMAGE_SHIFT_PX = 18
  const LIGHTBOX_IMAGE_SHIFT_DURATION_MS = 220
  const LIGHTBOX_ELASTIC_MAX_PX = 36
  const LIGHTBOX_ELASTIC_RESISTANCE = 0.35
  const LIGHTBOX_SNAPBACK_DURATION_MS = 180
  const LIGHTBOX_PAN_MIN_SCALE = 1.01
  const LIGHTBOX_PAN_GESTURE_THRESHOLD_PX = 6
  const REGIONAL_INLINE_ZOOM_MIN_SCALE = 1
  const REGIONAL_INLINE_ZOOM_MAX_SCALE = 3
  const REGIONAL_INLINE_ZOOM_WHEEL_STEP = 0.18
  const REGIONAL_INLINE_ZOOM_TAP_SCALE = 2
  const REGIONAL_INLINE_PAN_STEP_PX = 16
  const REGIONAL_INLINE_TAP_MOVEMENT_THRESHOLD_PX = 6

  const PAGE_SWIPE_MIN_DISTANCE_PX = 50
  const PAGE_SWIPE_MAX_DURATION_MS = 800

  const LAST_SUCCESSFUL_REFRESH_KEY = 'dwdLastSuccessfulRefresh'
  const SEEGANG_LAST_WINDOW_REFRESH_KEY = 'dwdSeegangLastWindowRefresh'
  const BODEN_LAST_ANALYSIS_REFRESH_KEY = 'dwdBodenLastAnalysisRefresh'
  const BODEN_LAST_FORECAST_RUN_REFRESH_KEY = 'dwdBodenLastForecastRunRefresh'
  const WETTERLAGE_TEXT_CACHE_KEY = 'dwdWetterlageText'
  const WETTERLAGE_RUN_CACHE_KEY = 'dwdWetterlageModelRun'
  const WETTERLAGE_SOURCE_CACHE_KEY = 'dwdWetterlageSource'
  const WETTERLAGE_UPDATED_AT_CACHE_KEY = 'dwdWetterlageUpdatedAt'
  const OSTSEE_TS_CACHE_KEY = 'dwdOstseeTimeseriesCache'
  const OSTSEE_TS_UPDATED_AT_CACHE_KEY = 'dwdOstseeTimeseriesUpdatedAt'
  const NORDSEE_TS_CACHE_KEY = 'dwdNordseeTimeseriesCache'
  const NORDSEE_TS_UPDATED_AT_CACHE_KEY = 'dwdNordseeTimeseriesUpdatedAt'
  const NORDATLANTIK_REPORT_CACHE_KEY = 'dwdNordatlantikStreckenwetterCache'
  const BODEN_SEEWETTER_REPORT_CACHE_KEY = 'dwdBodenSeewetterReport'
  const BODEN_MIDTERM_REPORT_CACHE_KEY = 'dwdBodenMidtermSeewetterReport'
  const REGIONAL_SEA_REPORT_CACHE_KEY_PREFIX = 'dwdRegionalSeaReport:'
  const SEA_AREA_FILTER_STORAGE_KEY_PREFIX = 'dwdSeaAreaFilter:'
  const NORDATLANTIK_AREA_GROUPS = [
    {
      label: 'Ärmelkanal',
      names: ['Str. v. Dover', 'Engl. Kanal-Ost', 'Engl. Kanal-West']
    },
    {
      label: 'Irland, Irische See & Keltische See',
      names: ['Irland-NW', 'Isle of Man-S', 'Irland-SW', 'Irland-S', 'Great Sole Bank']
    },
    {
      label: 'Biskaya & Galicien',
      names: ['FitzRoy', 'Biskaya', 'Finisterre']
    },
    {
      label: 'Portugal & Madeira',
      names: ['Portugal-W', 'Kap Sao Vicente', 'zwischen Portugal und Madeira', 'Madeira-N']
    },
    {
      label: 'Gibraltar & Marokko',
      names: ['Westl. Gibraltar', 'Gibraltar', 'Casablanca-NW', 'Agadir-SW']
    },
    {
      label: 'Kanarische Inseln',
      names: ['Kanaren-NE', 'Teneriffa-NE', 'La Palma-N', 'Fuerteventura-S']
    }
  ]
  const REGIONAL_SEA_REPORT_REFRESH_TTL_MS = 5 * 60 * 1000
  const REGIONAL_SEA_MAP_PREFETCH_WINDOW_KEY =
    'dwdRegionalSeaMapPrefetchWindow'
  const REGIONAL_WETTERLAGE_CACHE_KEYS = {
    nordsee: {
      text: 'dwdNordseeWetterlageText',
      run: 'dwdNordseeWetterlageModelRun',
      source: 'dwdNordseeWetterlageSource',
      updatedAt: 'dwdNordseeWetterlageUpdatedAt'
    },
    ostsee: {
      text: 'dwdOstseeWetterlageText',
      run: 'dwdOstseeWetterlageModelRun',
      source: 'dwdOstseeWetterlageSource',
      updatedAt: 'dwdOstseeWetterlageUpdatedAt'
    }
  }
  const DWD_SEEWETTERBERICHT_URL =
    'https://www.dwd.de/DE/leistungen/seewetternordostsee/seewetternordostsee.html'
  const DWD_MITTELFRIST_SEEWETTERBERICHT_URL =
    'https://www.dwd.de/DE/leistungen/mittelfristseewetterbericht/mittelfristseewetterbericht.html?nn=16102'
  const DWD_MARITIME_FORECAST_URL =
    'https://opendata.dwd.de/weather/maritime/forecast/german/FQEN50_EDZW_LATEST'
  const DWD_OSTSEE_3DAY_URL =
    'https://www.dwd.de/DE/leistungen/seevorhersageostsee/seevorhersagenostsee.html?nn=16102'
  const DWD_NORDSEE_3DAY_URL =
    'https://www.dwd.de/DE/leistungen/seevorhersagenordsee/seevorhersagennordsee.html?nn=16102'
  const DWD_NORDATLANTIK_REPORT_URL =
    'https://www.dwd.de/DE/leistungen/streckenseewetterbericht/streckenseewetterbericht.html?nn=392762'
  const DWD_WESTMED_FORECAST_URL =
    'https://www.dwd.de/DE/leistungen/seevorhersagemmwest/seewettermittelmeerwest.html'
  const DWD_EASTMED_FORECAST_URL =
    'https://www.dwd.de/DE/leistungen/seevorhersagemmost/seewettermittelmeerost.html'
  const OSTSEE_TS_CACHE_TTL_MS = 3 * 60 * 60 * 1000
  const WETTERLAGE_STALE_AFTER_MS = 24 * 60 * 60 * 1000
  const LAST_KNOWN_IMAGE_URL_KEY_PREFIX = 'dwdImageLastKnownUrl:'
  const THEME_STORAGE_KEY = 'dwdTheme'
  const LAST_CAROUSEL_PAGE_STORAGE_KEY = 'dwdLastCarouselPage'
  const SERVICE_WORKER_IMAGE_FALLBACK_MESSAGE = 'dwd-image-cache-fallback'
  const LEGACY_SERVICE_WORKER_SCOPE_PATH = './js/'

  const PAGE_NAMES = [
    'Wetterlage & Seewetter',
    'Seegang Nordsee mit Zeitreihe',
    'Seegang Ostsee mit Zeitreihe',
    'Seegang Nordatlantik',
    'Seegang Mittelmeer West mit Zeitreihe',
    'Seegang Mittelmeer Ost mit Zeitreihe',
    'Höhenwetter',
    'DWD-Quellen',
    'Land'
  ]
  const PAGE_SHORT_NAMES = [
    'Wetterlage',
    'Nordsee',
    'Ostsee',
    'Nordatlantik',
    'Mittelmeer West',
    'Mittelmeer Ost',
    'Höhenwetter',
    'DWD-Quellen',
    'Land'
  ]
  const PAGE_OVERVIEW_CACHE_NAME = 'dwd-dashboard-map-images'
  const pageSwitcherHome = document.getElementById('pageSwitcherHome')
  const pageSwitcherToggle = document.getElementById('pageSwitcherToggle')
  const pageSwitcherPosition = document.getElementById('pageSwitcherPosition')
  const pageOverviewElement = document.getElementById('pageOverview')
  const feedbackDialogElement = document.getElementById('feedbackDialog')
  const feedbackDialogCloseButton = document.getElementById('feedbackDialogClose')
  let pageOverviewPositionFrameId = null
  let pageOverviewPreviewGeneration = 0
  let feedbackDialogOpener = null
  let pageOverviewIsOpen = false
  const pageOverviewPreviewElements = new Map()
  const PAGE_OVERVIEW_FALLBACK_SVGS = [
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M5 45h150M80 5v80" stroke="#90a5bb" stroke-width="1"/><path d="M15 68c14-10 10-29 28-37s25 9 40 1 31-20 62-12" fill="none" stroke="#f4f6f8" stroke-width="2"/><path d="M20 53c15-12 28-10 43-16s29 6 50-8 26-9 33-10" fill="none" stroke="#f4f6f8" stroke-width="2"/><text x="15" y="24" fill="#fff" font-size="12">H</text><text x="126" y="72" fill="#fff" font-size="12">T</text></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M0 10c26 14 31 25 48 22s20-11 38-5 25 20 42 17 20-16 32-16v62H0Z" fill="#7faac0"/><path d="M0 10c26 14 31 25 48 22s20-11 38-5 25 20 42 17 20-16 32-16" fill="none" stroke="#e6d9aa" stroke-width="3"/><path d="M15 68c27-18 50 14 76-5s34-15 58-3" fill="none" stroke="#d7efff" stroke-width="2"/></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M0 8c25 15 34 8 50 22s19 18 37 15 24-19 41-13 22 17 32 12v46H0Z" fill="#7faac0"/><path d="M0 8c25 15 34 8 50 22s19 18 37 15 24-19 41-13 22 17 32 12" fill="none" stroke="#e6d9aa" stroke-width="3"/><path d="M8 67c24-13 42 11 67-4s43-13 73-3" fill="none" stroke="#d7efff" stroke-width="2"/></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M0 64c18-7 31-19 48-15 19 5 26-20 43-21 19-1 27 15 42 11 10-3 17-11 27-9v60H0Z" fill="#7faac0"/><path d="M0 64c18-7 31-19 48-15 19 5 26-20 43-21 19-1 27 15 42 11 10-3 17-11 27-9" fill="none" stroke="#e6d9aa" stroke-width="3"/><path d="M9 73h142" stroke="#d7efff" stroke-width="2"/></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M0 15c18 7 27 0 43 10s26 9 40-2 22-7 35 3 24 11 42 4v29c-18-6-29-2-43 7s-26 3-40-4-24-3-38 5-24 5-39-1Z" fill="#7faac0"/><path d="M0 15c18 7 27 0 43 10s26 9 40-2 22-7 35 3 24 11 42 4v29c-18-6-29-2-43 7s-26 3-40-4-24-3-38 5-24 5-39-1" fill="none" stroke="#e6d9aa" stroke-width="3"/><path d="M8 67c16 4 24-2 36-8s25-2 36 3 22 9 37 2 26-14 43-8" fill="none" stroke="#d7efff" stroke-width="2"/><path d="m31 35 4-3 4 2-3 4-4-1zm22 5 5-2 4 3-4 3-4-1zm25-7 5-2 4 3-4 3-4-1zm28 10 5-2 4 3-4 3-4-1zm23 8c6-3 12-2 15 1l-5 4-10-1z" fill="#e6d9aa"/><path d="M20 51c19-9 31 8 49-2s31-8 43-2 15 2 28-2" fill="none" stroke="#ffd45a" stroke-width="2" stroke-dasharray="4 4"/></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M0 8c26 4 25 22 43 23s20-14 37-8 18 22 38 18 24-19 42-16v65H0Z" fill="#7faac0"/><path d="M0 8c26 4 25 22 43 23s20-14 37-8 18 22 38 18 24-19 42-16" fill="none" stroke="#e6d9aa" stroke-width="3"/><path d="M80 0v90" stroke="#ffd45a" stroke-width="3"/></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M80 13 87 30l18 1-14 12 5 18-16-10-16 10 5-18-14-12 18-1z" fill="#ffd45a"/><path d="M28 73h104M43 63l12-18 12 18 13-27 14 27 11-16 12 16" fill="none" stroke="#d7efff" stroke-width="3" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><rect x="14" y="16" width="132" height="58" rx="8" fill="#263e59" stroke="#9bb7d1" stroke-width="2"/><text x="80" y="53" fill="#fff" font-size="20" font-weight="700" text-anchor="middle">Seewetter</text></svg>',
    '<svg viewBox="0 0 160 90" aria-hidden="true"><path d="M12 71h136M26 70V43l20-15 20 15v27M45 70V53h12v17M82 70V25h35v45M82 40h35M126 70V47l11-8 11 8v23" fill="none" stroke="#d7efff" stroke-width="4" stroke-linejoin="round"/></svg>'
  ]
  const BODEN_SEEWETTER_REPORT_CONFIGS = {
    current: {
      elementId: 'bodenSeewetterCurrent',
      cacheKey: BODEN_SEEWETTER_REPORT_CACHE_KEY,
      sourceUrl: DWD_SEEWETTERBERICHT_URL,
      label: 'Nord-/Ostsee-Seewetterbericht',
      refreshTtlMs: BODEN_SEEWETTER_REFRESH_TTL_MS,
      staleAfterMs: BODEN_SEEWETTER_STALE_AFTER_MS,
      parse: parseBodenSeewetterberichtFromHtml
    },
    midterm: {
      elementId: 'bodenSeewetterMidterm',
      cacheKey: BODEN_MIDTERM_REPORT_CACHE_KEY,
      sourceUrl: DWD_MITTELFRIST_SEEWETTERBERICHT_URL,
      label: 'Mittelfrist-Seewetterbericht',
      refreshTtlMs: BODEN_SEEWETTER_REFRESH_TTL_MS,
      staleAfterMs: BODEN_MIDTERM_STALE_AFTER_MS,
      parse: parseBodenMittelfristberichtFromHtml
    }
  }
  const REGIONAL_SEA_REPORT_CONFIGS = [
    {
      key: 'nordsee',
      pageIndex: NORDSEE_REPORT_PAGE_INDEX,
      areaGroups: [
        { label: 'Deutsche Bucht & Küste', names: ['Dt.Bucht-Nord', 'Dt.Bucht-West', 'Ostfr.Kueste', 'Elbe_1', 'Nordfr.Kueste'] },
        { label: 'IJsselmeer', names: ['IJsselmeer'] },
        { label: 'Südwestliche Nordsee', names: ['Humber', 'Themse'] },
        { label: 'Ärmelkanal', names: ['Engl-Kan.E', 'Engl-Kan.W'] },
        { label: 'Mittlere Nordsee', names: ['Dogger', 'Fischer', 'Forties'] },
        { label: 'Nördliche Nordsee', names: ['Utsira-Sued', 'Utsira-Nord', 'Viking'] },
        { label: 'Skagerrak', names: ['Skagerrak'] }
      ],
      label: 'Nordsee',
      reportTitle: 'Seewettervorhersagen Nordsee',
      sourceUrl: DWD_NORDSEE_3DAY_URL,
      mapForecastHours: [0, 24, 48, 72],
      loadingLabel: 'Nordsee-Zeitreihe wird geladen ...',
      offlineLabel: 'Offline: Keine gespeicherte Nordsee-Zeitreihe verfügbar.',
      unavailableLabel: 'Nordsee-Zeitreihe derzeit nicht verfügbar.'
    },
    {
      key: 'ostsee',
      pageIndex: OSTSEE_REPORT_PAGE_INDEX,
      areaGroups: [
        { label: 'Skagerrak & Kattegat', names: ['Skagerrak', 'Kattegat'] },
        { label: 'Belte, Sund & westliche Ostsee', names: ['Belte/Sund', 'Kieler_Bucht', 'Meckl.Bucht', 'Westl.Ostsee-Nordost'] },
        { label: 'Rügen & Boddengewässer', names: ['Westl.Ruegen', 'Boddengew.Ost'] },
        { label: 'Südliche & südöstliche Ostsee', names: ['Suedl.Ostsee-Sued', 'Suedl.Ostsee-West', 'Suedl.Ostsee-Nordost', 'Suedoestl.Ostsee'] },
        { label: 'Zentrale & nördliche Ostsee', names: ['Zentrale_Ostsee', 'Noerdl.Ostsee'] },
        { label: 'Rigaischer Meerbusen', names: ['Rigaisch.Meerb.'] }
      ],
      label: 'Ostsee',
      reportTitle: 'Seewettervorhersagen Ostsee',
      sourceUrl: DWD_OSTSEE_3DAY_URL,
      mapForecastHours: [0, 24, 48, 72],
      loadingLabel: 'Ostsee-Zeitreihe wird geladen ...',
      offlineLabel: 'Offline: Keine gespeicherte Ostsee-Zeitreihe verfügbar.',
      unavailableLabel: 'Ostsee-Zeitreihe derzeit nicht verfügbar.'
    },
    {
      key: 'mittelmeer-west',
      pageIndex: WESTMED_REPORT_PAGE_INDEX,
      areaGroups: [
        { label: 'Alborán & Kap Palos', names: ['Alboran', 'Palos'] },
        { label: 'Balearen', names: ['Ibiza-W', 'Mallorca-SE', 'Mallorca-N'] },
        { label: 'Golfe du Lion & Ligurisches Meer', names: ['Golfe du Lion', 'Ligurisches Meer'] },
        { label: 'Westlich von Korsika und Sardinien', names: ['Westlich Korsika/Sardinien'] },
        { label: 'Tyrrhenisches Meer', names: ['Tyrrhenisches Meer-Nord', 'Liparische Inseln-N'] }
      ],
      label: 'Westliches Mittelmeer',
      reportTitle: 'Seewettervorhersagen Mittelmeer Westteil',
      sourceUrl: DWD_WESTMED_FORECAST_URL,
      mapForecastHours: [0, 24, 48, 72],
      loadingLabel: 'Westliche Mittelmeer-Zeitreihe wird geladen ...',
      offlineLabel:
        'Offline: Keine gespeicherte Westliche Mittelmeer-Zeitreihe verfügbar.',
      unavailableLabel:
        'Westliche Mittelmeer-Zeitreihe derzeit nicht verfügbar.'
    },
    {
      key: 'mittelmeer-ost',
      pageIndex: EASTMED_REPORT_PAGE_INDEX,
      areaGroups: [
        { label: 'Adria', names: ['Adria-Nord', 'Adria-Mitte', 'Adria-Sued'] },
        { label: 'Ionisches Meer', names: ['Ionisches MEER-Nord', 'Ionisches Meer-Sued'] },
        { label: 'Ägäisches Meer', names: ['Aegaeis-Nord', 'Aegaeis-Sued'] },
        { label: 'Taurus-Küste', names: ['Taurus-West', 'Taurus-Ost'] }
      ],
      label: 'Östliches Mittelmeer',
      reportTitle: 'Seewettervorhersagen Mittelmeer Ostteil',
      sourceUrl: DWD_EASTMED_FORECAST_URL,
      mapForecastHours: [0, 24, 48, 72],
      loadingLabel: 'Östliche Mittelmeer-Zeitreihe wird geladen ...',
      offlineLabel:
        'Offline: Keine gespeicherte Östliche Mittelmeer-Zeitreihe verfügbar.',
      unavailableLabel:
        'Östliche Mittelmeer-Zeitreihe derzeit nicht verfügbar.'
    }
  ]
  const IMAGE_ELEMENTS = Array.from(
    document.querySelectorAll('img[data-base][data-path]')
  )
  const PAGE_STATE_BY_IMAGE = new Map()
  const serviceWorkerCachedImageUrls = new Set()
  const handledImageLoadUrls = new WeakMap()
  let regionalSeaMapPrefetchRequest = null
  let lastRegionalSeaMapPrefetchWindow = null

  const viewportElement = document.getElementById('viewport')
  const carouselElement = document.getElementById('carousel')
  const offlineBannerElement = document.getElementById('offlineBanner')
  const offlineStampElement = document.getElementById('offlineStamp')
  const installHintElement = document.getElementById('installHint')
  const installHintCloseButton = document.getElementById('installHintClose')
  const lightboxElement = document.getElementById('lightbox')
  const lightboxImageElement = document.getElementById('lightboxImg')
  const lightboxWeatherlageElement = document.getElementById(
    'lightboxWeatherlage'
  )
  const nordatlantikReportElement = document.getElementById(
    'nordatlantikReport'
  )
  const lightboxPeekPreviousElement =
    document.getElementById('lightboxPeekPrev')
  const lightboxPeekNextElement = document.getElementById('lightboxPeekNext')
  const lightboxPreviousButton = document.getElementById('lbPrev')
  const lightboxNextButton = document.getElementById('lbNext')

  let currentPageIndex = 0
  let nordatlantikReportRequest = null
  let nordatlantikReportPayload = null
  let activeSeaWeatherLegend = null
  const bodenSeewetterReportRequests = new Map()
  const bodenSeewetterReportPayloads = new Map()
  const regionalSeaReportRequests = new Map()
  const regionalSeaReportPayloads = new Map()
  const seaAreaFilterStates = new Map()
  const seaReportWeatherListeners = new WeakSet()
  let lightboxImageList = []
  let currentLightboxImageIndex = -1
  let isLightboxOpen = false
  let lightboxOpenerElement = null
  let lightboxHideTimerId = null

  let lightboxScale = 1
  let lightboxOffsetX = 0
  let lightboxOffsetY = 0
  let pinchStartDistance = 0
  let pinchStartScale = 1
  let panStartOffsetX = 0
  let panStartOffsetY = 0
  let didRunPinchGesture = false
  let lastTapTimestamp = 0
  let isDraggingLightboxImage = false
  let dragOriginX = 0
  let dragOriginY = 0
  let lightboxSwipeStartX = null
  let lightboxSwipeStartY = null
  let lightboxSwipeStartTimestamp = 0
  let lightboxImageShiftX = 0
  let lightboxAnimationTimerId = null
  let lightboxSnapbackTimerId = null
  let isLightboxPanning = false
  let didLightboxPanInGesture = false
  let lightboxPanStartX = 0
  let lightboxPanStartY = 0
  const regionalSeaInlineZoomStates = new WeakMap()
  const SEA_INLINE_ZOOM_CARD_SELECTOR =
    '.nordatlantik-grid .card, .sea-region-grid .card, .boden-seewetter-analysis-card, .boden-seewetter-grid .card'

  let pageSwipeStartX = null
  let pageSwipeStartY = null
  let pageSwipeStartTimestamp = 0

  let pullRefreshStartY = null
  let pullRefreshStartTimestamp = 0

  let longPressTimerId = null
  let didTriggerLongPress = false
  let lastImageStatesBeforeOffline = new Map()

  function getPageOverviewItems () {
    return Array.from(
      pageOverviewElement?.querySelectorAll('.page-overview__item') || []
    )
  }

  function updatePageSwitcherName () {
    const pageName = PAGE_NAMES[currentPageIndex]
    const position = `Seite ${currentPageIndex + 1} von ${PAGE_NAMES.length}`
    const action = pageOverviewIsOpen
      ? 'Seitenübersicht schließen'
      : 'Seitenübersicht öffnen'
    pageSwitcherToggle?.setAttribute(
      'aria-label',
      `${action}, ${pageName}, ${position}`
    )
    pageSwitcherToggle?.setAttribute(
      'aria-expanded',
      String(pageOverviewIsOpen)
    )
    if (pageSwitcherPosition) {
      pageSwitcherPosition.textContent = `${currentPageIndex + 1}/${PAGE_NAMES.length}`
    }
  }

  function updatePageOverviewSelection () {
    getPageOverviewItems().forEach((item, index) => {
      const current = index === currentPageIndex
      if (current) {
        item.setAttribute('aria-current', 'page')
      } else {
        item.removeAttribute('aria-current')
      }
      item.setAttribute('aria-disabled', String(current))
      item.setAttribute(
        'aria-label',
        `${PAGE_NAMES[index]}, Seite ${index + 1} von ${PAGE_NAMES.length}${current ? ', aktuell' : ''}`
      )
    })
  }

  function focusPageOverviewItem (item) {
    item.focus({ preventScroll: true })
    const itemBounds = item.getBoundingClientRect()
    const overviewBounds = pageOverviewElement.getBoundingClientRect()
    if (itemBounds.left < overviewBounds.left) {
      pageOverviewElement.scrollLeft -= overviewBounds.left - itemBounds.left
    } else if (itemBounds.right > overviewBounds.right) {
      pageOverviewElement.scrollLeft += itemBounds.right - overviewBounds.right
    }
  }

  function createPageOverview () {
    if (!pageOverviewElement || pageOverviewPreviewElements.size) {
      return
    }

    const support = pageOverviewElement.querySelector('.page-overview__support')
    PAGE_NAMES.forEach((_, index) => {
      const item = document.createElement('button')
      item.className = 'page-overview__item'
      item.type = 'button'

      const preview = document.createElement('span')
      preview.className = 'page-overview__preview'
      preview.innerHTML = PAGE_OVERVIEW_FALLBACK_SVGS[index]
      const fallback = preview.firstElementChild
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 180
      canvas.hidden = true
      preview.append(canvas)

      const label = document.createElement('span')
      label.className = 'page-overview__label'
      label.textContent = PAGE_SHORT_NAMES[index]

      item.append(preview, label)
      item.addEventListener('click', () => {
        if (index === currentPageIndex) {
          return
        }
        closePageOverview({ restoreFocus: false })
        goToPage(index)
        pageSwitcherToggle?.focus({ preventScroll: true })
      })
      pageOverviewElement.insertBefore(item, support)
      pageOverviewPreviewElements.set(index, { canvas, fallback })
    })
    updatePageOverviewSelection()
  }

  function updatePageSwitcherLocation () {
    if (!pageSwitcherToggle || !pageSwitcherHome) {
      return
    }
    const shouldRestoreFocus = document.activeElement === pageSwitcherToggle

    const activePage = document.querySelector(
      `.page[data-page="${currentPageIndex}"]`
    )
    const playbackPage = activePage?.querySelector(
      '.sea-region-page, .nordatlantik-page, .boden-seewetter-page'
    )
    const playbackState = seaMapPlaybackStates.get(playbackPage)
    const useHeader =
      activePage &&
      !(playbackState?.active && window.matchMedia('(orientation: landscape)').matches)

    let heading = null
    if (useHeader) {
      const reportHeader = activePage.querySelector(
        '.boden-seewetter-current .boden-seewetter__report-header, ' +
          '.nordatlantik-report__header, .sea-region-report__header'
      )
      const title = reportHeader?.querySelector('h2')
      if (title) {
        heading = reportHeader.querySelector('.page-switcher-heading')
        if (!heading) {
          heading = document.createElement('div')
          heading.className = 'page-switcher-heading'
          title.before(heading)
          heading.append(title)
        }
      }
      heading ||= activePage.querySelector('.upperair-controls')
    }

    if (heading) {
      if (pageSwitcherToggle.parentElement !== heading) {
        heading.append(pageSwitcherToggle)
      }
      pageSwitcherToggle.classList.add('page-switcher__toggle--heading')
    } else {
      if (pageSwitcherToggle.parentElement !== pageSwitcherHome) {
        pageSwitcherHome.append(pageSwitcherToggle)
      }
      pageSwitcherToggle.classList.remove('page-switcher__toggle--heading')
    }
    pageSwitcherToggle.hidden = isLightboxOpen
    if (shouldRestoreFocus && !isLightboxOpen) {
      window.requestAnimationFrame(() => {
        pageSwitcherToggle.focus({ preventScroll: true })
      })
    }
    schedulePageOverviewPositionAdjustment()
  }

  function drawPageOverviewImage (canvas, source) {
    const width = source.naturalWidth || source.width
    const height = source.naturalHeight || source.height
    if (!width || !height) {
      return false
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return false
    }
    const scale = Math.max(canvas.width / width, canvas.height / height)
    const cropWidth = canvas.width / scale
    const cropHeight = canvas.height / scale
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(
      source,
      (width - cropWidth) / 2,
      (height - cropHeight) / 2,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height
    )
    return true
  }

  async function drawPageOverviewPreview (index, generation) {
    const target = pageOverviewPreviewElements.get(index)
    const page = document.querySelector(`.page[data-page="${index}"]`)
    const image = page?.querySelector('img[data-base][data-path]')
    if (!target || !image || !pageOverviewIsOpen) {
      return
    }

    if (image.complete && image.naturalWidth > 0) {
      if (drawPageOverviewImage(target.canvas, image)) {
        target.fallback.setAttribute('hidden', '')
        target.canvas.hidden = false
      }
      return
    }

    if (!window.caches) {
      return
    }

    try {
      const currentUrl =
        image.currentSrc || image.src || buildImageUrl(image, Date.now())
      if (!currentUrl) {
        return
      }
      const cacheUrl = new URL(currentUrl)
      cacheUrl.searchParams.delete('t')
      const cache = await window.caches.open(PAGE_OVERVIEW_CACHE_NAME)
      const response = await cache.match(cacheUrl.href)
      if (!response || generation !== pageOverviewPreviewGeneration || !pageOverviewIsOpen) {
        return
      }
      const blob = await response.blob()
      let source
      let objectUrl = null
      if (window.createImageBitmap) {
        source = await window.createImageBitmap(blob)
      } else {
        source = new Image()
        objectUrl = URL.createObjectURL(blob)
        source.src = objectUrl
        await source.decode()
      }
      if (generation === pageOverviewPreviewGeneration && pageOverviewIsOpen) {
        if (drawPageOverviewImage(target.canvas, source)) {
          target.fallback.setAttribute('hidden', '')
          target.canvas.hidden = false
        }
      }
      source.close?.()
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    } catch (error) {
      console.warn('Kartenvorschau konnte nicht aus dem Cache gelesen werden:', error)
    }
  }

  function openPageOverview () {
    if (!pageOverviewElement || isLightboxOpen) {
      return
    }
    activeSeaWeatherLegend?.close(false)
    createPageOverview()
    pageOverviewIsOpen = true
    pageOverviewElement.hidden = false
    updatePageSwitcherName()
    updatePageOverviewSelection()
    pageOverviewPreviewGeneration += 1
    const generation = pageOverviewPreviewGeneration
    PAGE_NAMES.forEach((_, index) => {
      void drawPageOverviewPreview(index, generation)
    })
    const currentItem = pageOverviewElement.querySelector(
      '.page-overview__item[aria-current="page"]'
    )
    if (currentItem) {
      focusPageOverviewItem(currentItem)
    }
    schedulePageOverviewPositionAdjustment()
  }

  function closePageOverview ({ restoreFocus = true } = {}) {
    if (!pageOverviewElement || !pageOverviewIsOpen) {
      return
    }
    pageOverviewIsOpen = false
    pageOverviewPreviewGeneration += 1
    pageOverviewElement.hidden = true
    pageOverviewElement.style.removeProperty('bottom')
    updatePageSwitcherName()
    if (restoreFocus && !isLightboxOpen) {
      pageSwitcherToggle?.focus({ preventScroll: true })
    }
  }

  function refreshPageSwitcher () {
    updatePageSwitcherLocation()
    updatePageSwitcherName()
    updatePageOverviewSelection()
  }

  function adjustPageOverviewPosition () {
    if (!pageOverviewIsOpen || pageSwitcherToggle.hidden) {
      return
    }

    pageOverviewElement.style.removeProperty('bottom')
    const overviewBounds = pageOverviewElement.getBoundingClientRect()
    const scrollHint = document.querySelector(
      `.page[data-page="${currentPageIndex}"] .sea-report__scroll-hint:not([hidden])`
    )
    const obstacles = [pageSwitcherToggle, scrollHint]
      .filter(Boolean)
      .map(element => element.getBoundingClientRect())
      .sort((a, b) => b.top - a.top)

    let bottomEdge = overviewBounds.bottom
    for (const bounds of obstacles) {
      if (
        bounds.left < overviewBounds.right &&
        bounds.right > overviewBounds.left &&
        bounds.top < bottomEdge &&
        bounds.bottom > bottomEdge - overviewBounds.height
      ) {
        bottomEdge = bounds.top - 8
      }
    }
    if (bottomEdge < overviewBounds.bottom) {
      const safeTop = Number.parseFloat(
        window.getComputedStyle(pageOverviewElement).getPropertyValue('--safe-top')
      ) || 0
      bottomEdge = Math.min(
        overviewBounds.bottom,
        Math.max(bottomEdge, safeTop + 8 + overviewBounds.height)
      )
      pageOverviewElement.style.bottom = `${window.innerHeight - bottomEdge}px`
    }
  }

  function schedulePageOverviewPositionAdjustment () {
    if (!pageOverviewIsOpen || pageOverviewPositionFrameId !== null) {
      return
    }
    pageOverviewPositionFrameId = window.requestAnimationFrame(() => {
      pageOverviewPositionFrameId = null
      adjustPageOverviewPosition()
    })
  }

  pageSwitcherToggle?.addEventListener('click', () => {
    if (pageOverviewIsOpen) {
      closePageOverview()
    } else {
      openPageOverview()
    }
  })

  document.querySelectorAll('[data-feedback-open]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      feedbackDialogOpener = trigger
      feedbackDialogElement.showModal()
    })
  })
  feedbackDialogCloseButton.addEventListener('click', () => {
    feedbackDialogElement.close()
  })
  feedbackDialogElement.addEventListener('close', () => {
    const opener = feedbackDialogOpener
    feedbackDialogOpener = null
    if (opener?.isConnected) {
      window.requestAnimationFrame(() => opener.focus({ preventScroll: true }))
    }
  })

  document.addEventListener(
    'click',
    event => {
      if (
        pageOverviewIsOpen &&
        !pageOverviewElement?.contains(event.target) &&
        !pageSwitcherToggle?.contains(event.target) &&
        !feedbackDialogElement.contains(event.target)
      ) {
        closePageOverview({ restoreFocus: false })
      }
    },
    true
  )

  window.addEventListener('resize', updatePageSwitcherLocation)
  window.addEventListener('orientationchange', updatePageSwitcherLocation)
  window.addEventListener('scroll', event => {
    if (event.target !== pageOverviewElement) {
      schedulePageOverviewPositionAdjustment()
    }
  }, true)

  function getCurrentTimeLabel () {
    return new Date().toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  function formatTimestamp (timestamp) {
    if (!timestamp) {
      return '-'
    }

    try {
      return new Date(Number(timestamp)).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    } catch {
      return '-'
    }
  }

  function getWetterlageSourceTimestamp (text, fallbackTimestamp = null) {
    const publicationMatch = String(text || '').match(
      /\bam\s+(\d{1,2})\.(\d{1,2})\.(\d{4}),?\s+(\d{1,2}):(\d{2})\s*(MESZ|MEZ|UTC|GMT)?/i
    )
    if (!publicationMatch) {
      return fallbackTimestamp
    }

    const [, day, month, year, hour, minute, timezone = 'UTC'] = publicationMatch
    const timezoneOffsetHours =
      timezone.toUpperCase() === 'MESZ'
        ? 2
        : timezone.toUpperCase() === 'MEZ'
          ? 1
          : 0
    const timestamp = Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour) - timezoneOffsetHours,
      Number(minute)
    )

    return Number.isFinite(timestamp) ? timestamp : fallbackTimestamp
  }

  function formatWetterlageStand (timestamp) {
    const formattedTimestamp = formatTimestamp(timestamp)
    const numericTimestamp = Number(timestamp)

    if (!Number.isFinite(numericTimestamp)) {
      return `Stand: ${formattedTimestamp}`
    }

    const ageMs = Math.max(0, Date.now() - numericTimestamp)
    if (ageMs < WETTERLAGE_STALE_AFTER_MS) {
      return `Stand: ${formattedTimestamp}`
    }

    const ageHours = Math.floor(ageMs / (60 * 60 * 1000))
    const ageLabel =
      ageHours >= 48
        ? `${Math.floor(ageHours / 24)} Tage alt`
        : `${ageHours} Stunden alt`

    return `Stand: ${formattedTimestamp} · VERALTET (${ageLabel})`
  }

  function getLastSuccessfulRefresh () {
    try {
      return localStorage.getItem(LAST_SUCCESSFUL_REFRESH_KEY)
    } catch {
      return null
    }
  }

  function setLastSuccessfulRefresh (timestamp) {
    try {
      localStorage.setItem(LAST_SUCCESSFUL_REFRESH_KEY, String(timestamp))
    } catch {
      // localStorage is optional here.
    }
  }

  function getLastSeegangWindowRefresh () {
    try {
      return localStorage.getItem(SEEGANG_LAST_WINDOW_REFRESH_KEY)
    } catch {
      return null
    }
  }

  function setLastSeegangWindowRefresh (windowId) {
    try {
      localStorage.setItem(SEEGANG_LAST_WINDOW_REFRESH_KEY, windowId)
    } catch {
      // localStorage is optional here.
    }
  }

  function getLastRegionalSeaMapPrefetchWindow () {
    try {
      return (
        localStorage.getItem(REGIONAL_SEA_MAP_PREFETCH_WINDOW_KEY) ||
        lastRegionalSeaMapPrefetchWindow
      )
    } catch {
      return lastRegionalSeaMapPrefetchWindow
    }
  }

  function setLastRegionalSeaMapPrefetchWindow (windowId) {
    lastRegionalSeaMapPrefetchWindow = windowId
    try {
      localStorage.setItem(REGIONAL_SEA_MAP_PREFETCH_WINDOW_KEY, windowId)
    } catch {
      // localStorage is optional here.
    }
  }

  function getLastBodenAnalysisRefresh () {
    try {
      return localStorage.getItem(BODEN_LAST_ANALYSIS_REFRESH_KEY)
    } catch {
      return null
    }
  }

  function setLastBodenAnalysisRefresh (cycleId) {
    try {
      localStorage.setItem(BODEN_LAST_ANALYSIS_REFRESH_KEY, cycleId)
    } catch {
      // localStorage is optional here.
    }
  }

  function getLastBodenForecastRunRefresh () {
    try {
      return localStorage.getItem(BODEN_LAST_FORECAST_RUN_REFRESH_KEY)
    } catch {
      return null
    }
  }

  function setLastBodenForecastRunRefresh (runId) {
    try {
      localStorage.setItem(BODEN_LAST_FORECAST_RUN_REFRESH_KEY, runId)
    } catch {
      // localStorage is optional here.
    }
  }

  function getWetterlageCacheKeys (regionKey) {
    return REGIONAL_WETTERLAGE_CACHE_KEYS[regionKey] || {
      text: WETTERLAGE_TEXT_CACHE_KEY,
      run: WETTERLAGE_RUN_CACHE_KEY,
      source: WETTERLAGE_SOURCE_CACHE_KEY,
      updatedAt: WETTERLAGE_UPDATED_AT_CACHE_KEY
    }
  }

  function getCachedWetterlageText (regionKey) {
    const cacheKeys = getWetterlageCacheKeys(regionKey)
    try {
      return normalizeWetterlageText(localStorage.getItem(cacheKeys.text))
    } catch {
      return null
    }
  }

  function getCachedWetterlageRun (regionKey) {
    const cacheKeys = getWetterlageCacheKeys(regionKey)
    try {
      return localStorage.getItem(cacheKeys.run)
    } catch {
      return null
    }
  }

  function getCachedWetterlageUpdatedAt (regionKey) {
    const cacheKeys = getWetterlageCacheKeys(regionKey)
    try {
      return localStorage.getItem(cacheKeys.updatedAt)
    } catch {
      return null
    }
  }

  function getCachedSeaTimeseriesPayload (regionKey) {
    const cacheKey =
      regionKey === 'nordsee' ? NORDSEE_TS_CACHE_KEY : OSTSEE_TS_CACHE_KEY

    try {
      const serializedPayload = localStorage.getItem(cacheKey)
      if (!serializedPayload) {
        return null
      }

      return JSON.parse(serializedPayload)
    } catch {
      return null
    }
  }

  function getCachedSeaTimeseriesUpdatedAt (regionKey) {
    const updatedAtCacheKey =
      regionKey === 'nordsee'
        ? NORDSEE_TS_UPDATED_AT_CACHE_KEY
        : OSTSEE_TS_UPDATED_AT_CACHE_KEY

    try {
      const updatedAt = Number(localStorage.getItem(updatedAtCacheKey))
      if (!Number.isFinite(updatedAt)) {
        return null
      }

      return updatedAt
    } catch {
      return null
    }
  }

  function setCachedSeaTimeseriesPayload (regionKey, payload) {
    const cacheKey =
      regionKey === 'nordsee' ? NORDSEE_TS_CACHE_KEY : OSTSEE_TS_CACHE_KEY
    const updatedAtCacheKey =
      regionKey === 'nordsee'
        ? NORDSEE_TS_UPDATED_AT_CACHE_KEY
        : OSTSEE_TS_UPDATED_AT_CACHE_KEY

    try {
      localStorage.setItem(cacheKey, JSON.stringify(payload))
      localStorage.setItem(
        updatedAtCacheKey,
        String(payload.updatedAt || Date.now())
      )
    } catch {
      // localStorage is optional here.
    }
  }

  function setCachedWetterlagePayload (payload, regionKey) {
    const cacheKeys = getWetterlageCacheKeys(regionKey)
    try {
      localStorage.setItem(cacheKeys.text, payload.text)
      localStorage.setItem(cacheKeys.run, payload.modelRunId)
      localStorage.setItem(cacheKeys.source, payload.sourceUrl)
      localStorage.setItem(
        cacheKeys.updatedAt,
        String(payload.updatedAt)
      )
    } catch {
      // localStorage is optional here.
    }
  }

  function getLastKnownImageUrlStorageKey (imageElement) {
    const baseKey = imageElement.dataset.base
    const imagePath = imageElement.dataset.path
    if (!baseKey || !imagePath) {
      return null
    }

    return `${LAST_KNOWN_IMAGE_URL_KEY_PREFIX}${baseKey}:${imagePath}`
  }

  function getLastKnownImageUrl (imageElement) {
    const storageKey = getLastKnownImageUrlStorageKey(imageElement)
    if (!storageKey) {
      return null
    }

    try {
      return localStorage.getItem(storageKey)
    } catch {
      return null
    }
  }

  function setLastKnownImageUrl (imageElement, imageUrl) {
    const storageKey = getLastKnownImageUrlStorageKey(imageElement)
    if (!storageKey || !imageUrl) {
      return
    }

    try {
      localStorage.setItem(storageKey, imageUrl)
    } catch {
      // localStorage is optional here.
    }
  }

  // The SW may report a cache fallback before or after the image load event.
  // `complete` turns true before the load event runs, so only images whose
  // load event was already handled are marked here; others are marked on load.
  function markServiceWorkerCachedImage (imageUrl) {
    if (!imageUrl) {
      return
    }

    const loadedImages = IMAGE_ELEMENTS.filter(
      imageElement =>
        imageElement.src === imageUrl &&
        handledImageLoadUrls.get(imageElement) === imageUrl
    )

    if (!loadedImages.length) {
      serviceWorkerCachedImageUrls.add(imageUrl)
      return
    }

    loadedImages.forEach(imageElement => setCardState(imageElement, 'offline'))
  }

  function handleImageLoaded (imageElement) {
    imageElement.classList.add('image-loaded')
    const loadedImageUrl = imageElement.currentSrc || imageElement.src || null
    setLastKnownImageUrl(imageElement, loadedImageUrl)
    handledImageLoadUrls.set(imageElement, imageElement.src || loadedImageUrl)
    updateImageKeyboardAccess(imageElement)
    refreshOpenLightboxGallery()
    const servedFromServiceWorkerCache =
      serviceWorkerCachedImageUrls.delete(loadedImageUrl)
    setCardState(
      imageElement,
      navigator.onLine && !servedFromServiceWorkerCache ? 'ok' : 'offline'
    )
  }

  function cacheLoadedImagesThroughServiceWorker () {
    if (!navigator.onLine) {
      return
    }

    IMAGE_ELEMENTS.filter(
      imageElement =>
        imageElement.src &&
        imageElement.complete &&
        imageElement.naturalWidth > 0
    ).forEach(imageElement => {
      fetch(imageElement.src, { mode: 'cors', credentials: 'omit' }).catch(
        () => {
          // Caching is best effort; the next refresh stores the map anyway.
        }
      )
    })
  }

  function isLightboxImageAvailable (imageElement) {
    const currentImageUrl = imageElement.src
    return Boolean(
      currentImageUrl &&
      imageElement.complete &&
      imageElement.naturalWidth > 0 &&
      handledImageLoadUrls.get(imageElement) === currentImageUrl
    )
  }

  function updateImageKeyboardAccess (imageElement) {
    if (imageElement.closest('.card')?.matches(SEA_INLINE_ZOOM_CARD_SELECTOR)) {
      return
    }

    if (!isLightboxImageAvailable(imageElement)) {
      imageElement.tabIndex = -1
      imageElement.removeAttribute('role')
      imageElement.removeAttribute('aria-label')
      return
    }

    imageElement.tabIndex = 0
    imageElement.setAttribute('role', 'button')
    imageElement.setAttribute(
      'aria-label',
      imageElement.alt
        ? `${imageElement.alt} vergrößern`
        : 'Wetterkarte vergrößern'
    )
  }

  async function unregisterLegacyServiceWorker () {
    if (typeof navigator.serviceWorker.getRegistrations !== 'function') {
      return
    }

    try {
      const legacyScope = new URL(
        LEGACY_SERVICE_WORKER_SCOPE_PATH,
        window.location.href
      ).href
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(
        registrations
          .filter(registration => registration.scope === legacyScope)
          .map(registration => registration.unregister())
      )
    } catch {
      // Cleanup of the former /js/ registration is best effort.
    }
  }

  function getPageImages (pageIndex) {
    return IMAGE_ELEMENTS.filter(imageElement => {
      const pageElement = imageElement.closest('.page')
      return pageElement && Number(pageElement.dataset.page) === pageIndex
    })
  }

  function isSeegangPage (pageIndex) {
    return getPageImages(pageIndex).some(
      imageElement => imageElement.dataset.base === 'WX_SEE'
    )
  }

  function isPullToRefreshEnabledPage (pageIndex) {
    return pageIndex !== TEXT_PAGE_INDEX && getPageImages(pageIndex).length > 0
  }

  function padTimePart (value) {
    return String(value).padStart(2, '0')
  }

  function getActiveSeegangRefreshWindowId (now = new Date()) {
    const utcYear = now.getUTCFullYear()
    const utcMonth = now.getUTCMonth() + 1
    const utcDate = now.getUTCDate()

    for (const hour of SEEGANG_REFRESH_WINDOW_UTC_HOURS) {
      const windowDate = new Date(
        Date.UTC(utcYear, utcMonth - 1, utcDate, hour, 0, 0, 0)
      )
      const minutesDiff = Math.abs(now.getTime() - windowDate.getTime()) / 60000

      if (minutesDiff <= SEEGANG_REFRESH_WINDOW_SPAN_MINUTES) {
        return `${utcYear}-${padTimePart(utcMonth)}-${padTimePart(
          utcDate
        )}-${padTimePart(hour)}`
      }
    }

    return null
  }

  function shouldSkipSeegangRefresh (pageIndex, pageImages) {
    if (!isSeegangPage(pageIndex)) {
      return false
    }

    const hasUnloadedImages = pageImages.some(imageElement => !imageElement.src)
    if (hasUnloadedImages) {
      return false
    }

    const activeWindowId = getActiveSeegangRefreshWindowId()
    if (!activeWindowId) {
      return true
    }

    return getLastSeegangWindowRefresh() === activeWindowId
  }

  function getUtcDateId (dateValue) {
    return `${dateValue.getUTCFullYear()}-${padTimePart(
      dateValue.getUTCMonth() + 1
    )}-${padTimePart(dateValue.getUTCDate())}`
  }

  function getActiveBodenAnalysisCycleId (now = new Date()) {
    const cycleHour =
      now.getUTCHours() >= BODEN_ANALYSIS_CYCLE_UTC_HOURS[1]
        ? BODEN_ANALYSIS_CYCLE_UTC_HOURS[1]
        : BODEN_ANALYSIS_CYCLE_UTC_HOURS[0]

    return `${getUtcDateId(now)}-${padTimePart(cycleHour)}`
  }

  function getActiveBodenForecastRunId (now = new Date()) {
    const currentUtcHour = now.getUTCHours()
    const runDate = new Date(now.getTime())
    let runHour = 12

    if (currentUtcHour >= BODEN_FORECAST_RELEASE_UTC_HOURS.RUN_12) {
      runHour = 12
    } else if (currentUtcHour >= BODEN_FORECAST_RELEASE_UTC_HOURS.RUN_00) {
      runHour = 0
    } else {
      runDate.setUTCDate(runDate.getUTCDate() - 1)
      runHour = 12
    }

    return `${getUtcDateId(runDate)}-${padTimePart(runHour)}`
  }

  function getActiveSeewetterCycleId (now = new Date()) {
    const cycleHour = now.getUTCHours() >= 12 ? 12 : 0
    return `${getUtcDateId(now)}-${padTimePart(cycleHour)}`
  }

  function getBodenRefreshKind (imageElement) {
    const baseKey = imageElement.dataset.base
    const imagePath = imageElement.dataset.path || ''

    if (baseKey !== 'WX_URL') {
      return null
    }

    if (imagePath === 'bwk_bodendruck_na_ana.png') {
      return 'analysis'
    }

    if (imagePath.startsWith('ico_tkboden_na_')) {
      return 'forecast'
    }

    return null
  }

  function shouldSkipBodenRefreshForImage (imageElement, activeCycles) {
    const refreshKind = getBodenRefreshKind(imageElement)

    if (!refreshKind || !imageElement.src) {
      return false
    }

    if (refreshKind === 'analysis') {
      return getLastBodenAnalysisRefresh() === activeCycles.analysisCycleId
    }

    if (refreshKind === 'forecast') {
      return getLastBodenForecastRunRefresh() === activeCycles.forecastRunId
    }

    return false
  }

  function isBodenAnalysisImageElement (imageElement) {
    return (
      imageElement?.dataset?.base === 'WX_URL' &&
      imageElement?.dataset?.path === 'bwk_bodendruck_na_ana.png'
    )
  }

  function getImagePageIndex (imageElement) {
    const pageElement = imageElement?.closest('.page')
    if (!pageElement) {
      return -1
    }

    return Number(pageElement.dataset.page)
  }

  function getSeaTimeseriesConfigForPageIndex (pageIndex) {
    return getRegionalSeaReportConfigForPageIndex(pageIndex)
  }

  function getRegionalSeaReportConfigForPageIndex (pageIndex) {
    return REGIONAL_SEA_REPORT_CONFIGS.find(
      config => config.pageIndex === pageIndex
    ) || null
  }

  function getSeaTimeseriesConfigForImageElement (imageElement) {
    return getSeaTimeseriesConfigForPageIndex(getImagePageIndex(imageElement))
  }

  function isSeaTimeseriesImageElement (imageElement) {
    return Boolean(getSeaTimeseriesConfigForImageElement(imageElement))
  }

  function getCurrentLightboxImageElement () {
    if (
      !lightboxImageList.length ||
      currentLightboxImageIndex < 0 ||
      currentLightboxImageIndex >= lightboxImageList.length
    ) {
      return null
    }

    return lightboxImageList[currentLightboxImageIndex]
  }

  function escapeHtml (value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  function escapeRegExp (value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  function normalizeInlineText (text) {
    return String(text || '')
      .replace(/\u00a0/g, ' ')
      .replace(/[\t\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  function extractSeaTimeseriesAreaHeader (headerText, allowMissingPosition = false) {
    const normalizedHeader = normalizeInlineText(headerText)
    const headerMatch = normalizedHeader.match(
      /^(.*?)\s*(?:\(([^()]*)\)\s*)?\bWT:\s*([^\s]+\s*[CF]?)/i
    )
    if (!headerMatch || (!headerMatch[2] && !allowMissingPosition)) {
      return null
    }

    return {
      areaName: normalizeInlineText(headerMatch[1]),
      position: normalizeInlineText(headerMatch[2]),
      waterTemp: normalizeInlineText(headerMatch[3]).replace(/\s+/g, ' ')
    }
  }

  function parseSeaTimeseriesFromHtml (rawHtml, regionLabel = 'Ostsee', allowMissingPosition = false) {
    if (!rawHtml) {
      throw new Error(`Leere ${regionLabel}-Zeitreihenquelle`)
    }

    const parsedDocument = new DOMParser().parseFromString(rawHtml, 'text/html')
    const allTables = Array.from(parsedDocument.querySelectorAll('table'))
    const allAreas = []
    const slotOrderMap = new Map()

    allTables.forEach(tableElement => {
      const rowElements = Array.from(tableElement.querySelectorAll('tr'))
      if (!rowElements.length) {
        return
      }

      let currentArea = null

      const flushCurrentArea = () => {
        if (currentArea && currentArea.rows.length) {
          allAreas.push(currentArea)
        }
      }

      rowElements.forEach(rowElement => {
        const cellElements = Array.from(rowElement.querySelectorAll('td,th'))
        if (!cellElements.length) {
          return
        }

        if (cellElements.length === 1) {
          const areaHeader = extractSeaTimeseriesAreaHeader(
            cellElements[0].textContent, allowMissingPosition
          )
          if (areaHeader?.areaName) {
            flushCurrentArea()
            currentArea = {
              ...areaHeader,
              rows: []
            }
          }
          return
        }

        if (!currentArea || cellElements.length < 7) {
          return
        }

        const cellTexts = cellElements.map(cellElement =>
          normalizeInlineText(cellElement.textContent)
        )

        const day = cellTexts[0]
        const hour = cellTexts[1]

        if (!/^(Mo|Di|Mi|Do|Fr|Sa|So)$/i.test(day) || !/^\d{2}$/.test(hour)) {
          return
        }

        const slotKey = `${day}${hour}`
        if (!slotOrderMap.has(slotKey)) {
          slotOrderMap.set(slotKey, slotOrderMap.size)
        }

        currentArea.rows.push({
          slotKey,
          day,
          hour,
          windDirection: cellTexts[2] || '',
          windBft: cellTexts[3] || '',
          gustBft: cellTexts[4] || '',
          waveM: cellTexts[5] || '',
          weather: cellTexts[6] || ''
        })
      })

      flushCurrentArea()
    })

    if (!allAreas.length) {
      throw new Error(
        `Keine ${regionLabel}-Zeitreihen im DWD-Quellformat gefunden`
      )
    }

    const slots = Array.from(slotOrderMap.entries())
      .sort((left, right) => left[1] - right[1])
      .map(([slotKey]) => ({
        key: slotKey,
        label: `${slotKey.slice(0, 2)} ${slotKey.slice(2)}`
      }))

    return {
      slots,
      areas: allAreas
    }
  }

  function extractHtmlFragmentText (htmlFragment) {
    const parsedFragment = new DOMParser().parseFromString(
      htmlFragment,
      'text/html'
    )
    return normalizeInlineText(parsedFragment.body?.textContent || '')
  }

  function getBodenReportPreHtml (rawHtml, reportTitle, label) {
    if (!rawHtml) {
      throw new Error(`Leere DWD-Quelle für ${label}`)
    }

    const parsedDocument = new DOMParser().parseFromString(rawHtml, 'text/html')
    const title = normalizeInlineText(reportTitle).toLocaleLowerCase('de-DE')
    const reportElement = Array.from(parsedDocument.querySelectorAll('pre'))
      .find(element =>
        normalizeInlineText(element.textContent)
          .toLocaleLowerCase('de-DE')
          .startsWith(title)
      )

    if (!reportElement) {
      throw new Error(`DWD-Berichtsblock für ${label} nicht gefunden`)
    }

    return reportElement.innerHTML
  }

  function splitBodenReportSections (reportHtml) {
    const sectionPattern = /<(b|strong)\b[^>]*>([\s\S]*?)<\/\1>/gi
    const sections = []
    let currentSection = null
    let cursor = 0
    let match

    while ((match = sectionPattern.exec(reportHtml))) {
      if (currentSection) {
        currentSection.text = normalizeInlineText(
          `${currentSection.text} ${extractHtmlFragmentText(
            reportHtml.slice(cursor, match.index)
          )}`
        )
      }

      currentSection = {
        heading: extractHtmlFragmentText(match[2]),
        text: ''
      }
      sections.push(currentSection)
      cursor = sectionPattern.lastIndex
    }

    if (currentSection) {
      currentSection.text = normalizeInlineText(
        `${currentSection.text} ${extractHtmlFragmentText(
          reportHtml.slice(cursor)
        )}`
      )
    }

    return sections.filter(section => section.heading)
  }

  function parseBodenReportIssue (text, label) {
    const issueMatch = normalizeInlineText(text).match(
      /\bam\s+(\d{2}\.\d{2}\.\d{4}),?\s+(\d{2}[.:]\d{2})\s+(UTC|GZ|MEZ|MESZ)\b/i
    )
    if (!issueMatch) {
      throw new Error(`DWD-Ausgabestand für ${label} nicht gefunden`)
    }

    return `${issueMatch[1]}, ${issueMatch[2].replace('.', ':')} ${issueMatch[3].toUpperCase()}`
  }

  function getBodenForecastAreaGroup (areaName) {
    const normalizedName = normalizeInlineText(areaName).toLocaleLowerCase('de-DE')
    if (
      /(nordsee|deutsche bucht|^fischer$|dogger|viking|utsira|forties|humber|themse)/i
        .test(normalizedName)
    ) {
      return 'Nordsee'
    }
    if (
      /(ostsee|skagerrak|kattegat|belte|sund|åland|rigais|bodden)/i
        .test(normalizedName)
    ) {
      return 'Ostsee'
    }
    return 'Weitere Seegebiete'
  }

  function parseBodenSeewetterberichtFromHtml (rawHtml) {
    const reportSections = splitBodenReportSections(
      getBodenReportPreHtml(
        rawHtml,
        'Seewetterbericht für Nord- und Ostsee',
        'Nord-/Ostsee-Seewetterbericht'
      )
    )
    const titleIndex = reportSections.findIndex(section =>
      /^Seewetterbericht für Nord- und Ostsee$/i.test(section.heading)
    )
    const weatherIndex = reportSections.findIndex(section =>
      /^Aktuelle Wetterlage$/i.test(section.heading)
    )
    const forecastIndex = reportSections.findIndex(section =>
      /^Vorhersage für\b/i.test(section.heading)
    )
    if (titleIndex < 0 || weatherIndex < 0 || forecastIndex < 0) {
      throw new Error('DWD-Berichtskopf, Wetterlage oder Vorhersage fehlt')
    }

    const weekdayPattern =
      /^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag):?$/i
    const areas = []
    let currentArea = null
    reportSections.slice(forecastIndex + 1).forEach(section => {
      if (weekdayPattern.test(section.heading)) {
        if (currentArea) {
          currentArea.forecasts.push({
            day: section.heading.replace(/:$/, ''),
            text: section.text
          })
        }
        return
      }

      if (currentArea) {
        areas.push(currentArea)
      }
      currentArea = {
        areaName: section.heading,
        group: getBodenForecastAreaGroup(section.heading),
        forecasts: []
      }
      if (section.text) {
        currentArea.forecasts.push({ day: '', text: section.text })
      }
    })
    if (currentArea) {
      areas.push(currentArea)
    }

    if (!areas.length) {
      throw new Error('Keine Seegebiete in der DWD-Vorhersage gefunden')
    }

    return {
      issuedAt: parseBodenReportIssue(
        reportSections[titleIndex].text,
        'Nord-/Ostsee-Seewetterbericht'
      ),
      weatherSituation: reportSections[weatherIndex].text,
      forecastTitle: reportSections[forecastIndex].heading,
      areas
    }
  }

  function parseBodenMittelfristberichtFromHtml (rawHtml) {
    const reportSections = splitBodenReportSections(
      getBodenReportPreHtml(
        rawHtml,
        'Mittelfrist-Seewetterbericht für Nord- und Ostsee',
        'Mittelfrist-Seewetterbericht'
      )
    )
    const titleIndex = reportSections.findIndex(section =>
      /^Mittelfrist-Seewetterbericht für Nord- und Ostsee$/i.test(section.heading)
    )
    if (titleIndex < 0) {
      throw new Error('DWD-Kopf des Mittelfrist-Seewetterberichts fehlt')
    }

    const sections = []
    let seaTemperatureSections = 0
    reportSections.slice(titleIndex + 1).some(section => {
      sections.push(section)
      if (/^Meeresoberflächentemperaturen:?\s*$/i.test(section.heading)) {
        seaTemperatureSections += 1
      }
      return seaTemperatureSections === 2
    })
    if (!seaTemperatureSections) {
      throw new Error('DWD-Meeresoberflächentemperaturen nicht gefunden')
    }

    return {
      issuedAt: parseBodenReportIssue(
        reportSections[titleIndex].text,
        'Mittelfrist-Seewetterbericht'
      ),
      sections
    }
  }

  function parseStreckenwetterForecastStartAt (forecastPeriod) {
    const forecastStartMatch = String(forecastPeriod || '').match(
      /^(Mo|Di|Mi|Do|Fr|Sa|So),\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2})$/i
    )
    if (!forecastStartMatch) {
      return null
    }

    const weekdayIndices = {
      So: 0,
      Mo: 1,
      Di: 2,
      Mi: 3,
      Do: 4,
      Fr: 5,
      Sa: 6
    }
    const forecastStartAt = Date.UTC(
      Number(forecastStartMatch[4]),
      Number(forecastStartMatch[3]) - 1,
      Number(forecastStartMatch[2]),
      Number(forecastStartMatch[5])
    )
    const forecastStartDate = new Date(forecastStartAt)
    if (
      forecastStartDate.getUTCDate() !== Number(forecastStartMatch[2]) ||
      forecastStartDate.getUTCMonth() !== Number(forecastStartMatch[3]) - 1 ||
      forecastStartDate.getUTCFullYear() !== Number(forecastStartMatch[4]) ||
      forecastStartDate.getUTCHours() !== Number(forecastStartMatch[5]) ||
      forecastStartDate.getUTCDay() !==
        weekdayIndices[forecastStartMatch[1][0].toUpperCase() +
          forecastStartMatch[1].slice(1).toLowerCase()]
    ) {
      return null
    }

    return forecastStartAt
  }

  function parseStreckenwetterberichtFromHtml (rawHtml) {
    if (!rawHtml) {
      throw new Error('Leere DWD-Streckenwetterquelle')
    }

    const headingMatch = rawHtml.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i)
    if (!headingMatch) {
      throw new Error('DWD-Berichtskopf nicht gefunden')
    }

    const headingText = extractHtmlFragmentText(headingMatch[1])
    const issueMatch = headingText.match(
      /\bam\s+(\d{2}\.\d{2}\.\d{4}),?\s+(\d{2}\.\d{2})\s+UTC\b/i
    )
    if (!issueMatch) {
      throw new Error('DWD-Ausgabestand im Berichtskopf nicht gefunden')
    }

    const reportTitle = headingText
      .slice(0, issueMatch.index)
      .replace(/[,\s]+$/, '')
    const weatherSituationMatch = rawHtml.match(
      /<(?:b|strong)\b[^>]*>\s*Wetterlage:\s*<\/(?:b|strong)>\s*(?:<br\b[^>]*>\s*)?([\s\S]*?)(?=<table\b)/i
    )
    if (!weatherSituationMatch) {
      throw new Error('DWD-Abschnitt „Wetterlage“ nicht gefunden')
    }

    const forecastSummaryMatch = rawHtml.match(
      /<summary\b[^>]*>([\s\S]*?)<\/summary>/i
    )
    if (!forecastSummaryMatch) {
      throw new Error('DWD-Vorhersagezeitraum nicht gefunden')
    }

    const forecastSummary = extractHtmlFragmentText(forecastSummaryMatch[1])
    const forecastPeriodMatch = forecastSummary.match(
      /^Vorhersagen\s+von\s+(.+?)\s+UTC\.?$/i
    )
    if (!forecastPeriodMatch) {
      throw new Error('DWD-Vorhersagezeitraum hat ein unbekanntes Format')
    }

    const forecastStartAt = parseStreckenwetterForecastStartAt(
      forecastPeriodMatch[1]
    )
    if (forecastStartAt === null) {
      throw new Error('DWD-Vorhersagebeginn hat ein unbekanntes oder ungültiges Format')
    }

    const timeseries = parseSeaTimeseriesFromHtml(
      rawHtml,
      'Streckenwetter',
      true
    )
    if (!reportTitle) {
      throw new Error('DWD-Berichtstitel ist leer')
    }

    return {
      reportTitle,
      issuedAt: `${issueMatch[1]}, ${issueMatch[2]} UTC`,
      weatherSituation: extractHtmlFragmentText(weatherSituationMatch[1]),
      forecastPeriod: forecastPeriodMatch[1],
      forecastStartAt,
      ...timeseries
    }
  }

  function getStreckenwetterForecastStartAt (payload) {
    const storedForecastStartAt =
      payload?.forecastStartAt == null
        ? Number.NaN
        : Number(payload.forecastStartAt)
    return Number.isFinite(storedForecastStartAt)
      ? storedForecastStartAt
      : parseStreckenwetterForecastStartAt(payload?.forecastPeriod)
  }

  function getStreckenwetterSlotTimestamps (payload) {
    const forecastStartAt = getStreckenwetterForecastStartAt(payload)
    if (forecastStartAt === null || !Array.isArray(payload?.slots)) {
      return []
    }

    const weekdayIndices = {
      So: 0,
      Mo: 1,
      Di: 2,
      Mi: 3,
      Do: 4,
      Fr: 5,
      Sa: 6
    }
    let previousSlotAt = forecastStartAt - 1

    return payload.slots.map(slot => {
      const slotMatch = String(slot?.key || '').match(
        /^(Mo|Di|Mi|Do|Fr|Sa|So)(\d{2})$/i
      )
      if (!slotMatch) {
        return null
      }

      const hour = Number(slotMatch[2])
      if (hour > 23) {
        return null
      }
      const weekday = slotMatch[1][0].toUpperCase() +
        slotMatch[1].slice(1).toLowerCase()

      const slotDate = new Date(forecastStartAt)
      slotDate.setUTCHours(hour, 0, 0, 0)
      while (
        slotDate.getTime() < forecastStartAt ||
        slotDate.getUTCDay() !== weekdayIndices[weekday] ||
        slotDate.getTime() <= previousSlotAt
      ) {
        slotDate.setUTCDate(slotDate.getUTCDate() + 1)
      }

      previousSlotAt = slotDate.getTime()
      return previousSlotAt
    })
  }

  function getCurrentStreckenwetterSlotIndex (payload, now = Date.now()) {
    let currentSlotIndex = -1
    for (const [index, slotAt] of getStreckenwetterSlotTimestamps(payload).entries()) {
      if (slotAt === null) {
        continue
      }
      if (slotAt > now) {
        break
      }
      currentSlotIndex = index
    }
    return currentSlotIndex
  }

  function getNordatlantikMapSlotMatches (payload) {
    return getSeaReportMapSlotMatches(
      payload,
      NORDATLANTIK_MAP_FORECAST_HOURS
    )
  }

  function getSeaReportMapSlotMatches (payload, forecastHours) {
    const forecastStartAt = getStreckenwetterForecastStartAt(payload)
    if (forecastStartAt === null || !Array.isArray(forecastHours)) {
      return []
    }

    const slotTimestamps = getStreckenwetterSlotTimestamps(payload)
    return forecastHours.flatMap(horizon => {
      const nominalForecastAt = forecastStartAt + horizon * HOUR_IN_MS
      const slotIndex = slotTimestamps.findIndex(
        slotAt => slotAt === nominalForecastAt
      )
      return slotIndex < 0 ? [] : [{ horizon, slotIndex }]
    })
  }

  function parseRegionalSeaForecastFromHtml (rawHtml, config) {
    if (!rawHtml) {
      throw new Error(`Leere DWD-${config.label}-Quelle`)
    }

    const sourceText = extractHtmlFragmentText(rawHtml)
    const issueMatch = sourceText.match(
      /\bam\s+(\d{2}\.\d{2}\.\d{4}),?\s+(\d{2}\.\d{2})\s+UTC\b/i
    )
    if (!issueMatch) {
      throw new Error(`DWD-Ausgabestand für ${config.label} nicht gefunden`)
    }

    const weatherSituationMatch = rawHtml.match(
      /<(?:b|strong)\b[^>]*>\s*Wetterlage(?:\s+und\s+-entwicklung)?\s*:\s*<\/(?:b|strong)>\s*(?:<br\b[^>]*>\s*)?([\s\S]*?)(?=<table\b)/i
    )
    if (!weatherSituationMatch) {
      throw new Error(`DWD-Wetterlage für ${config.label} nicht gefunden`)
    }

    const forecastPeriodMatch = rawHtml.match(
      /<(?:caption|summary)\b[^>]*>([\s\S]*?)<\/(?:caption|summary)>/i
    )
    if (!forecastPeriodMatch) {
      throw new Error(`DWD-Vorhersagezeitraum für ${config.label} nicht gefunden`)
    }

    const forecastSummary = extractHtmlFragmentText(forecastPeriodMatch[1])
    const forecastStartMatch = forecastSummary.match(
      /^Vorhersagen\s+von\s+(.+?)\s+UTC\.?$/i
    )
    if (!forecastStartMatch) {
      throw new Error(
        `DWD-Vorhersagezeitraum für ${config.label} hat ein unbekanntes Format`
      )
    }

    const forecastStartAt = parseStreckenwetterForecastStartAt(
      forecastStartMatch[1]
    )
    if (forecastStartAt === null) {
      throw new Error(
        `DWD-Vorhersagebeginn für ${config.label} ist ungültig`
      )
    }

    const timeseries = parseSeaTimeseriesFromHtml(rawHtml, config.label, true)
    return {
      reportTitle: config.reportTitle,
      issuedAt: `${issueMatch[1]}, ${issueMatch[2]} UTC`,
      weatherSituation: extractHtmlFragmentText(weatherSituationMatch[1]),
      forecastPeriod: forecastStartMatch[1],
      forecastStartAt,
      ...timeseries
    }
  }

  async function fetchSeaTimeseriesPayload (config) {
    const response = await fetch(config.sourceUrl, {
      cache: 'no-cache'
    })
    if (!response.ok) {
      throw new Error(`${config.label}-Zeitreihe nicht erreichbar`)
    }

    const htmlText = await response.text()
    const parsedTimeseries = parseSeaTimeseriesFromHtml(htmlText, config.label, true)
    const issueMatch = extractHtmlFragmentText(htmlText).match(
      /\bam\s+(\d{2}\.\d{2}\.\d{4}),?\s+(\d{2}\.\d{2})\s+UTC\b/i
    )
    if (!issueMatch) {
      console.warn(`DWD-Ausgabestand für ${config.label} nicht gefunden; Klimareferenz nicht verfügbar.`)
    }

    return {
      ...parsedTimeseries,
      issuedAt: issueMatch ? `${issueMatch[1]}, ${issueMatch[2]} UTC` : '',
      sourceUrl: config.sourceUrl,
      updatedAt: Date.now()
    }
  }

  function getWindDirectionSymbol (windDirection) {
    const direction = String(windDirection || '').trim().toUpperCase()
    if (direction === 'VAR') return 'VAR'

    const normalizedDirection = direction
      .replace(/\s+/g, '')
      .replace('O', 'E')

    const directionMap = {
      W: '→',
      NW: '↘',
      N: '↓',
      NE: '↙',
      E: '←',
      SE: '↖',
      S: '↑',
      SW: '↗'
    }

    const directionParts = normalizedDirection
      .split('-')
      .map(part => part.trim())
      .filter(Boolean)

    if (!directionParts.length) {
      return '•'
    }

    return directionParts.map(part => directionMap[part] || '•').join('')
  }

  function renderWindDirectionMarkup (symbol) {
    return `<span class="ostsee-ts-dir">${symbol}</span>`
  }

  function renderWindValueMarkup (windDirection, windBft) {
    const symbol = getWindDirectionSymbol(windDirection)
    const directionMarkup = renderWindDirectionMarkup(symbol)
    const strengthMarkup = renderBftValueMarkup(windBft)
    if (symbol !== 'VAR') {
      return `${directionMarkup}${strengthMarkup}`
    }

    const strength = String(windBft ?? '').trim()
    const label = strength
      ? `Windrichtung wechselnd, ${strength} Beaufort`
      : 'Windrichtung wechselnd'
    return `<span class="ostsee-ts-wind" role="img" aria-label="${escapeHtml(label)}">${directionMarkup} ${strengthMarkup}</span>`
  }

  function getBeaufortLevelClassName (value) {
    const values = String(value || '')
      .match(/\d+/g)
      ?.map(Number)
      .filter(Number.isFinite)

    if (!values?.length) {
      return ''
    }

    const maxValue = Math.max(...values)
    if (maxValue >= 8) {
      return 'weatherlage-bft weatherlage-bft--storm'
    }

    if (maxValue >= 6) {
      return 'weatherlage-bft weatherlage-bft--strong'
    }

    return ''
  }

  function getGustBeaufortLevelClassName (value) {
    const values = String(value || '')
      .match(/\d+/g)
      ?.map(Number)
      .filter(Number.isFinite)

    if (!values?.length) {
      return ''
    }

    const maxValue = Math.max(...values)
    if (maxValue >= 8) {
      return 'weatherlage-bft weatherlage-bft--storm'
    }

    if (maxValue >= 6) {
      return 'weatherlage-bft weatherlage-bft--strong'
    }

    return ''
  }

  function renderBftValueMarkup (value) {
    const normalizedValue = String(value || '').trim()
    if (!normalizedValue) {
      return ''
    }

    const levelClassName = getBeaufortLevelClassName(normalizedValue)
    if (!levelClassName) {
      return `<span class="ostsee-ts-value">${escapeHtml(
        normalizedValue
      )}</span>`
    }

    return `<span class="ostsee-ts-value ${levelClassName}">${escapeHtml(
      normalizedValue
    )}</span>`
  }

  function renderGustBftValueMarkup (value) {
    const normalizedValue = String(value || '').trim()
    if (!normalizedValue) {
      return ''
    }

    const levelClassName = getGustBeaufortLevelClassName(normalizedValue)
    const valueWithPrefix = `B${normalizedValue}`
    if (!levelClassName) {
      return `<span class="ostsee-ts-value">${escapeHtml(
        valueWithPrefix
      )}</span>`
    }

    return `<span class="ostsee-ts-value ${levelClassName}">${escapeHtml(
      valueWithPrefix
    )}</span>`
  }

  function seaWeatherIcon (shape) {
    return `<svg class="ostsee-ts-weather-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 18" fill="currentColor">${shape}</svg>`
  }

  const SEA_WEATHER_SIGNS = new Map([
    ['RAIN', ['Regen', seaWeatherIcon('<circle cx="12" cy="9" r="2.8"/>')]],
    ['SH', ['Regenschauer', seaWeatherIcon('<circle cx="12" cy="4" r="2.5"/><path d="M6 9h12l-6 8z"/>')]],
    ['DZ', ['Nieselregen', seaWeatherIcon('<path d="M12 3a3.3 3.3 0 0 1 3.3 3.3c0 3.6-2.9 7.1-6.4 8.7l-.9-1.5a10 10 0 0 0 3.4-4A3.3 3.3 0 0 1 12 3z"/>')]],
    ['SN', ['Schnee', seaWeatherIcon('<path d="M12 3v12M6.8 6l10.4 6m0-6L6.8 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')]],
    ['RASN', ['Schneeregen', seaWeatherIcon('<circle cx="5" cy="9" r="2.8"/><path d="M17 3v12m-5.2-9 10.4 6m0-6-10.4 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')]],
    ['FOG', ['Nebel', `${seaWeatherIcon('<path d="M4 4h16M4 9h16M4 14h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')}⚠`, 'visibility']],
    ['TS', ['Gewitterwarnung', [
        '<svg class="ostsee-ts-thunder-icon" aria-hidden="true" focusable="false" viewBox="0 0 40 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">',
        '<path d="M4.6 12.6a3.1 3.1 0 0 1-.2-6.2A5.2 5.2 0 0 1 14.5 6a3.3 3.3 0 0 1 .2 6.6h-1.6"/>',
        '<path d="m9.7 11-2 3.3h3.1l-1.4 3.5 4-5h-3l1-1.8"/>',
        '<path d="M27.3 3.6a1.3 1.3 0 0 1 2.3 0l6.1 10.8a1.3 1.3 0 0 1-1.1 1.9H22.3a1.3 1.3 0 0 1-1.1-1.9z"/>',
        '<path d="M28.5 8v3.7m0 2.2h.01"/>',
        '</svg>'
    ].join(''), 'thunderstorm']],
    ['MIST', ['Dunst / Leichter Nebel', '⚌⚠', 'visibility']],
    ['', ['Keine Wetterangabe', seaWeatherIcon('<path d="M4 9h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')]]
  ])

  function renderWeatherValueMarkup (weatherCode) {
    if (weatherCode === null) {
      return '<span class="ostsee-ts-weather-missing">Kein Datensatz</span>'
    }

    const code = String(weatherCode ?? '').trim()
    const normalizedCode = code.toUpperCase()
    const sign = SEA_WEATHER_SIGNS.get(normalizedCode === 'BR' ? 'MIST' : normalizedCode)
    if (!sign) {
      return `<span class="ostsee-ts-weather">${escapeHtml(code)}</span>`
    }
    const [name, icon, warning] = sign
    const warningClass = warning ? ` ostsee-ts-weather--${warning}` : ''
    return `<span class="ostsee-ts-weather${warningClass}" role="img" title="${name}" aria-label="${name}">${icon}</span>`
  }

  const GEOZEIT_WEEKDAY_TO_UTC = {
    SO: 0,
    MO: 1,
    DI: 2,
    MI: 3,
    DO: 4,
    FR: 5,
    SA: 6
  }

  const GEOZEIT_UTC_WEEKDAY_LABELS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
  const GEOZEIT_MOON_CYCLE_DAYS = 29.530588853
  const GEOZEIT_REFERENCE_NEW_MOON_UTC_MS = Date.UTC(2000, 0, 6, 18, 14, 0)
  const GEOZEIT_DAY_MS = 24 * 60 * 60 * 1000
  // Meeus (Astronomical Algorithms, ch. 49) new-moon anchor: JDE at cycle k=0 and the JD/UTC epoch.
  const GEOZEIT_MEEUS_REFERENCE_JDE = 2451550.09766
  const GEOZEIT_JULIAN_DAY_EPOCH_MS = Date.UTC(2000, 0, 1, 12, 0, 0)
  // Thresholds derived analytically for a 4-day spring/neap window (cos/sin of 2 days on the 29.53d cycle).
  const GEOZEIT_SPRING_THRESHOLD = 0.91
  const GEOZEIT_NEAP_THRESHOLD = 0.41
  const GEOZEIT_SPRING_RETARDATION_DAYS = 1

  // Embedded BSH AdG reference data (Sp/M/Np per UTC calendar day) for AK2.
  const GEOZEIT_ADG_REFERENCE_DATA_BY_YEAR = {}

  function getTidePhaseByKey (phaseKey) {
    if (phaseKey === 'spring') {
      return {
        key: 'spring',
        label: 'Springzeit',
        className: 'ostsee-ts-tide--spring'
      }
    }

    if (phaseKey === 'neap') {
      return {
        key: 'neap',
        label: 'Nippzeit',
        className: 'ostsee-ts-tide--neap'
      }
    }

    if (phaseKey === 'mid') {
      return {
        key: 'mid',
        label: 'Mittzeit',
        className: 'ostsee-ts-tide--mid'
      }
    }

    return {
      key: 'unknown',
      label: 'Unbekannt',
      className: 'ostsee-ts-tide--unknown'
    }
  }

  function getCircularDistance (valueA, valueB, period) {
    const absoluteDistance = Math.abs(valueA - valueB)
    return Math.min(absoluteDistance, period - absoluteDistance)
  }

  function degreesToRadians (degrees) {
    return (degrees * Math.PI) / 180
  }

  function normalizeDegrees (degrees) {
    return ((degrees % 360) + 360) % 360
  }

  // Truncated Meeus (Astronomical Algorithms, ch. 49) periodic correction for
  // New/Full Moon timing. A pure fixed synodic period drifts by up to ~0.4 days
  // per cycle against the real (elliptical-orbit) Moon; this correction removes
  // most of that drift and noticeably improves the match against BSH reference data.
  function getMeeusMoonPhaseCorrectionDays (cycleIndex) {
    const centuries = cycleIndex / 1236.85
    const eccentricityFactor =
      1 - 0.002516 * centuries - 0.0000074 * centuries * centuries
    const sunMeanAnomaly = degreesToRadians(
      normalizeDegrees(2.5534 + 29.1053567 * cycleIndex)
    )
    const moonMeanAnomaly = degreesToRadians(
      normalizeDegrees(201.5643 + 385.81693528 * cycleIndex)
    )
    const moonArgumentOfLatitude = degreesToRadians(
      normalizeDegrees(160.7108 + 390.67050284 * cycleIndex)
    )

    return (
      -0.4072 * Math.sin(moonMeanAnomaly) +
      0.17241 * eccentricityFactor * Math.sin(sunMeanAnomaly) +
      0.01608 * Math.sin(2 * moonMeanAnomaly) +
      0.01039 * Math.sin(2 * moonArgumentOfLatitude) +
      0.00739 *
        eccentricityFactor *
        Math.sin(moonMeanAnomaly - sunMeanAnomaly) -
      0.00514 *
        eccentricityFactor *
        Math.sin(moonMeanAnomaly + sunMeanAnomaly) +
      0.00208 *
        eccentricityFactor *
        eccentricityFactor *
        Math.sin(2 * sunMeanAnomaly)
    )
  }

  // UTC timestamp (ms) of the moon phase at cycleIndex (0 = new moon anchor;
  // add 0.25/0.5/0.75 for first quarter/full moon/last quarter).
  function getMeeusMoonPhaseTimeMs (cycleIndex) {
    const centuries = cycleIndex / 1236.85
    const meanJulianEphemerisDay =
      GEOZEIT_MEEUS_REFERENCE_JDE +
      GEOZEIT_MOON_CYCLE_DAYS * cycleIndex +
      0.00015437 * centuries * centuries
    const correctedJulianEphemerisDay =
      meanJulianEphemerisDay + getMeeusMoonPhaseCorrectionDays(cycleIndex)

    return (
      GEOZEIT_JULIAN_DAY_EPOCH_MS +
      (correctedJulianEphemerisDay - 2451545.0) * GEOZEIT_DAY_MS
    )
  }

  function getNearestMoonPhaseLabel (ageDays) {
    const phaseAnchors = [
      { ageDays: 0, label: 'Neumond' },
      { ageDays: GEOZEIT_MOON_CYCLE_DAYS / 4, label: 'Erstes Viertel' },
      { ageDays: GEOZEIT_MOON_CYCLE_DAYS / 2, label: 'Vollmond' },
      {
        ageDays: (GEOZEIT_MOON_CYCLE_DAYS * 3) / 4,
        label: 'Letztes Viertel'
      }
    ]

    let nearestPhase = phaseAnchors[0]
    let nearestDistance = Number.POSITIVE_INFINITY

    phaseAnchors.forEach(anchor => {
      const distance = getCircularDistance(
        ageDays,
        anchor.ageDays,
        GEOZEIT_MOON_CYCLE_DAYS
      )
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestPhase = anchor
      }
    })

    return nearestPhase.label
  }

  function parseSeaTimeseriesSlot (slot) {
    const candidates = [
      String(slot?.label || '').trim(),
      String(slot?.key || '').trim()
    ]

    for (const candidate of candidates) {
      const match = candidate.match(/^([A-Za-zÄÖÜäöü]{2})\s?(\d{2})$/)
      if (!match) {
        continue
      }

      const weekdayToken = match[1].toUpperCase()
      const utcWeekday = GEOZEIT_WEEKDAY_TO_UTC[weekdayToken]
      const hourUtc = Number(match[2])

      if (!Number.isFinite(utcWeekday) || !Number.isFinite(hourUtc)) {
        continue
      }

      return {
        weekdayToken,
        utcWeekday,
        hourUtc
      }
    }

    return null
  }

  function findClosestUtcDateForSlot (slotInfo, referenceDate) {
    const referenceDayStartUtc = Date.UTC(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate(),
      0,
      0,
      0,
      0
    )

    let bestCandidate = null
    let bestDistance = Number.POSITIVE_INFINITY

    for (let offsetDays = -2; offsetDays <= 9; offsetDays += 1) {
      const candidate = new Date(
        referenceDayStartUtc + offsetDays * GEOZEIT_DAY_MS
      )
      if (candidate.getUTCDay() !== slotInfo.utcWeekday) {
        continue
      }

      candidate.setUTCHours(slotInfo.hourUtc, 0, 0, 0)
      const distance = Math.abs(candidate.getTime() - referenceDate.getTime())

      if (distance < bestDistance) {
        bestCandidate = candidate
        bestDistance = distance
      }
    }

    return bestCandidate
  }

  function inferUtcDatesForTimeseriesSlots (slots, referenceDate = new Date()) {
    if (!Array.isArray(slots) || !slots.length) {
      return []
    }

    const slotDates = []
    let previousDate = null

    slots.forEach(slot => {
      const slotInfo = parseSeaTimeseriesSlot(slot)
      if (!slotInfo) {
        slotDates.push(null)
        return
      }

      if (!previousDate) {
        const initialDate = findClosestUtcDateForSlot(slotInfo, referenceDate)
        slotDates.push(initialDate)
        previousDate = initialDate
        return
      }

      let nextDate = null
      const previousDayStartUtc = Date.UTC(
        previousDate.getUTCFullYear(),
        previousDate.getUTCMonth(),
        previousDate.getUTCDate(),
        0,
        0,
        0,
        0
      )

      for (let offsetDays = 0; offsetDays <= 9; offsetDays += 1) {
        const candidate = new Date(
          previousDayStartUtc + offsetDays * GEOZEIT_DAY_MS
        )
        if (candidate.getUTCDay() !== slotInfo.utcWeekday) {
          continue
        }

        candidate.setUTCHours(slotInfo.hourUtc, 0, 0, 0)
        if (candidate.getTime() > previousDate.getTime()) {
          nextDate = candidate
          break
        }
      }

      slotDates.push(nextDate)
      if (nextDate) {
        previousDate = nextDate
      }
    })

    return slotDates
  }

  function normalizeUtcDate (date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      return null
    }

    return new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
    )
  }

  function getUtcDateKey (date) {
    const normalizedDate = normalizeUtcDate(date)
    if (!normalizedDate) {
      return null
    }

    const year = String(normalizedDate.getUTCFullYear())
    const month = String(normalizedDate.getUTCMonth() + 1).padStart(2, '0')
    const day = String(normalizedDate.getUTCDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  function getReferenceTidePhaseForDate (date, referenceDataByYear) {
    if (!referenceDataByYear) {
      return null
    }

    const normalizedDate = normalizeUtcDate(date)
    if (!normalizedDate) {
      return null
    }

    const year = normalizedDate.getUTCFullYear()
    const yearData =
      referenceDataByYear[year] || referenceDataByYear[String(year)]
    if (!yearData) {
      return null
    }

    const dateKey = getUtcDateKey(normalizedDate)
    const referenceCode = yearData[dateKey]
    if (referenceCode === 'Sp') {
      return getTidePhaseByKey('spring')
    }
    if (referenceCode === 'Np') {
      return getTidePhaseByKey('neap')
    }
    if (referenceCode === 'M') {
      return getTidePhaseByKey('mid')
    }

    return null
  }

  function getGeneratorTidePhaseForDate (date, moonPhaseEvents = {}) {
    // firstQuarterDates/lastQuarterDates are accepted for AK3 input compatibility;
    // neap is derived by exclusion from the spring-anchor distance below.
    const { newMoonDates = [], fullMoonDates = [] } = moonPhaseEvents
    const springAnchors = [...newMoonDates, ...fullMoonDates]

    const normalizedDate = normalizeUtcDate(date)
    if (!normalizedDate || !springAnchors.length) {
      return getTidePhaseByKey('mid')
    }

    const distanceDays = springAnchors.reduce((closest, anchor) => {
      const shiftedAnchorMs =
        anchor.getTime() + GEOZEIT_SPRING_RETARDATION_DAYS * GEOZEIT_DAY_MS
      const diffDays =
        (normalizedDate.getTime() - shiftedAnchorMs) / GEOZEIT_DAY_MS
      return Math.abs(diffDays) < Math.abs(closest) ? diffDays : closest
    }, Infinity)

    const angle = (2 * Math.PI * distanceDays) / GEOZEIT_MOON_CYCLE_DAYS
    const springness = Math.abs(Math.cos(angle))

    if (springness >= GEOZEIT_SPRING_THRESHOLD) {
      return getTidePhaseByKey('spring')
    }

    if (springness <= GEOZEIT_NEAP_THRESHOLD) {
      return getTidePhaseByKey('neap')
    }

    return getTidePhaseByKey('mid')
  }

  function getTideAgeDays (date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      return null
    }

    const elapsedDays =
      (date.getTime() - GEOZEIT_REFERENCE_NEW_MOON_UTC_MS) / GEOZEIT_DAY_MS
    const normalizedAge =
      ((elapsedDays % GEOZEIT_MOON_CYCLE_DAYS) + GEOZEIT_MOON_CYCLE_DAYS) %
      GEOZEIT_MOON_CYCLE_DAYS

    return normalizedAge
  }

  function getAstronomicalTidePhaseForDate (date, options = {}) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      return getTidePhaseByKey('unknown')
    }

    const referencePhase = getReferenceTidePhaseForDate(
      date,
      options.referenceDataByYear
    )
    if (referencePhase) {
      return referencePhase
    }

    if (options.moonPhaseEvents) {
      return getGeneratorTidePhaseForDate(date, options.moonPhaseEvents)
    }

    // No explicit anchors supplied: derive them from the same Meeus-based
    // generator so there is a single source of truth for the phase logic
    // (instead of a separate, less accurate age-modulo-cycle approximation).
    const fallbackYear = date.getUTCFullYear()
    const fallbackMoonPhaseEvents = buildMoonPhaseEventsForYears([
      fallbackYear - 1,
      fallbackYear,
      fallbackYear + 1
    ])
    return getGeneratorTidePhaseForDate(date, fallbackMoonPhaseEvents)
  }

  // Computes synthetic new/full/quarter-moon anchors for one calendar year
  // (with a small margin) from the same synodic-cycle constants as the fallback.
  function buildMoonPhaseEventsForYear (year) {
    if (!Number.isFinite(year)) {
      return {
        newMoonDates: [],
        fullMoonDates: [],
        firstQuarterDates: [],
        lastQuarterDates: []
      }
    }

    const yearStartMs = Date.UTC(year, 0, 1)
    const yearEndMs = Date.UTC(year + 1, 0, 1)
    const marginMs = 5 * GEOZEIT_DAY_MS
    const startCycleIndex =
      Math.floor(
        (yearStartMs - GEOZEIT_REFERENCE_NEW_MOON_UTC_MS) /
          (GEOZEIT_MOON_CYCLE_DAYS * GEOZEIT_DAY_MS)
      ) - 1

    const events = {
      newMoonDates: [],
      fullMoonDates: [],
      firstQuarterDates: [],
      lastQuarterDates: []
    }

    let cycleIndex = startCycleIndex
    while (true) {
      const newMoonMs = getMeeusMoonPhaseTimeMs(cycleIndex)
      if (newMoonMs > yearEndMs) {
        break
      }

      const candidates = [
        [events.newMoonDates, newMoonMs],
        [events.firstQuarterDates, getMeeusMoonPhaseTimeMs(cycleIndex + 0.25)],
        [events.fullMoonDates, getMeeusMoonPhaseTimeMs(cycleIndex + 0.5)],
        [events.lastQuarterDates, getMeeusMoonPhaseTimeMs(cycleIndex + 0.75)]
      ]

      candidates.forEach(([targetArray, eventMs]) => {
        if (
          eventMs >= yearStartMs - marginMs &&
          eventMs <= yearEndMs + marginMs
        ) {
          targetArray.push(new Date(eventMs))
        }
      })

      cycleIndex += 1
    }

    return events
  }

  function buildMoonPhaseEventsForYears (years) {
    const merged = {
      newMoonDates: [],
      fullMoonDates: [],
      firstQuarterDates: [],
      lastQuarterDates: []
    }

    Array.from(new Set(years)).forEach(year => {
      const yearEvents = buildMoonPhaseEventsForYear(year)
      merged.newMoonDates.push(...yearEvents.newMoonDates)
      merged.fullMoonDates.push(...yearEvents.fullMoonDates)
      merged.firstQuarterDates.push(...yearEvents.firstQuarterDates)
      merged.lastQuarterDates.push(...yearEvents.lastQuarterDates)
    })

    return merged
  }

  function formatUtcSlotLabel (date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      return 'Zeitstufe unbekannt'
    }

    const weekday = GEOZEIT_UTC_WEEKDAY_LABELS[date.getUTCDay()] || '--'
    const day = String(date.getUTCDate()).padStart(2, '0')
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const year = String(date.getUTCFullYear())
    const hour = String(date.getUTCHours()).padStart(2, '0')

    return `${weekday} ${day}.${month}.${year} ${hour} UTC`
  }

  function buildNordseeTideIndicatorHeaderRowMarkup (slots) {
    if (!Array.isArray(slots) || !slots.length) {
      return ''
    }

    const slotDates = inferUtcDatesForTimeseriesSlots(slots)
    const slotYears = slotDates
      .filter(
        slotDate =>
          slotDate instanceof Date && !Number.isNaN(slotDate.getTime())
      )
      .map(slotDate => slotDate.getUTCFullYear())
    const moonPhaseEvents = buildMoonPhaseEventsForYears(slotYears)
    const tideCellsMarkup = slots
      .map((slot, slotIndex) => {
        const slotDate = slotDates[slotIndex]
        const ageDays = getTideAgeDays(slotDate)
        const phase = getAstronomicalTidePhaseForDate(slotDate, {
          referenceDataByYear: GEOZEIT_ADG_REFERENCE_DATA_BY_YEAR,
          moonPhaseEvents
        })
        const moonPhaseLabel = Number.isFinite(ageDays)
          ? getNearestMoonPhaseLabel(ageDays)
          : 'Unbekannt'
        const visibleAgeLabel =
          phase.key === 'spring'
            ? 'Spring'
            : phase.key === 'neap'
            ? 'Nipp'
            : phase.key === 'mid'
            ? 'Mitt'
            : '·'
        const compactLabel =
          phase.key === 'spring'
            ? 'Sp'
            : phase.key === 'neap'
            ? 'Np'
            : phase.key === 'mid'
            ? 'Mt'
            : '·'
        const tooltipLabel = `${formatUtcSlotLabel(
          slotDate
        )}\nMondphase: ${moonPhaseLabel}\nPhase: ${phase.label}`

        return `<td class="ostsee-ts-tide-cell"><span class="ostsee-ts-tide-segment ${
          phase.className
        }" title="${escapeHtml(tooltipLabel)}" aria-label="${escapeHtml(
          tooltipLabel
        )}" tabindex="0" data-label-full="${escapeHtml(
          visibleAgeLabel
        )}" data-label-compact="${escapeHtml(compactLabel)}">${escapeHtml(
          visibleAgeLabel
        )}</span></td>`
      })
      .join('')

    return `<tr class="ostsee-ts-tide-row"><th scope="row" class="ostsee-ts-tide-label" aria-label="AdG-Zeile"></th>${tideCellsMarkup}</tr>`
  }

  function getSeaReferencePositionWarning (regionKey, position) {
    if (regionKey !== 'mittelmeer-ost') return ''
    const match = /^(\d+(?:\.\d+)?)°?\s*[NS]\s+(\d+(?:\.\d+)?)°?\s*[EW]$/i.exec(position)
    return match && Number(match[1]) <= 90 && Number(match[2]) <= 180
      ? '' : 'Keine gültige DWD-Referenzposition'
  }

  function buildSeaTimeseriesOverlayMarkup (
    payload,
    {
      regionLabel = 'Ostsee',
      regionKey = 'ostsee',
      includeWetterlage = true,
      includeStand = true,
      separateGustRow = false,
      currentSlotIndex = -1,
      mapSlotMatches = []
    } = {}
  ) {
    const slots = Array.isArray(payload?.slots) ? payload.slots : []
    const areas = Array.isArray(payload?.areas) ? payload.areas : []
    if (!slots.length || !areas.length) {
      return ''
    }

    const getSlotDisplayLabel = slot => {
      const normalizedLabel = String(slot?.label || '').trim()
      if (/^[A-Za-z]{2}\s\d{2}$/.test(normalizedLabel)) {
        return normalizedLabel
      }

      const key = String(slot?.key || '').trim()
      if (/^[A-Za-z]{2}\d{2}$/.test(key)) {
        return `${key.slice(0, 2)} ${key.slice(2)}`
      }

      if (/^[A-Za-z]{2}\d{2}$/.test(normalizedLabel)) {
        return `${normalizedLabel.slice(0, 2)} ${normalizedLabel.slice(2)}`
      }

      return normalizedLabel || key || '·'
    }

    const mapHorizonBySlot = new Map(
      mapSlotMatches.map(({ horizon, slotIndex }) => [slotIndex, horizon])
    )
    const getSlotAttributes = index => {
      const classes = []
      const horizon = mapHorizonBySlot.get(index)
      if (index === currentSlotIndex) {
        classes.push('nordatlantik-current-slot')
      }
      if (Number.isInteger(horizon)) {
        classes.push('nordatlantik-map-aligned-slot')
      }

      const classAttribute = classes.length
        ? ` class="${classes.join(' ')}"`
        : ''
      const mapHorizonAttribute = Number.isInteger(horizon)
        ? ` data-map-horizon="${horizon}"`
        : ''
      return `${classAttribute}${mapHorizonAttribute}`
    }
    const tableHeaderMarkup = slots
      .map(
        (slot, index) => {
          const horizon = mapHorizonBySlot.get(index)
          const mapHorizonMarkup = Number.isInteger(horizon)
            ? `<span class="nordatlantik-map-horizon" data-horizon="${horizon}" title="Nominaler Kartenhorizont; die Kartenfußzeile nennt die Gültigkeitszeit">+${String(
                horizon
              ).padStart(2, '0')}h</span>`
            : ''
          return `<th scope="col"${getSlotAttributes(index)}${
            index === currentSlotIndex ? ' aria-current="time"' : ''
          }><span>${escapeHtml(
            getSlotDisplayLabel(slot)
          )}</span>${mapHorizonMarkup}<span class="nordatlantik-now-marker">Jetzt</span></th>`
        }
      )
      .join('')

    const tideHeaderRowMarkup =
      regionKey === 'nordsee'
        ? buildNordseeTideIndicatorHeaderRowMarkup(slots)
        : ''

    const issuedAt = parseBodenReportIssuedAtTimestamp(payload?.issuedAt)
    const climate = window.WaterTemperatureClimate
    if (!climate?.presentation) {
      console.error('Klimaanzeige für Wassertemperaturen konnte nicht geladen werden.')
    }
    const tableBodyMarkup = areas
      .map((area, areaIndex) => {
        const rowsBySlot = new Map(area.rows.map(row => [row.slotKey, row]))

        const windCells = slots
          .map((slot, index) => {
            const row = rowsBySlot.get(slot.key)
            const slotAttributes = getSlotAttributes(index)
            if (!row) {
              return `<td${slotAttributes}>·</td>`
            }

            const windMarkup = renderWindValueMarkup(row.windDirection, row.windBft)
            const gustMarkup = separateGustRow
              ? ''
              : renderGustBftValueMarkup(row.gustBft)

            return `<td${slotAttributes}><span class="ostsee-ts-wind">${windMarkup}${gustMarkup}</span></td>`
          })
          .join('')

        const gustCells = separateGustRow
          ? slots
              .map((slot, index) => {
                const row = rowsBySlot.get(slot.key)
                return `<td${getSlotAttributes(index)}>${renderGustBftValueMarkup(row?.gustBft || '') || '·'}</td>`
              })
              .join('')
          : ''

        const waveCells = slots
          .map((slot, index) => {
            const row = rowsBySlot.get(slot.key)
            const waveValue = row?.waveM ? `${row.waveM}m` : '·'
            return `<td${getSlotAttributes(index)}>${escapeHtml(
              waveValue
            )}</td>`
          })
          .join('')

        const weatherCells = slots
          .map((slot, index) => {
            const row = rowsBySlot.get(slot.key)
            return `<td${getSlotAttributes(index)}>${renderWeatherValueMarkup(row ? (row.weather ?? '') : null)}</td>`
          })
          .join('')

        const position = regionKey === 'mittelmeer-ost'
          ? getSeaReferencePositionWarning(regionKey, area.position) || area.position
          : area.position
        const areaMeta = area.waterTemp ? `${position} · WT ${area.waterTemp}` : position
        const areaNameMarkup = `<span class="ostsee-ts-area-name">${escapeHtml(area.areaName)}</span>`
        const areaMetaMarkup = `<span class="ostsee-ts-meta">${escapeHtml(areaMeta)}</span>`
        const comparison = area.waterTemp && climate?.presentation?.(area, issuedAt)
        const noteId = `water-climate-${regionKey}-${areaIndex}`
        const comparisonLabel = comparison?.description ? ` aria-label="${escapeHtml(comparison.description)}"` : ''
        let areaLabelMarkup = `${areaNameMarkup}${areaMetaMarkup}`
        if (comparison && separateGustRow) {
          areaLabelMarkup = `<div class="water-climate water-climate--${comparison.direction}">` +
            `<button type="button" class="water-climate__toggle" aria-expanded="false" aria-controls="${noteId}">${areaNameMarkup}</button>` +
            `${areaMetaMarkup} <span class="water-climate__value"${comparisonLabel ? ` role="img"${comparisonLabel}` : ''}>${escapeHtml(comparison.text)}</span>` +
            `<p id="${noteId}" hidden>${escapeHtml(comparison.note)}</p></div>`
        } else if (comparison) {
          areaLabelMarkup += ` <details class="water-climate water-climate__overlay water-climate--${comparison.direction}">` +
            `<summary class="water-climate__value"${comparisonLabel}>${escapeHtml(comparison.text)}</summary><p>${escapeHtml(comparison.note)}</p></details>`
        } else if (area.waterTemp) {
          areaLabelMarkup += ' <span role="status">Klimareferenz nicht verfügbar</span>'
        }

        const forecastRows = separateGustRow
          ? [
              `<tr class="ostsee-ts-wind-row"><th scope="row">Wind (Bft)</th>${windCells}</tr>`,
              `<tr class="ostsee-ts-gust-row"><th scope="row">Böen (Bft)</th>${gustCells}</tr>`
            ]
          : [`<tr><th scope="row">⇢</th>${windCells}</tr>`]

        const areaHeaderRow = separateGustRow
          ? `<tr class="ostsee-ts-area"><th scope="row" class="ostsee-ts-area__label" data-climate-area="${escapeHtml(area.areaName)}"><div class="ostsee-ts-area__content">${areaLabelMarkup}</div></th>${slots
              .map(
                (_, index) =>
                  `<td${getSlotAttributes(index)}></td>`
              )
              .join('')}</tr>`
          : `<tr class="ostsee-ts-area"><th colspan="${
              slots.length + 1
            }">${areaLabelMarkup}</th></tr>`

        return [
          areaHeaderRow,
          ...forecastRows,
          `<tr><th scope="row">≈</th>${waveCells}</tr>`,
          `<tr><th scope="row">☀</th>${weatherCells}</tr>`
        ].join('')
      })
      .join('')

    const updatedLabel = formatTimestamp(payload.updatedAt)
    const cachedWetterlageText = includeWetterlage
      ? getCachedWetterlageText(regionKey)
      : ''
    const wetterlageMarkup = cachedWetterlageText
      ? buildWetterlageOverlayMarkup(cachedWetterlageText)
      : ''

    return [
      includeStand
        ? `<span class="weatherlage-stand">DWD ${escapeHtml(
            regionLabel
          )} Zeitreihe · Stand ${escapeHtml(updatedLabel)}</span>`
        : '',
      wetterlageMarkup
        ? `<section class="ostsee-ts-weatherlage" aria-label="Textuelle Wetterlage">${wetterlageMarkup}</section>`
        : '',
      '<div class="ostsee-ts-wrap">',
      separateGustRow
        ? `<table class="ostsee-ts-table" style="--sea-forecast-slots: ${slots.length}">`
        : '<table class="ostsee-ts-table">',
      `<thead><tr><th scope="col"></th>${tableHeaderMarkup}</tr>${tideHeaderRowMarkup}</thead>`,
      `<tbody>${tableBodyMarkup}</tbody>`,
      '</table>',
      '</div>'
    ].join('')
  }

  function getCachedNordatlantikReport () {
    try {
      const cachedPayload = localStorage.getItem(
        NORDATLANTIK_REPORT_CACHE_KEY
      )
      if (!cachedPayload) {
        return null
      }

      const payload = JSON.parse(cachedPayload)
      return payload?.slots?.length && payload?.areas?.length ? payload : null
    } catch {
      return null
    }
  }

  function setCachedNordatlantikReport (payload) {
    try {
      localStorage.setItem(
        NORDATLANTIK_REPORT_CACHE_KEY,
        JSON.stringify(payload)
      )
      return true
    } catch (error) {
      console.warn('Streckenwetterbericht konnte nicht offline gespeichert werden.', error)
      return false
    }
  }

  function saveSeaAreaFilterState (key, state) {
    try {
      localStorage.setItem(
        `${SEA_AREA_FILTER_STORAGE_KEY_PREFIX}${key}`,
        JSON.stringify({ known: state.known, excluded: state.excluded })
      )
      state.storageWarning = false
    } catch (error) {
      state.storageWarning = true
      console.warn('Seegebietsauswahl konnte nicht gespeichert werden.', error)
    }
  }

  function getSeaAreaFilterState (key, areas) {
    let state = seaAreaFilterStates.get(key)
    if (!state) {
      state = { known: [], excluded: [], storageWarning: false, resetNotice: false }
      try {
        const stored = localStorage.getItem(`${SEA_AREA_FILTER_STORAGE_KEY_PREFIX}${key}`)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (!Array.isArray(parsed.known) || !Array.isArray(parsed.excluded) ||
              !parsed.known.every(name => typeof name === 'string') ||
              !parsed.excluded.every(name => typeof name === 'string')) {
            throw new Error('Ungültige gespeicherte Seegebietsauswahl')
          }
          state.known = parsed.known
          state.excluded = parsed.excluded
        }
      } catch (error) {
        state.storageWarning = true
        console.warn('Seegebietsauswahl konnte nicht geladen werden.', error)
      }
      seaAreaFilterStates.set(key, state)
    }

    const names = [...new Set(areas.map(area => area.areaName))]
    if (state.known.length &&
        !names.some(name => state.known.includes(name) && !state.excluded.includes(name))) {
      state.excluded = []
      state.resetNotice = true
    }
    state.excluded = state.excluded.filter(name => names.includes(name))
    if (JSON.stringify(state.known) !== JSON.stringify(names)) {
      state.known = names
      saveSeaAreaFilterState(key, state)
    }
    return state
  }

  function setWaterClimateExpanded (toggle, expanded) {
    toggle.setAttribute('aria-expanded', String(expanded))
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = !expanded
  }

  function captureSeaAreaView (reportElement) {
    const filter = reportElement.querySelector('.sea-area-filter')
    const wrap = reportElement.querySelector('.ostsee-ts-wrap')
    const climateToggles = Array.from(reportElement.querySelectorAll('.ostsee-ts-area__label .water-climate__toggle'))
    const focusedClimate = climateToggles.find(toggle => toggle === document.activeElement)
    const active = filter?.contains(document.activeElement)
      ? document.activeElement
      : null
    filter?.destroySeaAreaMap?.()
    return {
      open: filter?.querySelector('.sea-area-filter__toggle')
        ?.getAttribute('aria-expanded') === 'true',
      scrollTop: wrap?.scrollTop || 0,
      scrollLeft: wrap?.scrollLeft || 0,
      openClimateAreas: climateToggles
        .filter(toggle => toggle.getAttribute('aria-expanded') === 'true')
        .map(toggle => toggle.closest('.ostsee-ts-area__label').dataset.climateArea),
      focusedClimateArea: focusedClimate?.closest('.ostsee-ts-area__label').dataset.climateArea,
      panelScrollTop: filter?.querySelector('.sea-area-filter__panel')?.scrollTop || 0,
      focus: active?.closest('.sea-area-filter__map') ? { type: 'map' }
        : active?.matches('input')
        ? {
            type: active.matches('.sea-area-filter__group-toggle') ? 'group' : 'input',
            value: active.value
          }
        : active?.matches('.sea-area-filter__toggle') ? { type: 'toggle' }
          : active?.matches('.sea-area-filter__only') ? { type: 'only', value: active.dataset.area }
            : active?.matches('.sea-area-filter__all') ? { type: 'all' } : null
    }
  }

  function positionSeaAreaFilter (reportElement) {
    const filter = reportElement.querySelector('.sea-area-filter')
    const toggle = filter?.querySelector('.sea-area-filter__toggle')
    if (toggle?.getAttribute('aria-expanded') !== 'true') {
      return
    }
    const filterBounds = filter.getBoundingClientRect()
    const page = reportElement.closest(
      '.nordatlantik-page, .sea-region-page, .boden-seewetter-page'
    )
    const scrollViewport = page?.closest('.page')
    const bounds = (scrollViewport || page || reportElement).getBoundingClientRect()
    const panel = filter.querySelector('.sea-area-filter__panel')
    const hasMapView = Boolean(panel.querySelector('.sea-area-filter__map-view'))
    const below = Math.max(0, bounds.bottom - Math.max(bounds.top, filterBounds.bottom))
    const above = Math.max(0, Math.min(bounds.bottom, filterBounds.top) - bounds.top)
    const opensUp = above > below
    const availableHeight = Math.max(0, (opensUp ? above : below) - 2)
    const isMobileWidth = window.matchMedia('(max-width: 767px)').matches
    const mobileHeightLimit = isMobileWidth
      ? window.innerHeight * (hasMapView ? 0.8 : 0.5)
      : availableHeight
    const overlayPanel = hasMapView && scrollViewport && window.innerHeight < 500
    const maxHeight = Math.min(availableHeight, mobileHeightLimit)
    panel.classList.toggle('is-overlay', Boolean(overlayPanel))
    panel.style.top = overlayPanel ? '' : opensUp ? 'auto' : '100%'
    panel.style.bottom = overlayPanel ? '' : opensUp ? '100%' : 'auto'
    panel.style.maxHeight = overlayPanel ? '' : `${maxHeight}px`
    panel.style.height = hasMapView && !overlayPanel ? `${Math.min(maxHeight, 580)}px` : ''
    panel.style.width = ''
    const mapClose = panel.querySelector('.sea-area-filter__map-close')
    if (mapClose) mapClose.hidden = !overlayPanel
    if ((!isMobileWidth || overlayPanel) && filter.preferredMapWidth) {
      const panelBounds = panel.getBoundingClientRect()
      const panelStyle = getComputedStyle(panel)
      const views = panel.querySelector('.sea-area-filter__views')
      const mapHeight = panelBounds.bottom - parseFloat(panelStyle.borderBottomWidth) -
        parseFloat(panelStyle.paddingBottom) - views.getBoundingClientRect().bottom -
        parseFloat(getComputedStyle(views).marginBottom) - panel.scrollTop
      const horizontalEdges = parseFloat(panelStyle.paddingLeft) + parseFloat(panelStyle.paddingRight) +
        parseFloat(panelStyle.borderLeftWidth) + parseFloat(panelStyle.borderRightWidth)
      const scrollbarWidth = panel.offsetWidth - panel.clientWidth -
        parseFloat(panelStyle.borderLeftWidth) - parseFloat(panelStyle.borderRightWidth)
      const preferredWidth = filter.preferredMapWidth(mapHeight)
      if (preferredWidth !== null) {
        const desiredWidth = Math.max(384, preferredWidth + horizontalEdges)
        const listWidth = window.matchMedia('(min-width: 56rem)').matches
          ? `calc(44rem + var(--space-4) + ${horizontalEdges + scrollbarWidth}px)`
          : '0px'
        panel.style.width = `min(64rem, calc(100vw - var(--safe-left) - var(--safe-right) - 2 * var(--space-3)), max(${listWidth}, ${desiredWidth}px))`
      }
    }
    const mapSurface = panel.querySelector('.sea-area-map__surface')
    if (mapSurface && panel.classList.contains('is-map')) {
      function fitMapHeight () {
        const panelBounds = panel.getBoundingClientRect()
        const mapBounds = mapSurface.getBoundingClientRect()
        const panelStyle = getComputedStyle(panel)
        const available = panelBounds.bottom - parseFloat(panelStyle.borderBottomWidth) -
          parseFloat(panelStyle.paddingBottom) - mapBounds.top - panel.scrollTop
        mapSurface.style.height = `${Math.max(120, available)}px`
      }
      fitMapHeight()
    }
    if (overlayPanel) {
      // The fixed panel is positioned in the carousel, where each page is 100vw wide.
      panel.style.left = `calc(${Number(scrollViewport.dataset.page) * 100}vw + var(--safe-left) + var(--space-3))`
    } else {
      const panelWidth = panel.getBoundingClientRect().width
      const left = Math.max(bounds.left, Math.min(filterBounds.left, bounds.right - panelWidth))
      panel.style.left = `${left - filterBounds.left}px`
    }
  }

  function updateSeaAreaFilterView (
    reportElement,
    state,
    areas,
    applyFilter = null
  ) {
    const selectedCount = state.known.length - state.excluded.length
    const toggle = reportElement.querySelector('.sea-area-filter__toggle')
    if (!toggle) {
      return
    }
    toggle.textContent =
      `Gebiete auswählen · ${selectedCount} von ${state.known.length}`
    reportElement.querySelector('.sea-area-filter__reset-notice').hidden = !state.resetNotice
    reportElement.querySelector('.sea-area-filter__storage-warning').hidden = !state.storageWarning
    reportElement.querySelectorAll('.sea-area-filter__option input').forEach(input => {
      input.checked = !state.excluded.includes(input.value)
      input.disabled = input.checked && selectedCount === 1
    })
    let lastGroupSelected = false
    reportElement.querySelectorAll('.sea-area-filter__group-toggle').forEach(input => {
      const names = getSeaAreaGroupNames(input)
      const selected = names.filter(name => !state.excluded.includes(name)).length
      input.checked = selected === names.length
      input.indeterminate = selected > 0 && selected < names.length
      input.disabled = input.checked && selected === selectedCount
      lastGroupSelected ||= input.disabled
    })
    reportElement.querySelector('.sea-area-filter__help').textContent =
      lastGroupSelected ? 'Vor dem Abwählen der letzten Gruppe zuerst ein anderes Gebiet auswählen.'
        : selectedCount === 1 ? 'Mindestens ein Gebiet bleibt ausgewählt.' : ''
    reportElement.querySelector('.sea-area-filter')?.seaAreaMap?.render()
    if (applyFilter) {
      applyFilter(reportElement, state, areas)
    } else {
      let areaIndex = -1
      reportElement.querySelectorAll('.ostsee-ts-table tbody tr').forEach(row => {
        if (row.classList.contains('ostsee-ts-area')) {
          areaIndex += 1
        }
        if (areaIndex >= 0 && areas[areaIndex]) {
          row.hidden = state.excluded.includes(areas[areaIndex].areaName)
        }
      })
    }
    positionSeaAreaFilter(reportElement)
  }

  function getSeaAreaGroupNames (input) {
    return Array.from(
      input.closest('.sea-area-filter__group').querySelectorAll('.sea-area-filter__option input'),
      areaInput => areaInput.value
    )
  }

  function getOpenSeaAreaFilterToggle () {
    return document.querySelector(
      `.page[data-page="${currentPageIndex}"] .sea-area-filter__toggle[aria-expanded="true"]`
    )
  }

  function closeSeaAreaFilter (toggle) {
    toggle.setAttribute('aria-expanded', 'false')
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = true
    toggle.focus({ preventScroll: true })
  }

  function setupSeaAreaFilter (
    reportElement,
    key,
    payload,
    previousView,
    { groupBy = null, groups = null, applyFilter = null } = {}
  ) {
    const state = getSeaAreaFilterState(key, payload.areas)
    const isBodenMap = key === 'boden-seewetter'
    if (isBodenMap && (!window.BodenSeewetterPositions || !window.SeaAreaMap)) {
      console.warn('Kartenzuordnungen für den Seewetterbericht sind nicht verfügbar.')
    }
    const mapAreas = isBodenMap
      ? payload.areas.map(area => ({
          ...area,
          position: window.SeaAreaMap && window.BodenSeewetterPositions
            ? window.BodenSeewetterPositions.positionFor(area.areaName)
            : null
        }))
      : payload.areas
    const missingMapNames = isBodenMap
      ? mapAreas.filter(area => !area.position).map(area => area.areaName)
      : []
    const mapDescription = missingMapNames.length
      ? `Keine Kartenzuordnung für: ${missingMapNames.join(', ')}. Diese Gebiete bleiben in der Liste auswählbar.`
      : ''
    const controls = reportElement.querySelector('.sea-timeseries-controls')
    const header = controls || reportElement.querySelector(
      '.nordatlantik-report__header, .sea-region-report__header, .boden-seewetter__forecast-heading'
    )
    const areasByName = new Map(
      payload.areas.map(area => [area.areaName, area])
    )
    const mapAreasByName = new Map(mapAreas.map(area => [area.areaName, area]))
    const renderOption = name => {
      const position = mapAreasByName.get(name).position
      const warning = isBodenMap && !position
        ? 'Keine Kartenzuordnung vorhanden. In der Liste auswählbar.'
        : window.SeaAreaMap && !window.SeaAreaMap.parsePosition(position)
          ? 'Keine gültige DWD-Referenzposition'
          : getSeaReferencePositionWarning(key, position)
      const hintId = `position-${key}-${state.known.indexOf(name)}`
      const description = warning ? ` aria-describedby="${hintId}"` : ''
      return `<div class="sea-area-filter__option"><label><input type="checkbox" value="${escapeHtml(name)}"${description}> ${escapeHtml(name)}</label><button type="button" class="sea-area-filter__only" data-area="${escapeHtml(name)}" aria-label="Nur ${escapeHtml(name)} anzeigen">Nur dieses</button></div>` +
        (warning ? `<small id="${hintId}">${escapeHtml(warning)}</small>` : '')
    }
    const groupedNames = new Set(groups?.flatMap(group => group.names))
    const selectableGroups = groups
      ? [...groups, {
          label: 'Weitere Seegebiete',
          names: state.known.filter(name => !groupedNames.has(name))
        }]
      : []
    const renderGroup = (label, names) => names.length
      ? `<section class="sea-area-filter__group"><h4><label class="sea-area-filter__group-label"><input type="checkbox" class="sea-area-filter__group-toggle" value="${escapeHtml(label)}"><span>${escapeHtml(label)} · ${names.length}</span></label></h4>${names.map(renderOption).join('')}</section>`
      : ''
    const options = groups
      ? selectableGroups.map(group =>
        renderGroup(group.label, state.known.filter(name => group.names.includes(name)))
      ).join('')
      : groupBy
        ? ['Nordsee', 'Ostsee', 'Weitere Seegebiete']
          .map(group => renderGroup(group, state.known.filter(
            name => areasByName.get(name)?.[groupBy] === group
          )))
          .join('')
        : state.known.map(renderOption).join('')

    if (!header) {
      throw new Error('Seegebietsauswahl benötigt einen Berichtskopf')
    }
    header.insertAdjacentHTML(controls ? 'afterbegin' : 'beforeend', [
      '<div class="sea-area-filter">',
      `<button type="button" class="sea-area-filter__toggle" aria-expanded="${previousView.open}" aria-controls="sea-area-filter-panel-${key}">`,
      `Gebiete auswählen · ${state.known.length - state.excluded.length} von ${state.known.length}`,
      '</button>',
      `<div class="sea-area-filter__panel" id="sea-area-filter-panel-${key}"${previousView.open ? '' : ' hidden'}>`,
      '<div class="sea-area-filter__heading"><h3>Sichtbare Seegebiete</h3><button type="button" class="sea-area-filter__all">Alle anzeigen</button></div>',
      '<div class="sea-area-filter__views"><button type="button" class="sea-area-filter__list-view" aria-pressed="true">Liste</button><button type="button" class="sea-area-filter__map-view" aria-pressed="false">Karte</button><button type="button" class="sea-area-filter__map-close" aria-label="Gebietsauswahl schließen" hidden>×</button></div>',
      isBodenMap ? '<details class="sea-area-filter__map-source" hidden><summary>Herkunft der Orientierungspunkte</summary><p>Die Punkte stammen aus DWD-Zeitreihen oder sind daraus berechnete Mittelwerte. Sie sind keine Koordinaten des Textberichts und zeigen keine Gebietsgrenzen.</p></details>' : '',
      '<p class="sea-area-filter__map-status" role="status"></p><div class="sea-area-filter__map" hidden></div>',
      '<div class="sea-area-filter__list">',
      groups ? '<p class="sea-area-filter__group-note">Sammelgruppen zur Auswahl, keine offiziellen DWD-Gebietsgrenzen.</p>' : '',
      `<fieldset><legend class="sea-area-filter__legend">Sichtbare Seegebiete</legend><p class="sea-area-filter__help" role="status"></p><div class="sea-area-filter__options">${options}</div></fieldset>`,
      '</div>',
      '</div></div>',
      '<p class="sea-area-filter__reset-notice" role="status" hidden>Ausgewählte Gebiete nicht mehr verfügbar: Alle Gebiete werden angezeigt.</p>',
      '<p class="sea-area-filter__storage-warning" role="status" hidden>Die Gebietsauswahl konnte nicht dauerhaft gespeichert werden.</p>'
    ].join(''))

    const filter = reportElement.querySelector('.sea-area-filter')
    if (window.SeaAreaMap) {
      filter.preferredMapWidth = height => window.SeaAreaMap.preferredWidth(mapAreas, height)
    }
    const toggle = filter.querySelector('.sea-area-filter__toggle')
    const panel = filter.querySelector('.sea-area-filter__panel')
    let openMapView = null
    {
      const storageKey = `dwdSeaAreaMapView:${key}`
      const list = filter.querySelector('.sea-area-filter__list')
      const map = filter.querySelector('.sea-area-filter__map')
      const mapStatus = filter.querySelector('.sea-area-filter__map-status')
      const mapSource = filter.querySelector('.sea-area-filter__map-source')
      const listButton = filter.querySelector('.sea-area-filter__list-view')
      const mapButton = filter.querySelector('.sea-area-filter__map-view')
      const mapClose = filter.querySelector('.sea-area-filter__map-close')
      let requestedView = 'list'
      let controllerPromise = null
      let destroyed = false
      let restoreMapFocus = previousView.focus?.type === 'map'
      let initialView = 'list'
      try {
        initialView = localStorage.getItem(storageKey) === 'map' ? 'map' : 'list'
      } catch (error) {
        console.warn('Kartenansicht konnte nicht geladen werden.', error)
      }
      function saveView (view) {
        try {
          localStorage.setItem(storageKey, view)
        } catch (error) {
          console.warn('Kartenansicht konnte nicht gespeichert werden.', error)
          mapStatus.textContent = 'Die Ansicht konnte nicht dauerhaft gespeichert werden.'
        }
      }
      async function showView (view, persist = true) {
        requestedView = view
        if (view === 'map') {
          if (!window.SeaAreaMap) {
            mapStatus.textContent = 'Die Karte ist nicht verfügbar. Die Liste bleibt nutzbar.'
            return
          }
          mapStatus.textContent = 'Karte wird geladen …'
          try {
            if (!controllerPromise) {
              controllerPromise = window.SeaAreaMap.create({
                container: map,
                areas: mapAreas,
                isSelected: name => !state.excluded.includes(name),
                onToggle: name => {
                  if (!state.excluded.includes(name) && state.known.length - state.excluded.length === 1) {
                    mapStatus.textContent = 'Mindestens ein Gebiet bleibt ausgewählt.'
                    positionSeaAreaFilter(reportElement)
                    return
                  }
                  state.excluded = state.excluded.includes(name)
                    ? state.excluded.filter(item => item !== name)
                    : [...state.excluded, name]
                  state.resetNotice = false
                  mapStatus.textContent = mapDescription
                  saveSeaAreaFilterState(key, state)
                  updateSeaAreaFilterView(reportElement, state, payload.areas, applyFilter)
                },
                onCoverageFailure: message => {
                  void showView('list', false)
                  mapStatus.textContent = message
                },
                status: mapStatus
              })
            }
            const controller = await controllerPromise
            if (destroyed) {
              controller.destroy()
              return
            }
            filter.seaAreaMap = controller
            if (requestedView !== 'map') return
            if (isBodenMap) {
              map.querySelector('.sea-area-map__surface').setAttribute('aria-label',
                'Karte mit Orientierungspunkten aus DWD-Zeitreihen, teilweise Mittelwerte, keine Koordinaten des Textberichts oder Gebietsgrenzen. Küstenlinien: Natural Earth. Pfeiltasten verschieben, Plus und Minus zoomen. Doppeltipp auf eine freie Kartenstelle vergrößert.')
            }
          } catch (error) {
            controllerPromise = null
            console.warn('Seegebietskarte konnte nicht geladen werden.', error)
            const reason = error?.code === 'NO_POSITIONS'
              ? 'Es sind keine gültigen Referenzpositionen vorhanden.'
              : error?.code === 'OUTSIDE_COAST'
                ? 'Für mindestens ein Gebiet fehlen lokale Küstendaten.'
                : 'Die Küstendaten konnten nicht geladen werden.'
            mapStatus.textContent = `${reason} Die Karte ist nicht verfügbar. Die Liste bleibt nutzbar.`
            return
          }
        }
        list.hidden = view === 'map'
        map.hidden = view !== 'map'
        if (mapSource) mapSource.hidden = view !== 'map'
        panel.classList.toggle('is-map', view === 'map')
        listButton.setAttribute('aria-pressed', String(view === 'list'))
        mapButton.setAttribute('aria-pressed', String(view === 'map'))
        mapStatus.textContent = view === 'map' ? mapDescription : ''
        positionSeaAreaFilter(reportElement)
        if (view === 'map') {
          if (!filter.seaAreaMap.fit()) return
          if (restoreMapFocus && document.activeElement === document.body) {
            map.querySelector('.sea-area-map__surface')?.focus({ preventScroll: true })
          }
          restoreMapFocus = false
        }
        if (persist) saveView(view)
        if (persist) panel.scrollTop = 0
      }
      filter.destroySeaAreaMap = () => {
        destroyed = true
        filter.seaAreaMap?.destroy()
      }
      openMapView = () => {
        if (initialView === 'map') {
          initialView = 'list'
          void showView('map', false)
        }
      }
      listButton.addEventListener('click', () => { void showView('list') })
      mapButton.addEventListener('click', () => { void showView('map') })
      mapClose.addEventListener('click', () => closeSeaAreaFilter(toggle))
      mapSource?.addEventListener('toggle', () => {
        if (panel.classList.contains('is-map')) {
          positionSeaAreaFilter(reportElement)
          filter.seaAreaMap?.fit()
        }
      })
    }
    toggle.addEventListener('click', () => {
      if (!panel.hidden) {
        closeSeaAreaFilter(toggle)
        return
      }
      activeSeaWeatherLegend?.close(false)
      if (bodenFrontLegendElement?.open) {
        bodenFrontLegendElement.open = false
      }
      toggle.setAttribute('aria-expanded', 'true')
      panel.hidden = false
      openMapView?.()
      positionSeaAreaFilter(reportElement)
    })
    if (!seaReportWeatherListeners.has(reportElement)) {
      reportElement.addEventListener('toggle', event => {
        if (
          !(event.target instanceof HTMLDetailsElement) ||
          !event.target.matches(
            '.nordatlantik-report__situation, .sea-region-report__situation'
          )
        ) {
          return
        }
        updateSeaRegionWeatherText(reportElement)
        positionSeaAreaFilter(reportElement)
        if (activeSeaWeatherLegend?.report === reportElement) activeSeaWeatherLegend.layout()
      }, true)
      seaReportWeatherListeners.add(reportElement)
    }
    filter.addEventListener('change', event => {
      const input = event.target
      if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') {
        return
      }
      const names = input.matches('.sea-area-filter__group-toggle')
        ? getSeaAreaGroupNames(input)
        : [input.value]
      const excluded = input.checked
        ? state.excluded.filter(name => !names.includes(name))
        : state.known.filter(name => state.excluded.includes(name) || names.includes(name))
      if (excluded.length === state.known.length) {
        updateSeaAreaFilterView(reportElement, state, payload.areas, applyFilter)
        return
      }
      state.excluded = excluded
      state.resetNotice = false
      saveSeaAreaFilterState(key, state)
      updateSeaAreaFilterView(reportElement, state, payload.areas, applyFilter)
    })
    filter.querySelector('.sea-area-filter__all').addEventListener('click', () => {
      state.excluded = []
      state.resetNotice = false
      if (panel.classList.contains('is-map')) {
        filter.querySelector('.sea-area-filter__map-status').textContent = mapDescription
      }
      saveSeaAreaFilterState(key, state)
      updateSeaAreaFilterView(reportElement, state, payload.areas, applyFilter)
    })
    filter.querySelectorAll('.sea-area-filter__only').forEach(button => {
      button.addEventListener('click', () => {
        state.excluded = state.known.filter(name => name !== button.dataset.area)
        state.resetNotice = false
        saveSeaAreaFilterState(key, state)
        updateSeaAreaFilterView(reportElement, state, payload.areas, applyFilter)
      })
    })
    updateSeaAreaFilterView(reportElement, state, payload.areas, applyFilter)
    if (previousView.open) openMapView?.()
    filter.querySelector('.sea-area-filter__panel').scrollTop = previousView.panelScrollTop
    if (previousView.focus) {
      const focusedElement = previousView.focus.type === 'map'
        ? null
        : previousView.focus.type === 'toggle'
        ? filter.querySelector('.sea-area-filter__toggle')
        : previousView.focus.type === 'all'
          ? filter.querySelector('.sea-area-filter__all')
          : previousView.focus.type === 'only'
            ? Array.from(filter.querySelectorAll('.sea-area-filter__only'))
                .find(button => button.dataset.area === previousView.focus.value)
            : Array.from(filter.querySelectorAll(previousView.focus.type === 'group'
              ? '.sea-area-filter__group-toggle'
              : '.sea-area-filter__option input'))
                .find(input => input.value === previousView.focus.value && !input.disabled)
      focusedElement?.focus({ preventScroll: true })
    }
    reportElement.querySelectorAll('.ostsee-ts-area__label .water-climate__toggle').forEach(toggle => {
      const area = toggle.closest('.ostsee-ts-area__label').dataset.climateArea
      if (previousView.openClimateAreas.includes(area)) setWaterClimateExpanded(toggle, true)
      if (area === previousView.focusedClimateArea) {
        toggle.focus({ preventScroll: true })
      }
    })
    const wrap = reportElement.querySelector('.ostsee-ts-wrap')
    if (wrap) {
      wrap.scrollTop = previousView.scrollTop
      wrap.scrollLeft = previousView.scrollLeft
    }
    updateSeaRegionWeatherText(reportElement)
  }

  function setupSeaWeatherLegend (report, key) {
    const timeseries = report.querySelector('.nordatlantik-report__timeseries, .sea-region-report__timeseries')
    const wrap = timeseries?.querySelector('.ostsee-ts-wrap')
    if (!wrap) return

    const id = `sea-weather-legend-${key}`
    const controls = report.querySelector('.sea-timeseries-controls')
    controls.insertAdjacentHTML('beforeend',
      `<button type="button" class="sea-weather-legend-button" aria-expanded="false" aria-controls="${id}">Legende</button>`
    )
    const toggle = controls.querySelector('.sea-weather-legend-button')
    const items = ['RAIN', 'SH', 'DZ', 'SN', 'RASN', 'FOG', 'TS', ''].map(code => {
      const name = code ? SEA_WEATHER_SIGNS.get(code)[0] : 'Keine Angabe'
      return `<li><span class="sea-weather-legend__symbol" aria-hidden="true">${renderWeatherValueMarkup(code)}</span>${name}</li>`
    }).join('')
    timeseries.insertAdjacentHTML('beforeend', [
      `<section class="sea-weather-legend" id="${id}" aria-labelledby="${id}-heading" hidden>`,
      `<header class="sea-weather-legend__heading"><h4 id="${id}-heading">Seewetter-Legende</h4>`,
      '<button type="button" class="sea-weather-legend-button sea-weather-legend__close" aria-label="Legende schließen">×</button></header>',
      '<div class="sea-weather-legend__body" tabindex="0" role="region" aria-label="Legendeninhalt">',
      '<div class="sea-weather-legend__wind-grid">',
      '<p class="sea-weather-legend__wind">',
      '<span class="sea-weather-legend__wind-heading">',
      `<span class="sea-weather-legend__symbol"><span class="ostsee-ts-wind">${renderWindDirectionMarkup(getWindDirectionSymbol('W'))}</span></span>`,
      '<strong>Westwind</strong></span>',
      '<span class="sea-weather-legend__wind-description">Kommt aus Westen und weht nach Osten.</span></p>',
      '<p class="sea-weather-legend__wind">',
      '<span class="sea-weather-legend__wind-heading">',
      `<span class="sea-weather-legend__symbol"><span class="ostsee-ts-wind">${renderWindDirectionMarkup('VAR')}</span></span>`,
      '</span>',
      '<span class="sea-weather-legend__wind-description">Windrichtung wechselnd.</span></p>',
      '</div>',
      '<div class="sea-weather-legend__beaufort">',
      '<div class="sea-weather-legend__thresholds">',
      '<p class="sea-weather-legend__threshold"><span class="weatherlage-bft weatherlage-bft--strong">6–7</span> Starkwind </p>',
      '<p class="sea-weather-legend__threshold"><span class="weatherlage-bft weatherlage-bft--storm">ab 8</span> Sturmwarnung</p>',
      '</div></div>',
      `<ul class="sea-weather-legend__weather">${items}</ul>`,
      '<section class="sea-weather-legend__climate">',
      '<h5>Wassertemperatur und Klimamittel</h5>',
      '<p>Die Abweichung neben der Wassertemperatur zeigt: ↑ wärmer, ↓ kühler als das Klimamittel. ' +
        'Der Vergleichswert gilt für den gesamten Monat des DWD-Berichts (1991–2020). ' +
        'Ein Tipp auf den Seegebietsnamen zeigt das Klimamittel.</p>',
      '<p>Datenquelle: <a href="https://data.marine.copernicus.eu/product/SST_GLO_SST_L4_REP_OBSERVATIONS_010_024/description" ' +
        'target="_blank" rel="noopener noreferrer" aria-label="Copernicus (öffnet in neuem Tab)">Copernicus</a>.</p>',
      '</section>',
      '</div></section>'
    ].join(''))
    const panel = timeseries.querySelector('.sea-weather-legend')
    const closeButton = panel.querySelector('button')
    const supportsPopover = typeof panel.showPopover === 'function'

    function layout () {
      const sideBySide = timeseries.clientWidth >= 960 && timeseries.clientHeight >= 220 && window.innerHeight >= 560
      const focused = panel.contains(document.activeElement) ? document.activeElement : null
      timeseries.classList.toggle('has-side-legend', sideBySide)
      panel.classList.toggle('is-overlay', !sideBySide)
      if (sideBySide) {
        if (panel.hasAttribute('popover')) {
          panel.hidePopover()
          panel.removeAttribute('popover')
          focused?.focus({ preventScroll: true })
        } else if (panel.parentElement !== timeseries) {
          timeseries.append(panel)
          focused?.focus({ preventScroll: true })
        }
        return
      }

      // Anchor above or below the opener so it remains available on short screens.
      const buttonRect = toggle.getBoundingClientRect()
      const above = buttonRect.top
      const below = window.innerHeight - buttonRect.bottom
      const useAbove = above > below
      panel.classList.toggle('is-above', useAbove)
      panel.style.setProperty('--legend-anchor', `${useAbove ? below + buttonRect.height : above + buttonRect.height}px`)
      panel.style.setProperty('--legend-room', `${useAbove ? above : below}px`)
      if (supportsPopover && !panel.hasAttribute('popover')) {
        panel.setAttribute('popover', 'manual')
        panel.showPopover()
        focused?.focus({ preventScroll: true })
      } else if (!supportsPopover && panel.parentElement === timeseries) {
        // Older Safari needs the overlay outside the transformed carousel.
        document.body.append(panel)
        focused?.focus({ preventScroll: true })
      }
    }

    function close (restoreFocus = true) {
      const { scrollLeft, scrollTop } = wrap
      activeSeaWeatherLegend = null
      if (panel.hasAttribute('popover')) {
        panel.hidePopover()
        panel.removeAttribute('popover')
      }
      panel.hidden = true
      if (panel.parentElement !== timeseries) timeseries.append(panel)
      timeseries.classList.remove('has-side-legend')
      toggle.setAttribute('aria-expanded', 'false')
      wrap.scrollLeft = scrollLeft
      wrap.scrollTop = scrollTop
      updateSeaTimeseriesScrollHint(report)
      if (restoreFocus) toggle.focus({ preventScroll: true })
    }

    toggle.addEventListener('click', () => {
      if (!panel.hidden) {
        close()
        return
      }
      activeSeaWeatherLegend?.close(false)
      const filterToggle = getOpenSeaAreaFilterToggle()
      if (filterToggle) closeSeaAreaFilter(filterToggle)
      panel.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
      activeSeaWeatherLegend = { report, close, layout }
      layout()
      updateSeaTimeseriesScrollHint(report)
      closeButton.focus({ preventScroll: true })
    })
    closeButton.addEventListener('click', () => close())
  }

  window.addEventListener('resize', () => {
    document.querySelectorAll('.sea-region-report')
      .forEach(updateSeaRegionWeatherText)
    requestAnimationFrame(() => {
      document.querySelectorAll(
        '.nordatlantik-report, .sea-region-report, .boden-seewetter-current'
      )
        .forEach(positionSeaAreaFilter)
    })
    document.querySelectorAll('.nordatlantik-report, .sea-region-report')
      .forEach(updateSeaTimeseriesScrollHint)
    activeSeaWeatherLegend?.layout()
  })

  function getSeaReportStatusLabel (payload, status) {
    return getCompactSeaReportStatusLabel(payload, status)
  }

  function renderNordatlantikReport (payload, status) {
    if (!nordatlantikReportElement) {
      return
    }

    if (activeSeaWeatherLegend?.report === nordatlantikReportElement) activeSeaWeatherLegend.close(false)
    const previousView = captureSeaAreaView(nordatlantikReportElement)
    const existingSituation = nordatlantikReportElement.querySelector(
      '.nordatlantik-report__situation'
    )
    let isWeatherSituationOpen = existingSituation
      ? existingSituation.open
      : !window.matchMedia('(max-width: 767px)').matches

    const playbackState = seaMapPlaybackStates.get(
      nordatlantikReportElement.closest('.nordatlantik-page')
    )
    if (playbackState?.active && !existingSituation && payload) {
      if (playbackState.weatherWasOpen === null) {
        playbackState.weatherWasOpen = isWeatherSituationOpen
      }
      isWeatherSituationOpen = false
    }

    nordatlantikReportPayload = payload
    if (!payload) {
      nordatlantikReportElement.innerHTML = `<p class="nordatlantik-report__status" aria-live="polite">${escapeHtml(
        status
      )}</p>`
      return
    }

    const statusLabel = getSeaReportStatusLabel(payload, status)
    const tableMarkup = buildSeaTimeseriesOverlayMarkup(payload, {
      regionLabel: 'Streckenwetter',
      regionKey: 'nordatlantik',
      includeWetterlage: false,
      includeStand: false,
      separateGustRow: true,
      currentSlotIndex: getCurrentStreckenwetterSlotIndex(payload),
      mapSlotMatches: getNordatlantikMapSlotMatches(payload)
    })

    nordatlantikReportElement.innerHTML = [
      '<header class="nordatlantik-report__header">',
      '<div class="page-switcher-heading">',
      `<h2>${escapeHtml(payload.reportTitle)}</h2>`,
      '</div>',
      `<p class="nordatlantik-report__status" aria-live="polite">${escapeHtml(
        statusLabel
      )}</p>`,
      `<details class="nordatlantik-report__situation" aria-labelledby="nordatlantikWeatherlageHeading"${isWeatherSituationOpen ? ' open' : ''}>`,
      '<summary id="nordatlantikWeatherlageHeading">Wetterlage</summary>',
      `<p>${highlightSeewetterKeywords(escapeHtml(payload.weatherSituation))}</p>`,
      '</details>',
      `<h3 class="nordatlantik-report__period">Vorhersagen von ${escapeHtml(
        payload.forecastPeriod
      )} UTC</h3>`,
      '<div class="sea-timeseries-controls"></div>',
      '</header>',
      `<section class="nordatlantik-report__timeseries" aria-label="Streckenwetter-Zeitreihe">${tableMarkup}<span class="sea-report__scroll-hint nordatlantik-report__scroll-hint" aria-hidden="true" hidden>Weitere Zeiten →</span></section>`
    ].join('')
    updatePageSwitcherLocation()
    setupSeaWeatherLegend(nordatlantikReportElement, 'nordatlantik')
    setupSeaAreaFilter(nordatlantikReportElement, 'nordatlantik', payload, previousView, {
      groups: NORDATLANTIK_AREA_GROUPS
    })
    setupSeaTimeseriesScrolling(nordatlantikReportElement)
  }

  function updateSeaReportCurrentTimeColumn (
    reportElement,
    payload,
    timeseriesSelector
  ) {
    if (!reportElement || !payload) {
      return
    }

    const table = reportElement.querySelector(timeseriesSelector)
    if (!table) {
      return
    }

    const currentSlotIndex = getCurrentStreckenwetterSlotIndex(payload)
    Array.from(
      table.querySelectorAll('thead tr:first-child th[scope="col"]')
    )
      .slice(1)
      .forEach((cell, index) => {
        const isCurrent = index === currentSlotIndex
        cell.classList.toggle('nordatlantik-current-slot', isCurrent)
        if (isCurrent) {
          cell.setAttribute('aria-current', 'time')
        } else {
          cell.removeAttribute('aria-current')
        }
      })

    Array.from(table.querySelectorAll('tbody tr')).forEach(row => {
      if (row.classList.contains('ostsee-ts-area')) {
        return
      }

      Array.from(row.querySelectorAll('td')).forEach((cell, index) => {
        cell.classList.toggle(
          'nordatlantik-current-slot',
          index === currentSlotIndex
        )
      })
    })
  }

  function updateNordatlantikCurrentTimeColumn () {
    updateSeaReportCurrentTimeColumn(
      nordatlantikReportElement,
      nordatlantikReportPayload,
      '.nordatlantik-report__timeseries .ostsee-ts-table'
    )
  }

  function ensureNordatlantikReportContent (force = false) {
    const cachedPayload = getCachedNordatlantikReport()
    if (cachedPayload) {
      renderNordatlantikReport(
        cachedPayload,
        navigator.onLine ? 'cached' : 'offline'
      )
    }

    if (!navigator.onLine) {
      if (!cachedPayload) {
        renderNordatlantikReport(
          null,
          'Offline: kein gespeicherter Streckenwetterbericht verfügbar.'
        )
      }
      return Promise.resolve()
    }

    if (
      !force &&
      cachedPayload &&
      Date.now() - Number(cachedPayload.updatedAt) <
        NORDATLANTIK_REPORT_REFRESH_TTL_MS
    ) {
      return Promise.resolve()
    }

    if (nordatlantikReportRequest) {
      return nordatlantikReportRequest
    }

    nordatlantikReportRequest = (async () => {
      try {
        const response = await fetch(DWD_NORDATLANTIK_REPORT_URL, {
          cache: 'no-store'
        })
        if (!response.ok) {
          throw new Error(
            `DWD-Streckenwetterbericht nicht erreichbar (HTTP ${response.status})`
          )
        }

        const report = parseStreckenwetterberichtFromHtml(
          await response.text()
        )
        const payload = {
          ...report,
          updatedAt: Date.now()
        }
        const wasCached = setCachedNordatlantikReport(payload)
        renderNordatlantikReport(
          payload,
          wasCached ? 'current' : 'storageWarning'
        )
      } catch (error) {
        console.warn('Streckenwetterbericht konnte nicht aktualisiert werden.', error)
        const fallbackPayload = getCachedNordatlantikReport()
        renderNordatlantikReport(
          fallbackPayload,
          fallbackPayload
            ? navigator.onLine
              ? 'stale'
              : 'offline'
            : 'Streckenwetterbericht derzeit nicht verfügbar. Bitte später erneut versuchen.'
        )
      } finally {
        nordatlantikReportRequest = null
      }
    })()

    return nordatlantikReportRequest
  }

  function parseBodenReportIssuedAtTimestamp (issuedAt) {
    const match = String(issuedAt || '').match(
      /^(\d{2})\.(\d{2})\.(\d{4}),\s+(\d{2})[:.](\d{2})\s+(UTC|GZ|MEZ|MESZ)$/i
    )
    if (!match) {
      return null
    }

    const day = Number(match[1])
    const month = Number(match[2]) - 1
    const year = Number(match[3])
    const hour = Number(match[4])
    const minute = Number(match[5])
    const timezone = match[6].toUpperCase()
    const offsetHours = timezone === 'MEZ' ? 1 : timezone === 'MESZ' ? 2 : 0
    const localTimestamp = Date.UTC(year, month, day, hour, minute)
    const localDate = new Date(localTimestamp)
    if (
      localDate.getUTCDate() !== day ||
      localDate.getUTCMonth() !== month ||
      localDate.getUTCFullYear() !== year ||
      hour > 23 ||
      minute > 59
    ) {
      return null
    }

    return localTimestamp - offsetHours * HOUR_IN_MS
  }

  function isBodenReportStale (payload, staleAfterMs, now = Date.now()) {
    const issuedAt = parseBodenReportIssuedAtTimestamp(payload?.issuedAt)
    return issuedAt === null || now - issuedAt > staleAfterMs
  }

  function formatSeaReportAge (updatedAt) {
    const timestamp = Number(updatedAt)
    if (updatedAt == null || !Number.isFinite(timestamp) || timestamp <= 0) {
      return 'unbekannt'
    }
    const elapsedMinutes = Math.floor(
      Math.max(0, Date.now() - timestamp) / 60000
    )
    if (elapsedMinutes < 60) {
      return `vor ${elapsedMinutes} Min.`
    }
    const elapsedHours = Math.floor(elapsedMinutes / 60)
    if (elapsedHours < 48) {
      return `vor ${elapsedHours} Std.`
    }
    return `vor ${Math.floor(elapsedHours / 24)} Tagen`
  }

  function getCompactSeaReportStatusLabel (payload, status, isStale = false) {
    const prefix = {
      offline: 'Offline · ',
      stale: 'Aktualisierung nicht möglich · ',
      storageWarning: 'Offline-Speicherung nicht verfügbar · '
    }[status] || ''
    const stalePrefix = isStale ? 'VERALTET · ' : ''
    const issuedAt = payload.issuedAt
      .replace(/,\s*/, ' ')
      .replace(/(\b\d{2})\.(\d{2})(?=\s+(?:UTC|GZ|MEZ|MESZ)\b)/i, '$1:$2')
    return `${prefix}${stalePrefix}DWD: ${issuedAt} · Abruf: ${formatSeaReportAge(payload.updatedAt)}`
  }

  function getBodenReportStatusLabel (payload, status, config) {
    return getCompactSeaReportStatusLabel(
      payload,
      status,
      isBodenReportStale(payload, config.staleAfterMs)
    )
  }

  function getCachedBodenSeewetterReport (reportType) {
    const config = BODEN_SEEWETTER_REPORT_CONFIGS[reportType]
    try {
      const serializedPayload = localStorage.getItem(config.cacheKey)
      if (!serializedPayload) {
        return null
      }

      const payload = JSON.parse(serializedPayload)
      const isValidPayload = reportType === 'current'
        ? Array.isArray(payload?.areas) &&
          payload.areas.length > 0 &&
          typeof payload.weatherSituation === 'string' &&
          typeof payload.forecastTitle === 'string' &&
          payload.areas.every(area =>
            typeof area?.areaName === 'string' &&
            typeof area.group === 'string' &&
            Array.isArray(area.forecasts) &&
            area.forecasts.every(forecast =>
              typeof forecast?.day === 'string' &&
              typeof forecast.text === 'string'
            )
          )
        : Array.isArray(payload?.sections) &&
          payload.sections.length > 0 &&
          payload.sections.every(section =>
            typeof section?.heading === 'string' &&
            typeof section.text === 'string'
          )
      const updatedAt = Number(payload?.updatedAt)
      return isValidPayload &&
        parseBodenReportIssuedAtTimestamp(payload?.issuedAt) !== null &&
        Number.isFinite(updatedAt) &&
        updatedAt > 0
        ? payload
        : null
    } catch (error) {
      console.warn(`${config.label}: gespeicherter Stand ist ungültig.`, error)
      return null
    }
  }

  function setCachedBodenSeewetterReport (reportType, payload) {
    const config = BODEN_SEEWETTER_REPORT_CONFIGS[reportType]
    try {
      localStorage.setItem(config.cacheKey, JSON.stringify(payload))
      return true
    } catch (error) {
      console.warn(`${config.label} konnte nicht offline gespeichert werden.`, error)
      return false
    }
  }

  function renderBodenReportError (reportType, message) {
    const config = BODEN_SEEWETTER_REPORT_CONFIGS[reportType]
    const reportElement = document.getElementById(config.elementId)
    if (!reportElement) {
      return
    }

    reportElement.innerHTML = [
      `<p class="boden-seewetter-status" role="status">${escapeHtml(message)}</p>`,
      `<button class="boden-seewetter-retry" type="button" data-boden-report-retry="${reportType}">Erneut versuchen</button>`
    ].join('')
  }

  function renderBodenSeaTemperatures (text) {
    const input = text.trim()
    const pattern = /(Nordosten|Nordwesten|Südosten|Südwesten|Norden|Süden|Westen|Osten|Mitte)\s*:?\s*(-?\d+(?:[.,]\d+)?)(?:\s+bis\s+(-?\d+(?:[.,]\d+)?))?\s+Grad\b/iy
    const items = []
    let position = 0
    let punctuation = ''

    while (position < input.length) {
      pattern.lastIndex = position
      const match = pattern.exec(input)
      if (!match) {
        return escapeHtml(text)
      }

      const [, area, first, last] = match
      const range = last ? `${first}–${last}` : first
      const original = last ? `${first} bis ${last} Grad` : `${first} Grad`
      items.push(
        `<span class="boden-seewetter__temperature-item"><strong>${escapeHtml(area)}</strong> <span aria-hidden="true">${escapeHtml(range)}°</span><span class="boden-seewetter__temperature-original">${escapeHtml(original)}</span></span>`
      )
      position = pattern.lastIndex
      if (input.slice(position) === '.') {
        punctuation = '.'
        position += 1
      } else if (position < input.length) {
        const whitespace = input.slice(position).match(/^\s+/)
        if (!whitespace) {
          return escapeHtml(text)
        }
        position += whitespace[0].length
      }
    }

    return items.length ? items.join(' · ') + punctuation : escapeHtml(text)
  }

  function renderBodenMidtermForecast (text) {
    const markers = Array.from(text.matchAll(
      /(?:^|(?<=[.!?])\s+)(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\s*:(?=\s|$)/gi
    ))
    if (!markers.length || markers[0].index !== 0) {
      return `<p>${highlightBodenMidtermWind(escapeHtml(text))}</p>`
    }

    return markers.map((marker, index) => {
      const start = marker.index
      const end = markers[index + 1]?.index ?? text.length
      return `<p>${highlightBodenMidtermWind(escapeHtml(text.slice(start, end).trim()))}</p>`
    }).join('')
  }

  function renderBodenSeewetterReport (reportType, payload, status) {
    const config = BODEN_SEEWETTER_REPORT_CONFIGS[reportType]
    const reportElement = document.getElementById(config.elementId)
    if (!reportElement) {
      return
    }

    bodenSeewetterReportPayloads.set(reportType, payload)
    if (!payload) {
      renderBodenReportError(reportType, status)
      return
    }

    const statusMarkup = `<p class="boden-seewetter-status" role="status">${escapeHtml(
      getBodenReportStatusLabel(payload, status, config)
    )}</p>`
    const retryMarkup = status === 'stale'
      ? `<button class="boden-seewetter-retry" type="button" data-boden-report-retry="${reportType}">Erneut versuchen</button>`
      : ''

    if (reportType === 'current') {
      const previousView = captureSeaAreaView(reportElement)
      const areasMarkup = payload.areas.map(area => [
        `<section class="boden-seewetter-area" data-sea-area="${escapeHtml(area.areaName)}" aria-label="${escapeHtml(area.areaName)}">`,
        `<h4>${highlightSeewetterKeywords(escapeHtml(area.areaName))}</h4>`,
        area.forecasts.map(forecast =>
          `<p>${forecast.day ? `<strong>${highlightSeewetterKeywords(escapeHtml(forecast.day))}:</strong> ` : ''}${highlightSeewetterForecast(escapeHtml(forecast.text))}</p>`
        ).join(''),
        '</section>'
      ].join('')).join('')

      reportElement.innerHTML = [
        '<header class="boden-seewetter__report-header">',
        '<div class="page-switcher-heading">',
        '<h2>Seewetterbericht Nord- und Ostsee</h2>',
        '</div>',
        statusMarkup,
        retryMarkup,
        '</header>',
        '<section class="boden-seewetter__situation" aria-labelledby="bodenSeewetterSituationHeading">',
        '<h3 id="bodenSeewetterSituationHeading">Aktuelle Wetterlage</h3>',
        `<p>${highlightSeewetterKeywords(escapeHtml(payload.weatherSituation))}</p>`,
        '</section>',
        '<section class="boden-seewetter__forecasts" aria-labelledby="bodenSeewetterForecastHeading">',
        '<div class="boden-seewetter__forecast-heading">',
        `<h3 id="bodenSeewetterForecastHeading">${highlightSeewetterKeywords(escapeHtml(payload.forecastTitle))}</h3>`,
        '</div>',
        `<div class="boden-seewetter__area-list">${areasMarkup}</div>`,
        '</section>'
      ].join('')
      updatePageSwitcherLocation()

      setupSeaAreaFilter(
        reportElement,
        'boden-seewetter',
        payload,
        previousView,
        {
          groupBy: 'group',
          applyFilter: (element, state) => {
            element.querySelectorAll('[data-sea-area]').forEach(area => {
              area.hidden = state.excluded.includes(area.dataset.seaArea)
            })
          }
        }
      )
      return
    }

    let isMidtermForecast = false
    const sectionsMarkup = payload.sections.map(section => {
      const forecastHeading = /^Vorhersagen?\s+für\b/i.test(section.heading)
      const weekdayHeading = /^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag):?\s*$/i.test(section.heading)
      if (!weekdayHeading) {
        isMidtermForecast = forecastHeading
      }

      return [
        '<section class="boden-seewetter__midterm-section">',
        `<h3>${highlightSeewetterKeywords(escapeHtml(section.heading))}</h3>`,
        /^Meeresoberflächentemperaturen:?\s*$/i.test(section.heading)
          ? `<p>${renderBodenSeaTemperatures(section.text)}</p>`
          : forecastHeading
            ? renderBodenMidtermForecast(section.text)
            : isMidtermForecast && weekdayHeading
              ? `<p>${highlightBodenMidtermWind(escapeHtml(section.text))}</p>`
              : `<p>${highlightSeewetterKeywords(escapeHtml(section.text))}</p>`,
        '</section>'
      ].join('')
    }).join('')
    reportElement.innerHTML = [
      '<header class="boden-seewetter__report-header">',
      '<div class="page-switcher-heading">',
      '<h2>Mittelfrist-Seewetterbericht Nord- und Ostsee</h2>',
      '</div>',
      statusMarkup,
      retryMarkup,
      '</header>',
      `<div class="boden-seewetter__midterm-content">${sectionsMarkup}</div>`
    ].join('')
    updatePageSwitcherLocation()
  }

  function ensureBodenSeewetterReportContent (reportType, force = false) {
    const config = BODEN_SEEWETTER_REPORT_CONFIGS[reportType]
    const cachedPayload = getCachedBodenSeewetterReport(reportType)
    if (cachedPayload) {
      renderBodenSeewetterReport(
        reportType,
        cachedPayload,
        navigator.onLine ? 'cached' : 'offline'
      )
    }

    if (!navigator.onLine) {
      if (!cachedPayload) {
        renderBodenReportError(
          reportType,
          `Offline: kein gespeicherter ${config.label} verfügbar.`
        )
      }
      return Promise.resolve()
    }

    if (
      !force &&
      cachedPayload &&
      Date.now() - Number(cachedPayload.updatedAt) < config.refreshTtlMs
    ) {
      return Promise.resolve()
    }

    if (bodenSeewetterReportRequests.has(reportType)) {
      return bodenSeewetterReportRequests.get(reportType)
    }

    const request = (async () => {
      try {
        const response = await fetch(config.sourceUrl, { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(
            `${config.label} nicht erreichbar (HTTP ${response.status})`
          )
        }

        const payload = {
          ...config.parse(await response.text()),
          updatedAt: Date.now()
        }
        const wasCached = setCachedBodenSeewetterReport(reportType, payload)
        renderBodenSeewetterReport(
          reportType,
          payload,
          wasCached ? 'current' : 'storageWarning'
        )
      } catch (error) {
        console.warn(`${config.label} konnte nicht aktualisiert werden.`, error)
        const fallbackPayload = getCachedBodenSeewetterReport(reportType)
        if (fallbackPayload) {
          renderBodenSeewetterReport(reportType, fallbackPayload, 'stale')
        } else {
          renderBodenReportError(
            reportType,
            `${config.label} derzeit nicht verfügbar. Bitte erneut versuchen.`
          )
        }
      } finally {
        bodenSeewetterReportRequests.delete(reportType)
      }
    })()
    bodenSeewetterReportRequests.set(reportType, request)
    return request
  }

  function ensureBodenSeewetterPageContent (force = false) {
    return Promise.all([
      ensureBodenSeewetterReportContent('current', force),
      ensureBodenSeewetterReportContent('midterm', force)
    ])
  }

  document.getElementById('bodenSeewetterPage')?.addEventListener(
    'click',
    event => {
      const retryButton = event.target.closest('[data-boden-report-retry]')
      if (retryButton) {
        void ensureBodenSeewetterReportContent(
          retryButton.dataset.bodenReportRetry,
          true
        )
      }
    }
  )

  function getBerlinUtcOffsetHours (date) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Berlin',
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric'
    }).formatToParts(date)
    const getPart = type =>
      Number(parts.find(part => part.type === type)?.value)
    const berlinWallTimeAsUtc = Date.UTC(
      getPart('year'),
      getPart('month') - 1,
      getPart('day'),
      getPart('hour'),
      getPart('minute')
    )
    const utcMinute = Math.floor(date.getTime() / 60000) * 60000
    return Math.round((berlinWallTimeAsUtc - utcMinute) / HOUR_IN_MS)
  }

  function formatBodenLegendTimeHint (now = new Date()) {
    const offsetHours = getBerlinUtcOffsetHours(now)
    const zone = offsetHours === 2 ? 'MESZ' : 'MEZ'
    return `Karte UTC · jetzt ${zone}: 12\u00a0UTC = ${12 + offsetHours}\u00a0Uhr\u00a0${zone}`
  }

  const bodenFrontLegendElement = document.querySelector(
    '.boden-seewetter-front-legend'
  )

  function updateBodenLegendTimeHint () {
    const timeHintElement = bodenFrontLegendElement?.querySelector(
      '.boden-seewetter-front-legend__time'
    )
    if (timeHintElement) {
      timeHintElement.textContent = formatBodenLegendTimeHint()
    }
  }

  updateBodenLegendTimeHint()
  bodenFrontLegendElement?.addEventListener('toggle', () => {
    if (bodenFrontLegendElement.open) {
      updateBodenLegendTimeHint()
    }
  })
  bodenFrontLegendElement?.querySelector('summary')?.addEventListener(
    'click',
    () => {
      const filterToggle = getOpenSeaAreaFilterToggle()
      if (!bodenFrontLegendElement.open && filterToggle) {
        filterToggle.setAttribute('aria-expanded', 'false')
        document.getElementById(
          filterToggle.getAttribute('aria-controls')
        ).hidden = true
      }
    }
  )

  bodenFrontLegendElement?.addEventListener(
    'keydown',
    event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.preventDefault()
        event.stopPropagation()
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }
  )

  const upperAirLegendElement = document.querySelector('.upperair-legend')
  upperAirLegendElement?.querySelector('summary').addEventListener('pointerdown', event => {
    // Keep focus from horizontally scrolling the transformed carousel.
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
  })
  upperAirLegendElement?.addEventListener('keydown', event => {
    if (event.key === 'Escape' && upperAirLegendElement.open) {
      event.preventDefault()
      event.stopPropagation()
      upperAirLegendElement.open = false
      upperAirLegendElement.querySelector('summary').focus({ preventScroll: true })
    }
  })

  function getCachedRegionalSeaReport (config) {
    try {
      const cachedPayload = localStorage.getItem(
        `${REGIONAL_SEA_REPORT_CACHE_KEY_PREFIX}${config.key}`
      )
      if (!cachedPayload) {
        return null
      }

      const payload = JSON.parse(cachedPayload)
      return payload?.slots?.length && payload?.areas?.length ? payload : null
    } catch {
      return null
    }
  }

  function setCachedRegionalSeaReport (config, payload) {
    try {
      localStorage.setItem(
        `${REGIONAL_SEA_REPORT_CACHE_KEY_PREFIX}${config.key}`,
        JSON.stringify(payload)
      )
      return true
    } catch (error) {
      console.warn(
        `${config.label}-Zeitreihe konnte nicht offline gespeichert werden.`,
        error
      )
      return false
    }
  }

  function renderRegionalSeaReport (config, payload, status) {
    const reportElement = document.getElementById(
      `regionalSeaReport-${config.key}`
    )
    if (!reportElement) {
      return
    }

    if (activeSeaWeatherLegend?.report === reportElement) activeSeaWeatherLegend.close(false)
    const previousView = captureSeaAreaView(reportElement)
    const existingSituation = reportElement.querySelector(
      '.sea-region-report__situation'
    )
    let isWeatherSituationOpen = existingSituation
      ? existingSituation.open
      : !window.matchMedia('(max-width: 767px)').matches

    const playbackState = seaMapPlaybackStates.get(
      reportElement.closest('.sea-region-page')
    )
    if (
      playbackState?.active &&
      playbackState.weatherWasOpen === null &&
      payload
    ) {
      playbackState.weatherWasOpen = isWeatherSituationOpen
      isWeatherSituationOpen = false
    }

    regionalSeaReportPayloads.set(config.key, payload)
    if (!payload) {
      reportElement.innerHTML = `<p class="sea-region-report__status" aria-live="polite">${escapeHtml(
        status
      )}</p>`
      return
    }

    const tableMarkup = buildSeaTimeseriesOverlayMarkup(payload, {
      regionLabel: config.label,
      regionKey: config.key,
      includeWetterlage: false,
      includeStand: false,
      separateGustRow: true,
      currentSlotIndex: getCurrentStreckenwetterSlotIndex(payload),
      mapSlotMatches: getSeaReportMapSlotMatches(
        payload,
        config.mapForecastHours
      )
    })
    const weatherTextId = `seaRegionWeatherText-${escapeHtml(config.key)}`

    reportElement.innerHTML = [
      '<header class="sea-region-report__header">',
      '<div class="page-switcher-heading">',
      `<h2>${escapeHtml(payload.reportTitle)}</h2>`,
      '</div>',
      `<p class="sea-region-report__status" aria-live="polite">${escapeHtml(
        getSeaReportStatusLabel(payload, status)
      )}</p>`,
      `<details class="sea-region-report__situation" aria-label="Wetterlage"${isWeatherSituationOpen ? ' open' : ''}>`,
      '<summary>Wetterlage</summary>',
      `<p id="${weatherTextId}" class="sea-region-report__situation-text">`,
      `${highlightSeewetterKeywords(
        escapeHtml(payload.weatherSituation)
      )}</p>`,
      `<button class="sea-region-report__more" type="button" aria-expanded="false" aria-controls="${weatherTextId}" hidden>Weiterlesen</button>`,
      '</details>',
      `<h3 class="sea-region-report__period">Vorhersagen von ${escapeHtml(
        payload.forecastPeriod
      )} UTC</h3>`,
      '<div class="sea-timeseries-controls"></div>',
      '</header>',
      `<section class="sea-region-report__timeseries" aria-label="${escapeHtml(
        config.label
      )}-Zeitreihe">${tableMarkup}<span class="sea-report__scroll-hint sea-region-report__scroll-hint" aria-hidden="true" hidden>Weitere Zeiten →</span></section>`
    ].join('')
    updatePageSwitcherLocation()
    setupSeaWeatherLegend(reportElement, config.key)
    setupSeaAreaFilter(reportElement, config.key, payload, previousView, { groups: config.areaGroups })
    setupSeaRegionWeatherText(reportElement)
    setupSeaTimeseriesScrolling(reportElement)
  }

  function updateSeaTimeseriesScrollHint (reportElement) {
    const wrap = reportElement.querySelector(
      '.nordatlantik-report__timeseries .ostsee-ts-wrap, .sea-region-report__timeseries .ostsee-ts-wrap'
    )
    const hint = reportElement.querySelector(
      '.sea-report__scroll-hint'
    )
    if (!wrap || !hint) {
      return
    }

    if (wrap.scrollLeft > 1) {
      reportElement.dataset.timeseriesScrollHintDismissed = 'true'
    }
    hint.hidden =
      wrap.scrollWidth <= wrap.clientWidth + 1 ||
      reportElement.dataset.timeseriesScrollHintDismissed === 'true'
  }

  function setupSeaTimeseriesScrolling (reportElement) {
    const wrap = reportElement.querySelector(
      '.nordatlantik-report__timeseries .ostsee-ts-wrap, .sea-region-report__timeseries .ostsee-ts-wrap'
    )
    if (!wrap) {
      return
    }
    let scrollLeft
    function syncHeader () {
      const nextScrollLeft = Math.max(0, wrap.scrollLeft)
      if (nextScrollLeft === scrollLeft) return
      scrollLeft = nextScrollLeft
      wrap.style.setProperty('--sea-timeseries-scroll-left', `${scrollLeft}px`)
    }
    wrap.addEventListener('scroll', () => {
      syncHeader()
      if (wrap.scrollLeft > 1) updateSeaTimeseriesScrollHint(reportElement)
    }, { passive: true })
    syncHeader()
    updateSeaTimeseriesScrollHint(reportElement)
  }

  function setupSeaRegionWeatherText (reportElement) {
    const situation = reportElement.querySelector(
      '.sea-region-report__situation'
    )
    const text = situation?.querySelector('.sea-region-report__situation-text')
    const button = situation?.querySelector('.sea-region-report__more')
    if (!situation || !text || !button) {
      return
    }

    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true'
      button.setAttribute('aria-expanded', String(!expanded))
      button.textContent = expanded ? 'Weiterlesen' : 'Weniger anzeigen'
      updateSeaRegionWeatherText(reportElement)
      positionSeaAreaFilter(reportElement)
      if (activeSeaWeatherLegend?.report === reportElement) activeSeaWeatherLegend.layout()
    })
    setupSeaRegionWeatherSwipe(button)
    updateSeaRegionWeatherText(reportElement)
  }

  function setupSeaRegionWeatherSwipe (button) {
    const dragStartDistance = 6
    const swipeDistance = 36
    let startTouch = null
    const movement = touch => ({
      up: startTouch.clientY - touch.clientY,
      across: Math.abs(touch.clientX - startTouch.clientX)
    })

    button.addEventListener('touchstart', event => {
      startTouch = event.touches.length === 1 &&
        button.getAttribute('aria-expanded') === 'false'
        ? event.touches[0]
        : null
    }, { passive: true })

    button.addEventListener('touchmove', event => {
      if (!startTouch) return
      if (event.touches.length !== 1 || !event.cancelable) {
        startTouch = null
        return
      }
      const { up, across } = movement(event.touches[0])
      if (Math.max(Math.abs(up), across) < dragStartDistance) return
      if (up <= across) {
        startTouch = null
        return
      }
      event.preventDefault()
    }, { passive: false })

    button.addEventListener('touchend', event => {
      if (!startTouch) return
      const { up, across } = movement(event.changedTouches[0])
      startTouch = null
      if (
        event.touches.length === 0 &&
        event.cancelable &&
        up >= swipeDistance &&
        up > across &&
        !button.hidden &&
        button.getAttribute('aria-expanded') === 'false'
      ) {
        event.preventDefault()
        button.click()
      }
    }, { passive: false })

    button.addEventListener('touchcancel', () => {
      startTouch = null
    }, { passive: true })
  }

  function updateSeaRegionWeatherText (reportElement) {
    const situation = reportElement.querySelector(
      '.sea-region-report__situation'
    )
    const text = situation?.querySelector('.sea-region-report__situation-text')
    const button = situation?.querySelector('.sea-region-report__more')
    if (!situation || !text || !button) {
      return
    }

    const portraitMobile = window.matchMedia(
      '(max-width: 767px) and (orientation: portrait)'
    ).matches
    const expanded = button.getAttribute('aria-expanded') === 'true'
    if (!portraitMobile || !situation.open) {
      button.setAttribute('aria-expanded', 'false')
      button.textContent = 'Weiterlesen'
      button.hidden = true
      text.classList.remove('is-collapsed')
      text.style.removeProperty('--sea-region-weather-preview-height')
      return
    }

    text.classList.remove('is-collapsed')
    text.style.removeProperty('--sea-region-weather-preview-height')
    const lineHeight = Number.parseFloat(
      window.getComputedStyle(text).lineHeight
    )
    const maxHeight = lineHeight * 8
    const needsExpansion = text.scrollHeight > maxHeight + 1
    button.hidden = !needsExpansion
    if (!needsExpansion) {
      button.setAttribute('aria-expanded', 'false')
      button.textContent = 'Weiterlesen'
      return
    }
    if (expanded) {
      return
    }

    text.classList.add('is-collapsed')
    let previewLines = 8
    text.style.setProperty(
      '--sea-region-weather-preview-height',
      `${lineHeight * previewLines}px`
    )
    const timeseries = reportElement.querySelector(
      '.sea-region-report__timeseries'
    )
    while (
      timeseries &&
      previewLines > 4 &&
      timeseries.getBoundingClientRect().height < 32
    ) {
      previewLines -= 1
      text.style.setProperty(
        '--sea-region-weather-preview-height',
        `${lineHeight * previewLines}px`
      )
    }
  }

  function resetSeaRegionWeatherText (reportElement) {
    const text = reportElement.querySelector(
      '.sea-region-report__situation-text'
    )
    const button = reportElement.querySelector('.sea-region-report__more')
    if (!text || !button) {
      return
    }

    text.classList.remove('is-collapsed')
    text.style.removeProperty('--sea-region-weather-preview-height')
    button.setAttribute('aria-expanded', 'false')
    button.textContent = 'Weiterlesen'
    updateSeaRegionWeatherText(reportElement)
  }

  function updateRegionalSeaReportCurrentTimeColumn (config) {
    const reportElement = document.getElementById(
      `regionalSeaReport-${config.key}`
    )
    const payload = regionalSeaReportPayloads.get(config.key)
    updateSeaReportCurrentTimeColumn(
      reportElement,
      payload,
      '.sea-region-report__timeseries .ostsee-ts-table'
    )
  }

  function ensureRegionalSeaReportContent (config, force = false) {
    const cachedPayload = getCachedRegionalSeaReport(config)
    if (cachedPayload) {
      renderRegionalSeaReport(
        config,
        cachedPayload,
        navigator.onLine ? 'cached' : 'offline'
      )
    }

    if (!navigator.onLine) {
      if (!cachedPayload) {
        renderRegionalSeaReport(
          config,
          null,
          `Offline: Keine gespeicherte ${config.label}-Zeitreihe verfügbar.`
        )
      }
      return Promise.resolve()
    }

    if (
      !force &&
      cachedPayload &&
      Date.now() - Number(cachedPayload.updatedAt) <
        REGIONAL_SEA_REPORT_REFRESH_TTL_MS
    ) {
      return Promise.resolve()
    }

    if (regionalSeaReportRequests.has(config.key)) {
      return regionalSeaReportRequests.get(config.key)
    }

    const request = (async () => {
      try {
        const response = await fetch(config.sourceUrl, {
          cache: 'no-store'
        })
        if (!response.ok) {
          throw new Error(
            `DWD-${config.label}-Zeitreihe nicht erreichbar (HTTP ${response.status})`
          )
        }

        const report = parseRegionalSeaForecastFromHtml(
          await response.text(),
          config
        )
        const payload = {
          ...report,
          updatedAt: Date.now()
        }
        const wasCached = setCachedRegionalSeaReport(config, payload)
        renderRegionalSeaReport(
          config,
          payload,
          wasCached ? 'current' : 'storageWarning'
        )
      } catch (error) {
        console.warn(
          `DWD-${config.label}-Zeitreihe konnte nicht aktualisiert werden.`,
          error
        )
        const fallbackPayload = getCachedRegionalSeaReport(config)
        renderRegionalSeaReport(
          config,
          fallbackPayload,
          fallbackPayload
            ? navigator.onLine
              ? 'stale'
              : 'offline'
            : `${config.label}-Zeitreihe derzeit nicht verfügbar. Bitte später erneut versuchen.`
        )
      } finally {
        regionalSeaReportRequests.delete(config.key)
      }
    })()
    regionalSeaReportRequests.set(config.key, request)
    return request
  }

  async function ensureSeaTimeseriesOverlayContent (config) {
    const cachedPayload = getCachedSeaTimeseriesPayload(config.key)
    const cachedUpdatedAt = getCachedSeaTimeseriesUpdatedAt(config.key)
    const isCacheFresh =
      cachedPayload &&
      cachedUpdatedAt &&
      Date.now() - cachedUpdatedAt <= OSTSEE_TS_CACHE_TTL_MS
    const wetterlageRefreshPromise = navigator.onLine
      ? refreshWetterlageCacheIfNeeded({ regionKey: config.key }).catch(
          () => null
        )
      : Promise.resolve(null)

    const rerenderCachedTimeseries = () => {
      const latestPayload = getCachedSeaTimeseriesPayload(config.key)
      if (!latestPayload || !isLightboxOpen) {
        return
      }

      const currentImageElement = getCurrentLightboxImageElement()
      const activeConfig =
        getSeaTimeseriesConfigForImageElement(currentImageElement)
      if (!activeConfig || activeConfig.key !== config.key) {
        return
      }

      renderWetterlageOverlay(
        buildSeaTimeseriesOverlayMarkup(latestPayload, {
          regionLabel: config.label,
          regionKey: config.key
        }),
        {
          visible: true,
          useRawMarkup: true,
          mode: 'ostsee-timeseries'
        }
      )
    }

    if (cachedPayload) {
      renderWetterlageOverlay(
        buildSeaTimeseriesOverlayMarkup(cachedPayload, {
          regionLabel: config.label,
          regionKey: config.key
        }),
        {
          visible: true,
          useRawMarkup: true,
          mode: 'ostsee-timeseries'
        }
      )
    } else {
      renderWetterlageOverlay(config.loadingLabel, {
        visible: true,
        mode: 'ostsee-timeseries'
      })
    }

    if (!navigator.onLine || isCacheFresh) {
      await wetterlageRefreshPromise
      rerenderCachedTimeseries()

      if (!cachedPayload && !navigator.onLine) {
        renderWetterlageOverlay(config.offlineLabel, {
          visible: true,
          mode: 'ostsee-timeseries'
        })
      }
      return
    }

    try {
      const freshPayload = await fetchSeaTimeseriesPayload(config)
      setCachedSeaTimeseriesPayload(config.key, freshPayload)

      if (!isLightboxOpen) {
        return
      }

      const currentImageElement = getCurrentLightboxImageElement()
      const activeConfig =
        getSeaTimeseriesConfigForImageElement(currentImageElement)
      if (!activeConfig || activeConfig.key !== config.key) {
        return
      }

      renderWetterlageOverlay(
        buildSeaTimeseriesOverlayMarkup(freshPayload, {
          regionLabel: config.label,
          regionKey: config.key
        }),
        {
          visible: true,
          useRawMarkup: true,
          mode: 'ostsee-timeseries'
        }
      )

      await wetterlageRefreshPromise
      rerenderCachedTimeseries()
    } catch {
      if (!cachedPayload) {
        renderWetterlageOverlay(config.unavailableLabel, {
          visible: true,
          mode: 'ostsee-timeseries'
        })
      }
    }
  }

  const WETTERLAGE_WEEKDAY_REGEX =
    /\b(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/gi

  const WETTERLAGE_SEA_AREAS = [
    'Südwestliche Nordsee',
    'Deutsche Bucht',
    'Nordsee',
    'Ostsee',
    'Fischer',
    'Skagerrak',
    'Kattegat',
    'Belte und Sund',
    'Westliche Ostsee',
    'Südliche Ostsee',
    'Südöstliche Ostsee'
  ]

  const WETTERLAGE_SEA_AREA_REGEX = new RegExp(
    WETTERLAGE_SEA_AREAS.slice()
      .sort((left, right) => right.length - left.length)
      .map(escapeRegExp)
      .join('|'),
    'gi'
  )
  const WETTERLAGE_STRONG_WIND_REGEX =
    /(^|[^\p{L}])(Starkwind[\p{L}-]*|stark(?:er|e|en|em|es)?\s+Wind(?:e|en|es)?)(?=$|[^\p{L}])/giu
  const WETTERLAGE_STORM_WIND_REGEX =
    /(^|[^\p{L}])((?:Sturm(?:s|e|en|wind|böe|böen|boe|boeen|stärke|warnung|tief(?:s|es|en)?|zyklone(?:n)?)?|stürm[\p{L}-]*|Orkan[\p{L}-]*))(?=$|[^\p{L}])/giu
  const WETTERLAGE_THUNDERSTORM_REGEX =
    /(^|[^\p{L}])(Gewitter[\p{L}-]*)(?=$|[^\p{L}])/giu
  const WETTERLAGE_BEAUFORT_MENTION_REGEX =
    /\b(1[0-2]|[0-9])(?=(?:\s*(?:bis|oder|[-–])\s*(?:1[0-2]|[0-9]))?\s*(?:Bft|Beaufort)\b)|(?<![\p{L}\p{N}_])((?:Wind(?:e|en)?|Böen?)\s+(?:von\s+)?)(1[0-2]|[0-9])(?!\d)(?:\s*(bis|oder|[-–])\s*(1[0-2]|[0-9])(?!\d))?|(?<![\p{L}\p{N}_])(?:Bft|Beaufort)\s+(1[0-2]|[0-9])(?!\d)/giu

  function highlightWindSeverityTerms (escapedLine) {
    return escapedLine
      .replace(
        WETTERLAGE_STRONG_WIND_REGEX,
        '$1<span class="weatherlage-wind-severity weatherlage-wind-severity--strong">$2</span>'
      )
      .replace(
        WETTERLAGE_STORM_WIND_REGEX,
        '$1<span class="weatherlage-wind-severity weatherlage-wind-severity--storm">$2</span>'
      )
      .replace(
        WETTERLAGE_THUNDERSTORM_REGEX,
        '$1<span class="weatherlage-thunderstorm">$2</span>'
      )
  }

  function highlightBeaufortValue (value) {
    const severity = value >= 8 ? 'storm' : value >= 6 ? 'strong' : null
    return severity
      ? `<span class="weatherlage-bft weatherlage-bft--${severity}">${value}</span>`
      : String(value)
  }

  function highlightBeaufortMentions (escapedText) {
    const withKnotsWind = escapedText.replace(
      /(?<![\p{L}\p{N}_])((?:Nord(?:ost|west)?|Süd(?:ost|west)?|Ost|West)\s+)(1[0-2]|[0-9])(?=\s*\(\s*\d+\s*kn\b)/giu,
      (_match, direction, value) => direction + highlightBeaufortValue(Number(value))
    )

    return withKnotsWind.replace(
      WETTERLAGE_BEAUFORT_MENTION_REGEX,
      (match, explicitValue, windPrefix, firstValue, separator, lastValue, unitBeforeValue, offset, text) => {
        if (explicitValue !== undefined) {
          return highlightBeaufortValue(Number(explicitValue))
        }
        if (unitBeforeValue !== undefined) {
          return match.replace(
            /\b(?:1[0-2]|[0-9])\b/g,
            value => highlightBeaufortValue(Number(value))
          )
        }

        const remaining = text.slice(offset + match.length)
        if (
          /^[.,]\d/.test(remaining) ||
          /^\s*(?:bis|oder|[-–])\s*\d/i.test(remaining) ||
          !/^(?:\s*(?:Bft|Beaufort)\b|\s*[,;:.!?]|\s+(?:und|sowie)\b|\s*$)/i.test(remaining)
        ) {
          return match
        }

        return match.replace(
          /\b(?:1[0-2]|[0-9])\b/g,
          value => highlightBeaufortValue(Number(value))
        )
      }
    )
  }

  function highlightSeewetterKeywords (escapedLine) {
    return highlightSeewetterStructure(highlightBeaufortMentions(escapedLine))
  }

  function highlightSeewetterStructure (escapedLine) {
    const highlightedLine = escapedLine
      .replace(
        WETTERLAGE_WEEKDAY_REGEX,
        '<span class="weatherlage-weekday">$1</span>'
      )
      .replace(
        WETTERLAGE_SEA_AREA_REGEX,
        '<span class="weatherlage-sea-area">$&</span>'
      )
    return highlightWindSeverityTerms(highlightedLine)
  }

  function highlightBodenMidtermWind (escapedText) {
    const boundary = escapedText.search(
      /\b(?:Wassertemperatur(?:en)?|Meeresoberflächentemperatur(?:en)?|Lufttemperatur(?:en)?|Temperatur(?:en)?|Seegang|Wellenhöhe(?:n)?|Wellen|Sicht|Wetter|Luftdruck|Niederschlag|Uhrzeit|Stand)\b/iu
    )
    const windText = boundary < 0 ? escapedText : escapedText.slice(0, boundary)
    const remaining = boundary < 0 ? '' : escapedText.slice(boundary)
    const highlightedWind = windText.replace(
      /(?<![\p{L}\p{N}_.,:])(?<!\bam\s+)(1[0-2]|[0-9])(?!\d)(?:\s*(?:bis|oder|[-–])\s*(1[0-2]|[0-9])(?!\d))?/gu,
      (match, firstValue, lastValue, offset, text) => {
        const tail = text.slice(offset + match.length)
        if (
          /^[.,:]\d/.test(tail) ||
          /^\s*(?:bis|oder|[-–])\s*\d/i.test(tail) ||
          !/^(?:\s*(?:Bft|Beaufort)\b|\s*[,;:.!?]|\s+(?:und|sowie)\b|\s*$)/i.test(tail)
        ) {
          return match
        }
        return match.replace(
          /\b(?:1[0-2]|[0-9])\b/g,
          value => highlightBeaufortValue(Number(value))
        )
      }
    )
    return highlightSeewetterKeywords(highlightedWind) +
      highlightSeewetterStructure(remaining)
  }

  function highlightSeewetterForecast (escapedText) {
    const withWindValues = escapedText.replace(
      /(?<![\p{L}])Wind\s*:\s*[\s\S]*?(?=\.(?!\d)|\b(?:Sicht(?:\s*\/\s*Wetter)?|Wetter|Seegang|Wassertemperaturen?|Meeresoberflächentemperaturen?|Temperaturen?|Stand)\b|$)/giu,
      section => section.replace(
        /(?<![\p{L}\p{N}.,:])(1[0-2]|[0-9])(?!\d)(?:\s*(?:bis|oder|[-–])\s*(1[0-2]|[0-9])(?!\d))?/gu,
        (match, firstValue, lastValue, offset, text) => {
          const remaining = text.slice(offset + match.length)
          if (
            /^[.,:]\d/.test(remaining) ||
            /^\s*(?:bis|oder|[-–])\s*\d/i.test(remaining) ||
            !/^(?:\s*(?:Bft|Beaufort)\b|\s*[,;:.!?]|\s+(?:und|sowie)\b|\s*$)/i.test(remaining)
          ) {
            return match
          }
          return match.replace(
            /\b(?:1[0-2]|[0-9])\b/g,
            value => highlightBeaufortValue(Number(value))
          )
        }
      )
    )
    return highlightSeewetterKeywords(withWindValues)
  }

  function highlightBeaufortInWindLine (lineText) {
    const chunks = lineText.split(/(\b(?:1[0-2]|[0-9])\b)/g)

    return chunks
      .map(chunk => {
        if (!/^\d+$/.test(chunk)) {
          return escapeHtml(chunk)
        }

        return highlightBeaufortValue(Number(chunk))
      })
      .join('')
  }

  function buildWetterlageOverlayMarkup (message) {
    const normalizedMessage = normalizeWetterlageText(message)
    if (!normalizedMessage) {
      return ''
    }

    const standMatch = normalizedMessage.match(/\n\s*Stand:\s*([^\n]+)\s*$/i)
    const standText = standMatch?.[1] || ''
    const textBody = standMatch
      ? normalizedMessage.slice(0, standMatch.index).trimEnd()
      : normalizedMessage

    const textLines = textBody.split('\n')
    const weatherlageTitleIndex = textLines.findIndex(line =>
      /^(Aktuelle\s+)?Wetterlage(?:\s+und\s+-?entwicklung)?\s*:?\s*$/i.test(
        line.trim()
      )
    )
    const forecastTitleIndex = textLines.findIndex(
      (line, index) =>
        index > weatherlageTitleIndex &&
        /^Vorhersage(?:\s+f[uü]r.*)?\s*:?\s*$/i.test(line.trim())
    )

    const hasCompactWeatherlageTitle =
      weatherlageTitleIndex >= 0 &&
      /Wetterlage\s+und\s+-?entwicklung/i.test(
        textLines[weatherlageTitleIndex]
      )

    if (hasCompactWeatherlageTitle) {
      const weatherlageEndIndex =
        forecastTitleIndex >= 0 ? forecastTitleIndex : textLines.length
      const compactWeatherlageText = textLines
        .slice(weatherlageTitleIndex + 1, weatherlageEndIndex)
        .map(line => line.trim())
        .filter(Boolean)
        .join(' ')

      textLines.splice(
        weatherlageTitleIndex,
        weatherlageEndIndex - weatherlageTitleIndex,
        [textLines[weatherlageTitleIndex].trim(), compactWeatherlageText]
          .filter(Boolean)
          .join(' ')
      )
    }

    const renderedLines = textLines
      .map((line, index, lines) => {
        const trimmedLine = line.trim()
        if (!trimmedLine) {
          let lookaheadIndex = index + 1
          while (
            lookaheadIndex < lines.length &&
            !String(lines[lookaheadIndex]).trim()
          ) {
            lookaheadIndex += 1
          }

          const nextContentLine = lines[lookaheadIndex] || ''
          if (/^Sicht\s*\/\s*Wetter\s*:/i.test(nextContentLine.trim())) {
            return null
          }

          return ''
        }

        const compactWeatherlageMatch = trimmedLine.match(
          /^((?:Aktuelle\s+)?Wetterlage(?:\s+und\s+-?entwicklung)?)\s*:\s*(.+)$/i
        )
        if (compactWeatherlageMatch) {
          return `<span class="weatherlage-section-title">${escapeHtml(
            compactWeatherlageMatch[1]
          )}:</span> ${highlightSeewetterKeywords(
            escapeHtml(compactWeatherlageMatch[2])
          )}`
        }

        if (
          /^(Aktuelle\s+)?Wetterlage(?:\s+und\s+-?entwicklung)?\s*:?\s*$/i.test(
            trimmedLine
          )
        ) {
          return `<span class="weatherlage-section-title">${escapeHtml(
            trimmedLine
          )}</span>`
        }

        if (/^Vorhersage(?:\s+f[uü]r.*)?\s*:?\s*$/i.test(trimmedLine)) {
          return `<span class="weatherlage-section-title">${escapeHtml(
            trimmedLine
          )}</span>`
        }

        if (/^Wind\s*:/i.test(trimmedLine)) {
          return `<span class="weatherlage-wind-line">${highlightSeewetterKeywords(
            highlightBeaufortInWindLine(line)
          )}</span>`
        }

        return highlightSeewetterKeywords(escapeHtml(line))
      })
      .filter(line => line !== null)
      .join('\n')

    if (!standText) {
      return renderedLines
    }

    return `<span class="weatherlage-stand">Stand: ${escapeHtml(
      standText
    )}</span>\n${renderedLines}`
  }

  function setOstseeTimeseriesToggleState (isCollapsed) {
    const shellElement =
      lightboxWeatherlageElement?.querySelector('.ostsee-ts-shell')
    const toggleButton = shellElement?.querySelector('.ostsee-ts-toggle')

    if (!shellElement) {
      return false
    }

    shellElement.classList.toggle('is-collapsed', isCollapsed)
    lightboxWeatherlageElement?.classList.toggle('is-collapsed', isCollapsed)

    if (toggleButton) {
      toggleButton.setAttribute('aria-expanded', String(!isCollapsed))
      toggleButton.textContent = isCollapsed
        ? 'Zeitreihe öffnen'
        : 'Zeitreihe schließen'
    }

    return isCollapsed
  }

  function renderWetterlageOverlay (
    message,
    { visible = false, useRawMarkup = false, mode = 'default' } = {}
  ) {
    if (!lightboxWeatherlageElement) {
      return
    }

    if (!visible) {
      lightboxWeatherlageElement.classList.add('is-hidden')
      lightboxWeatherlageElement.classList.remove('ostsee-timeseries')
      lightboxWeatherlageElement.classList.remove('is-collapsed')
      lightboxWeatherlageElement.textContent = ''
      return
    }

    const isOstseeTimeseries = mode === 'ostsee-timeseries'
    const shouldStartCollapsed = true

    lightboxWeatherlageElement.classList.toggle(
      'ostsee-timeseries',
      isOstseeTimeseries
    )

    const renderedContent = useRawMarkup
      ? message || ''
      : buildWetterlageOverlayMarkup(message || '')

    lightboxWeatherlageElement.innerHTML = isOstseeTimeseries
      ? `<div class="ostsee-ts-shell">
          <button
            class="ostsee-ts-toggle"
            type="button"
            aria-expanded="false"
          >Zeitreihe öffnen</button>
          <div class="ostsee-ts-content">${renderedContent}</div>
        </div>`
      : renderedContent

    if (isOstseeTimeseries) {
      setOstseeTimeseriesToggleState(shouldStartCollapsed)
    } else {
      lightboxWeatherlageElement.classList.remove('is-collapsed')
    }

    lightboxWeatherlageElement.classList.remove('is-hidden')
  }

  function normalizeWetterlageText (text) {
    if (!text) {
      return ''
    }

    return text
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  function extractTextBlockBetweenHeadings (text, startPattern, endPattern) {
    if (!text) {
      return ''
    }

    const startMatch = text.match(startPattern)
    if (!startMatch || typeof startMatch.index !== 'number') {
      return ''
    }

    const blockStartIndex = startMatch.index
    const textAfterStart = text.slice(blockStartIndex)
    const endMatch = textAfterStart.match(endPattern)
    const blockEndIndex =
      endMatch && typeof endMatch.index === 'number'
        ? blockStartIndex + endMatch.index
        : text.length

    return normalizeWetterlageText(text.slice(blockStartIndex, blockEndIndex))
  }

  function extractWetterlageSection (rawText) {
    const normalizedText = normalizeWetterlageText(rawText)

    const fullForecastBlock = extractTextBlockBetweenHeadings(
      normalizedText,
      /(Aktuelle\s+Wetterlage|Wetterlage)\s*:?/i,
      /\n\s*(?:Deutscher\s+Wetterdienst|Copyright|\$\$|\=)/i
    )
    if (fullForecastBlock) {
      return fullForecastBlock
    }

    const fallbackMatch = normalizedText.match(
      /Wetter-\s*und\s*Warnlage\s*:?\s*([\s\S]*?)(?:\n\s*GEWITTER\b|\n\s*Deutscher\s+Wetterdienst\b|$)/i
    )
    if (fallbackMatch?.[1]) {
      return normalizeWetterlageText(fallbackMatch[1])
    }

    return ''
  }

  function extractSeewetterberichtSection (rawHtml) {
    if (!rawHtml) {
      return ''
    }

    const parsedDocument = new DOMParser().parseFromString(rawHtml, 'text/html')
    const pageText = normalizeWetterlageText(
      parsedDocument.body?.textContent || ''
    )

    const fullSection = extractTextBlockBetweenHeadings(
      pageText,
      /Seewetterbericht\s+für\s+Nord-\s*und\s*Ostsee[\s\S]*?Aktuelle\s+Wetterlage/i,
      /\n\s*(?:Ergänzende\s+Informationen|Verwandte\s+Leistungen|INHALTSVERZEICHNIS)\b/i
    )
    if (fullSection) {
      return fullSection
    }

    const compactSection = extractTextBlockBetweenHeadings(
      pageText,
      /Aktuelle\s+Wetterlage/i,
      /\n\s*(?:Ergänzende\s+Informationen|Verwandte\s+Leistungen|INHALTSVERZEICHNIS)\b/i
    )
    if (compactSection) {
      return compactSection
    }

    return ''
  }

  function extractRegionalWetterlageSection (rawHtml) {
    if (!rawHtml) {
      return ''
    }

    const parsedDocument = new DOMParser().parseFromString(rawHtml, 'text/html')
    const pageText = normalizeWetterlageText(
      parsedDocument.body?.textContent || ''
    )
    return extractTextBlockBetweenHeadings(
      pageText,
      /Wetterlage\s+und\s+-?entwicklung\s*:/i,
      /\n\s*(?:Vorhersagen\s+von|Ergänzende\s+Informationen|Verwandte\s+Leistungen|INHALTSVERZEICHNIS)\b/i
    )
  }

  async function fetchWetterlageFromFeed () {
    const textResponse = await fetch(DWD_MARITIME_FORECAST_URL, {
      cache: 'no-cache'
    })
    if (!textResponse.ok) {
      throw new Error('Wetterlage-Feed nicht erreichbar')
    }

    const textBuffer = await textResponse.arrayBuffer()
    const decodedText = new TextDecoder('latin1').decode(textBuffer)
    const weatherlageText = extractWetterlageSection(decodedText)
    if (!weatherlageText) {
      throw new Error('Abschnitt Wetterlage konnte nicht extrahiert werden')
    }

    return {
      text: weatherlageText,
      sourceUrl: DWD_MARITIME_FORECAST_URL
    }
  }

  async function fetchWetterlageFromSeewetterbericht () {
    const response = await fetch(DWD_SEEWETTERBERICHT_URL, {
      cache: 'no-cache'
    })
    if (!response.ok) {
      throw new Error('Seewetterbericht nicht erreichbar')
    }

    const htmlText = await response.text()
    const weatherlageText = extractSeewetterberichtSection(htmlText)
    if (!weatherlageText) {
      throw new Error('Seewetterbericht konnte nicht extrahiert werden')
    }

    return {
      text: weatherlageText,
      sourceUrl: DWD_SEEWETTERBERICHT_URL
    }
  }

  async function fetchWetterlageFromRegionalPage (regionKey) {
    const regionalUrl =
      regionKey === 'nordsee' ? DWD_NORDSEE_3DAY_URL : DWD_OSTSEE_3DAY_URL
    const regionLabel = regionKey === 'nordsee' ? 'Nordsee' : 'Ostsee'
    const response = await fetch(regionalUrl, {
      cache: 'no-cache'
    })
    if (!response.ok) {
      throw new Error(`${regionLabel}-Wetterlage nicht erreichbar`)
    }

    const htmlText = await response.text()
    const weatherlageText = extractRegionalWetterlageSection(htmlText)
    if (!weatherlageText) {
      throw new Error(`${regionLabel}-Wetterlage nicht gefunden`)
    }

    return {
      text: weatherlageText,
      sourceUrl: regionalUrl
    }
  }

  async function fetchRelevantWetterlage (regionKey) {
    if (regionKey) {
      try {
        return await fetchWetterlageFromRegionalPage(regionKey)
      } catch {
        return fetchWetterlageFromFeed()
      }
    }

    try {
      return await fetchWetterlageFromSeewetterbericht()
    } catch {
      return fetchWetterlageFromFeed()
    }
  }

  async function refreshWetterlageCacheIfNeeded ({
    force = false,
    regionKey
  } = {}) {
    if (!navigator.onLine) {
      return null
    }

    const activeSeewetterCycleId = getActiveSeewetterCycleId()
    const cachedRunId = getCachedWetterlageRun(regionKey)
    const cachedText = getCachedWetterlageText(regionKey)

    if (!force && cachedText && activeSeewetterCycleId === cachedRunId) {
      return null
    }

    const payload = await fetchRelevantWetterlage(regionKey)
    const cachePayload = {
      text: payload.text,
      modelRunId: activeSeewetterCycleId,
      sourceUrl: payload.sourceUrl,
      updatedAt: Date.now()
    }
    setCachedWetterlagePayload(cachePayload, regionKey)

    return cachePayload
  }

  async function preloadWetterlageInBackground () {
    if (!navigator.onLine) {
      return
    }

    try {
      await refreshWetterlageCacheIfNeeded()
    } catch {
      // Preload errors are non-blocking. Overlay fetch handles user-facing fallbacks.
    }
  }

  async function preloadRegionalSeaMapsInBackground () {
    if (!navigator.onLine) {
      return
    }

    const windowId = getActiveSeegangRefreshWindowId()
    if (!windowId || getLastRegionalSeaMapPrefetchWindow() === windowId) {
      return
    }
    if (regionalSeaMapPrefetchRequest) {
      return regionalSeaMapPrefetchRequest
    }

    const mapImages = REGIONAL_SEA_REPORT_CONFIGS.flatMap(config =>
      getPageImages(config.pageIndex)
    )
    const expectedMapCount = REGIONAL_SEA_REPORT_CONFIGS.reduce(
      (count, config) => count + config.mapForecastHours.length,
      0
    )
    if (mapImages.length !== expectedMapCount) {
      console.warn(
        `Regionale Seegangskarten unvollständig: ${mapImages.length} statt ${expectedMapCount} gefunden.`
      )
      return
    }

    const request = (async () => {
      const results = await Promise.allSettled(
        mapImages.map(async imageElement => {
          const baseUrl = IMAGE_BASE_URLS[imageElement.dataset.base]
          const imagePath = imageElement.dataset.path
          if (!baseUrl || !imagePath) {
            throw new Error('Regionale Seegangskarte ohne gültige Quelle.')
          }

          const imageUrl = new URL(`${baseUrl}/${imagePath}`).href
          const response = await fetch(imageUrl, {
            cache: 'no-cache',
            mode: 'cors',
            credentials: 'omit'
          })
          const contentType = response.headers.get('content-type') || ''
          if (!response.ok || !/^image\//i.test(contentType)) {
            throw new Error(
              `Regionale Seegangskarte nicht verfügbar: ${imageUrl} (HTTP ${response.status})`
            )
          }
          await response.blob()
        })
      )
      const failures = results.filter(result => result.status === 'rejected')
      if (failures.length) {
        console.warn(
          `${failures.length} von ${expectedMapCount} regionalen Seegangskarten konnten nicht vorab geladen werden.`,
          failures.map(result => result.reason)
        )
        return
      }

      if (navigator.onLine && getActiveSeegangRefreshWindowId() === windowId) {
        setLastRegionalSeaMapPrefetchWindow(windowId)
      }
    })()
    regionalSeaMapPrefetchRequest = request
    try {
      await request
    } finally {
      regionalSeaMapPrefetchRequest = null
    }
  }

  async function preloadRegionalSeaDataInBackground (forceReports = false) {
    if (!navigator.onLine) {
      return
    }

    try {
      await Promise.all([
        Promise.all(
          REGIONAL_SEA_REPORT_CONFIGS.map(config =>
            ensureRegionalSeaReportContent(config, forceReports)
          )
        ),
        preloadRegionalSeaMapsInBackground()
      ])
    } catch (error) {
      console.warn(
        'Regionale Seegangsdaten konnten nicht vorab geladen werden.',
        error
      )
    }
  }

  async function ensureWetterlageOverlayContent () {
    const cachedText = getCachedWetterlageText()
    const cachedUpdatedAt = getCachedWetterlageUpdatedAt()

    if (cachedText) {
      const standTimestamp = getWetterlageSourceTimestamp(
        cachedText,
        cachedUpdatedAt
      )
      const standLabel = formatWetterlageStand(standTimestamp)
      renderWetterlageOverlay(`${cachedText}\n\n${standLabel}`, {
        visible: true
      })
    } else {
      renderWetterlageOverlay('Wetterlage wird geladen ...', { visible: true })
    }

    if (!navigator.onLine) {
      if (!cachedText) {
        renderWetterlageOverlay(
          'Offline: Keine gespeicherte Wetterlage verfügbar.',
          {
            visible: true
          }
        )
      }
      return
    }

    try {
      const cachePayload = await refreshWetterlageCacheIfNeeded()
      if (!cachePayload) {
        return
      }

      if (!isLightboxOpen) {
        return
      }

      const currentImageElement = getCurrentLightboxImageElement()
      if (!isBodenAnalysisImageElement(currentImageElement)) {
        return
      }

      const standTimestamp = getWetterlageSourceTimestamp(
        cachePayload.text,
        cachePayload.updatedAt
      )
      const standLabel = formatWetterlageStand(standTimestamp)
      renderWetterlageOverlay(
        `${cachePayload.text}\n\n${standLabel}`,
        { visible: true }
      )
    } catch {
      if (!cachedText) {
        renderWetterlageOverlay(
          'Wetterlage derzeit nicht verfügbar. Bitte später erneut versuchen.',
          { visible: true }
        )
      }
    }
  }

  function updateWetterlageOverlayForCurrentLightboxImage () {
    if (!isLightboxOpen) {
      renderWetterlageOverlay('', { visible: false })
      return
    }

    const currentImageElement = getCurrentLightboxImageElement()
    const seaTimeseriesConfig =
      getSeaTimeseriesConfigForImageElement(currentImageElement)

    if (seaTimeseriesConfig) {
      void ensureSeaTimeseriesOverlayContent(seaTimeseriesConfig)
      return
    }

    if (!isBodenAnalysisImageElement(currentImageElement)) {
      renderWetterlageOverlay('', { visible: false })
      return
    }

    void ensureWetterlageOverlayContent()
  }

  function runBodenUtcScenarioTest () {
    const utcScenarios = [
      {
        at: '2026-06-20T00:05:00Z',
        expectedAnalysis: '2026-06-20-00',
        expectedForecast: '2026-06-19-12'
      },
      {
        at: '2026-06-20T06:59:00Z',
        expectedAnalysis: '2026-06-20-00',
        expectedForecast: '2026-06-19-12'
      },
      {
        at: '2026-06-20T07:01:00Z',
        expectedAnalysis: '2026-06-20-00',
        expectedForecast: '2026-06-20-00'
      },
      {
        at: '2026-06-20T12:05:00Z',
        expectedAnalysis: '2026-06-20-12',
        expectedForecast: '2026-06-20-00'
      },
      {
        at: '2026-06-20T19:01:00Z',
        expectedAnalysis: '2026-06-20-12',
        expectedForecast: '2026-06-20-12'
      }
    ]

    const results = utcScenarios.map(scenario => {
      const now = new Date(scenario.at)
      const analysisCycleId = getActiveBodenAnalysisCycleId(now)
      const forecastRunId = getActiveBodenForecastRunId(now)
      const analysisPass = analysisCycleId === scenario.expectedAnalysis
      const forecastPass = forecastRunId === scenario.expectedForecast

      return {
        at: scenario.at,
        analysisCycleId,
        expectedAnalysis: scenario.expectedAnalysis,
        analysisPass,
        forecastRunId,
        expectedForecast: scenario.expectedForecast,
        forecastPass,
        pass: analysisPass && forecastPass
      }
    })

    const allPassed = results.every(result => result.pass)
    console.group('US-015 UTC Szenario-Test')
    console.table(results)
    if (allPassed) {
      console.info('US-015 UTC Szenario-Test: OK')
    } else {
      console.warn('US-015 UTC Szenario-Test: FEHLER')
    }
    console.groupEnd()
  }

  function updateOfflineUi () {
    if (!offlineBannerElement || !offlineStampElement) {
      return
    }

    const isOffline = !navigator.onLine
    const lastSuccessfulRefresh = getLastSuccessfulRefresh()

    if (isOffline) {
      offlineBannerElement.classList.remove('is-hidden')
      offlineStampElement.textContent = formatTimestamp(lastSuccessfulRefresh)
      return
    }

    offlineBannerElement.classList.add('is-hidden')
  }

  function isiOSSafari () {
    const userAgent = navigator.userAgent
    const isIosDevice =
      /iPad|iPhone|iPod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const isSafariBrowser =
      /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS/.test(userAgent)

    return isIosDevice && isSafariBrowser
  }

  function isStandaloneApp () {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    )
  }

  function initInstallHint () {
    if (installHintElement && isiOSSafari() && !isStandaloneApp()) {
      installHintElement.classList.remove('is-hidden')
    }
  }

  function openExternalLink (url) {
    if (!url) {
      return
    }

    if (isStandaloneApp() && isiOSSafari()) {
      window.open(url, '_blank')
      return
    }

    window.location.href = url
  }

  function initExternalLinks () {
    const linkButtons = document.querySelectorAll('a.link-btn')
    linkButtons.forEach(link => {
      link.addEventListener('click', event => {
        if (isStandaloneApp() && isiOSSafari()) {
          event.preventDefault()
          openExternalLink(link.href)
        }
      })
    })
  }

  function applyTheme (theme) {
    document.documentElement.setAttribute('data-theme', theme)
  }

  function initTheme () {
    // Derive theme from system preference
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches
    const theme = prefersDark ? 'night' : 'day'
    applyTheme(theme)

    // Listen for system theme changes
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', e => {
        const newTheme = e.matches ? 'night' : 'day'
        applyTheme(newTheme)
      })
  }

  function ensureCardStatusElement (cardElement) {
    let badgeElement = cardElement.querySelector('.card-status')

    if (!badgeElement) {
      badgeElement = document.createElement('div')
      badgeElement.className = 'card-status'
      cardElement.appendChild(badgeElement)
    }

    return badgeElement
  }

  function setCardState (imageElement, state) {
    const cardElement = imageElement.closest('.card')
    if (!cardElement) {
      return
    }

    let badgeElement = cardElement.querySelector('.card-status')

    if (state === 'ok') {
      if (badgeElement) {
        badgeElement.remove()
      }
    } else {
      badgeElement = ensureCardStatusElement(cardElement)
      badgeElement.className = `card-status card-status--${state}`

      if (state === 'loading') {
        badgeElement.textContent = '↻'
      }

      if (state === 'error') {
        badgeElement.textContent = '✖'
      }

      if (state === 'offline') {
        badgeElement.textContent = '•'
      }
    }

    const pageElement = imageElement.closest('.page')
    if (pageElement) {
      PAGE_STATE_BY_IMAGE.set(imageElement, {
        pageIndex: Number(pageElement.dataset.page),
        state
      })
    }
  }

  function buildImageUrl (imageElement, timestamp) {
    const baseUrl = IMAGE_BASE_URLS[imageElement.dataset.base]
    const imagePath = imageElement.dataset.path

    if (!baseUrl || !imagePath) {
      return null
    }

    return `${baseUrl}/${imagePath}?t=${timestamp}`
  }

  function refreshVisibleImages (force = false) {
    if (currentPageIndex === TEXT_PAGE_INDEX) {
      updateOfflineUi()
      return
    }

    if (currentPageIndex === BODEN_SEEWETTER_PAGE_INDEX) {
      void ensureBodenSeewetterPageContent(force)
    }

    const currentPageImages = getPageImages(currentPageIndex)

    if (!currentPageImages.length) {
      updateOfflineUi()
      return
    }

    if (
      !force &&
      shouldSkipSeegangRefresh(currentPageIndex, currentPageImages)
    ) {
      updateOfflineUi()
      return
    }

    const timestamp = Date.now()
    let refreshedImageCount = 0
    let refreshedBodenAnalysisCount = 0
    let refreshedBodenForecastCount = 0
    const activeSeegangWindowId = getActiveSeegangRefreshWindowId()
    const activeBodenCycles = {
      analysisCycleId: getActiveBodenAnalysisCycleId(),
      forecastRunId: getActiveBodenForecastRunId()
    }

    currentPageImages.forEach(imageElement => {
      const shouldSkipBodenRefresh =
        !force &&
        shouldSkipBodenRefreshForImage(imageElement, activeBodenCycles)

      if (shouldSkipBodenRefresh) {
        if (!navigator.onLine) {
          setCardState(imageElement, 'offline')
        }
        return
      }

      const bodenRefreshKind = getBodenRefreshKind(imageElement)

      refreshedImageCount += 1
      if (bodenRefreshKind === 'analysis') {
        refreshedBodenAnalysisCount += 1
      }
      if (bodenRefreshKind === 'forecast') {
        refreshedBodenForecastCount += 1
      }

      if (!navigator.onLine) {
        const persistedImageUrl = getLastKnownImageUrl(imageElement)

        if (imageElement.src) {
          setCardState(imageElement, 'offline')
          return
        }

        if (persistedImageUrl) {
          setCardState(imageElement, 'offline')
          imageElement.src = persistedImageUrl
          updateImageKeyboardAccess(imageElement)
          return
        }

        const fallbackUrl = buildImageUrl(imageElement, timestamp)
        if (!fallbackUrl) {
          return
        }

        setCardState(imageElement, 'offline')
        imageElement.src = fallbackUrl
        updateImageKeyboardAccess(imageElement)
        return
      }

      const imageUrl = buildImageUrl(imageElement, timestamp)
      if (!imageUrl) {
        return
      }

      setCardState(imageElement, 'loading')
      imageElement.src = imageUrl
      updateImageKeyboardAccess(imageElement)
    })

    if (navigator.onLine && refreshedImageCount > 0) {
      setLastSuccessfulRefresh(Date.now())

      if (isSeegangPage(currentPageIndex) && activeSeegangWindowId) {
        setLastSeegangWindowRefresh(activeSeegangWindowId)
      }

      if (refreshedBodenAnalysisCount > 0) {
        setLastBodenAnalysisRefresh(activeBodenCycles.analysisCycleId)
      }

      if (refreshedBodenForecastCount > 0) {
        setLastBodenForecastRunRefresh(activeBodenCycles.forecastRunId)
      }
    }

    updateOfflineUi()
  }

  function isSeaReportPageWithInlineZoom (pageIndex) {
    return (
      pageIndex === BODEN_SEEWETTER_PAGE_INDEX ||
      pageIndex === NORDATLANTIK_PAGE_INDEX ||
      pageIndex === NORDSEE_REPORT_PAGE_INDEX ||
      pageIndex === OSTSEE_REPORT_PAGE_INDEX ||
      pageIndex === WESTMED_REPORT_PAGE_INDEX ||
      pageIndex === EASTMED_REPORT_PAGE_INDEX
    )
  }

  function clampRegionalSeaInlineScale (scale) {
    return Math.min(
      REGIONAL_INLINE_ZOOM_MAX_SCALE,
      Math.max(REGIONAL_INLINE_ZOOM_MIN_SCALE, scale)
    )
  }

  function getRegionalSeaInlineZoomState (cardElement) {
    let state = regionalSeaInlineZoomStates.get(cardElement)
    if (!state) {
      state = {
        scale: REGIONAL_INLINE_ZOOM_MIN_SCALE,
        offsetX: 0,
        offsetY: 0,
        pointers: new Map(),
        pinchStartDistance: 0,
        pinchStartScale: 1,
        pinchStartOffsetX: 0,
        pinchStartOffsetY: 0,
        pinchStartX: 0,
        pinchStartY: 0,
        panStartX: 0,
        panStartY: 0,
        panOriginOffsetX: 0,
        panOriginOffsetY: 0,
        didGesture: false,
        lastTouchTapAt: 0,
        lastTouchTapX: 0,
        lastTouchTapY: 0
      }
      regionalSeaInlineZoomStates.set(cardElement, state)
    }
    return state
  }

  function clampRegionalSeaInlinePan (cardElement, state) {
    if (state.scale <= REGIONAL_INLINE_ZOOM_MIN_SCALE) {
      state.offsetX = 0
      state.offsetY = 0
      return
    }

    const rect = cardElement.getBoundingClientRect()
    const overflowX = Math.max(0, rect.width * (state.scale - 1))
    const overflowY = Math.max(0, rect.height * (state.scale - 1))
    state.offsetX = clampValue(
      state.offsetX,
      -overflowX / 2,
      overflowX / 2
    )
    state.offsetY = clampValue(
      state.offsetY,
      -overflowY / 2,
      overflowY / 2
    )
  }

  function applyRegionalSeaInlineZoom (cardElement) {
    const imageElement = cardElement.querySelector('img')
    const state = getRegionalSeaInlineZoomState(cardElement)
    clampRegionalSeaInlinePan(cardElement, state)
    if (imageElement) {
      imageElement.style.width = `${state.scale * 100}%`
      imageElement.style.height = `${state.scale * 100}%`
      imageElement.style.left = `${(1 - state.scale) * 50}%`
      imageElement.style.top = `${(1 - state.scale) * 50}%`
      imageElement.style.transform =
        `translate(${state.offsetX}px, ${state.offsetY}px)`
    }
    cardElement.classList.toggle(
      'is-inline-zoomed',
      state.scale > REGIONAL_INLINE_ZOOM_MIN_SCALE
    )
  }

  function setRegionalSeaInlineZoom (cardElement, scale) {
    const state = getRegionalSeaInlineZoomState(cardElement)
    const targetScale = clampRegionalSeaInlineScale(scale)
    if (targetScale === REGIONAL_INLINE_ZOOM_MIN_SCALE) {
      state.scale = targetScale
      state.offsetX = 0
      state.offsetY = 0
      applyRegionalSeaInlineZoom(cardElement)
      return
    }
    const rect = cardElement.getBoundingClientRect()
    zoomRegionalSeaInlineAtPoint(
      cardElement,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      targetScale
    )
  }

  function zoomRegionalSeaInlineAtPoint (
    cardElement,
    clientX,
    clientY,
    scale = REGIONAL_INLINE_ZOOM_TAP_SCALE,
    origin
  ) {
    const state = getRegionalSeaInlineZoomState(cardElement)
    const rect = cardElement.getBoundingClientRect()
    const targetScale = clampRegionalSeaInlineScale(scale)
    const startScale = origin?.scale ?? state.scale
    const startOffsetX = origin?.offsetX ?? state.offsetX
    const startOffsetY = origin?.offsetY ?? state.offsetY
    const startX = origin?.clientX ?? clientX
    const startY = origin?.clientY ?? clientY
    const startPointX = startX - rect.left - rect.width / 2
    const startPointY = startY - rect.top - rect.height / 2
    const targetPointX = clientX - rect.left - rect.width / 2
    const targetPointY = clientY - rect.top - rect.height / 2
    state.offsetX =
      targetPointX -
      ((startPointX - startOffsetX) * targetScale) / startScale
    state.offsetY =
      targetPointY -
      ((startPointY - startOffsetY) * targetScale) / startScale
    state.scale = targetScale
    applyRegionalSeaInlineZoom(cardElement)
  }

  function resetRegionalSeaInlineZoom (cardElement) {
    setRegionalSeaInlineZoom(
      cardElement,
      REGIONAL_INLINE_ZOOM_MIN_SCALE
    )
  }

  function resetRegionalSeaInlineZooms (pageElement) {
    if (!pageElement) {
      return
    }
    pageElement
      .querySelectorAll(SEA_INLINE_ZOOM_CARD_SELECTOR)
      .forEach(resetRegionalSeaInlineZoom)
  }

  function ensureRegionalSeaInlineZoomCard (cardElement) {
    if (!cardElement) {
      return
    }

    cardElement.tabIndex = 0
    cardElement.setAttribute(
      'aria-label',
      `${cardElement.querySelector('img')?.alt || 'Seegangskarte'}; Inline-Zoom`
    )
  }

  function initRegionalSeaInlineZoomCard (cardElement) {
    if (!cardElement || cardElement.dataset.inlineZoomInitialized === 'true') {
      return
    }
    cardElement.dataset.inlineZoomInitialized = 'true'
    ensureRegionalSeaInlineZoomCard(cardElement)
    const state = getRegionalSeaInlineZoomState(cardElement)

    cardElement.addEventListener(
      'wheel',
      event => {
        event.preventDefault()
        event.stopPropagation()
        cardElement.classList.add('is-inline-pointer-focus')
        cardElement.focus({ preventScroll: true })
        const zoomDelta =
          event.deltaY < 0
            ? REGIONAL_INLINE_ZOOM_WHEEL_STEP
            : -REGIONAL_INLINE_ZOOM_WHEEL_STEP
        zoomRegionalSeaInlineAtPoint(
          cardElement,
          event.clientX,
          event.clientY,
          state.scale + zoomDelta
        )
        state.didGesture = true
      },
      { passive: false }
    )

    cardElement.addEventListener(
      'touchstart',
      event => {
        if (event.touches.length === 1 && !getOpenSeaAreaFilterToggle()) {
          const touch = event.touches[0]
          const now = Date.now()
          const distanceX = touch.clientX - state.lastTouchTapX
          const distanceY = touch.clientY - state.lastTouchTapY
          const isDoubleTap =
            now - state.lastTouchTapAt <= LIGHTBOX_DOUBLE_TAP_DELAY_MS &&
            Math.abs(distanceX) <= 32 &&
            Math.abs(distanceY) <= 32 &&
            !state.didGesture

          if (isDoubleTap) {
            if (state.scale > REGIONAL_INLINE_ZOOM_MIN_SCALE) {
              resetRegionalSeaInlineZoom(cardElement)
            } else {
              zoomRegionalSeaInlineAtPoint(
                cardElement,
                touch.clientX,
                touch.clientY
              )
            }
            state.lastTouchTapAt = 0
            state.lastTouchTapX = 0
            state.lastTouchTapY = 0
            state.didGesture = true
            event.preventDefault()
            return
          }

          if (!state.didGesture) {
            state.lastTouchTapAt = now
            state.lastTouchTapX = touch.clientX
            state.lastTouchTapY = touch.clientY
          }
        }

        if (event.touches.length === 2) {
          const firstTouch = event.touches[0]
          const secondTouch = event.touches[1]
          state.lastTouchTapAt = 0
          state.pinchStartDistance = getTouchDistance(event.touches)
          state.pinchStartScale = state.scale
          state.pinchStartOffsetX = state.offsetX
          state.pinchStartOffsetY = state.offsetY
          state.pinchStartX = (firstTouch.clientX + secondTouch.clientX) / 2
          state.pinchStartY = (firstTouch.clientY + secondTouch.clientY) / 2
          state.didGesture = true
          event.preventDefault()
          return
        }
        if (event.touches.length === 1 && state.scale > 1) {
          state.panStartX = event.touches[0].clientX
          state.panStartY = event.touches[0].clientY
          state.panOriginOffsetX = state.offsetX
          state.panOriginOffsetY = state.offsetY
          event.preventDefault()
        }
      },
      { passive: false }
    )

    cardElement.addEventListener(
      'touchmove',
      event => {
        if (event.touches.length === 1 && state.lastTouchTapAt > 0) {
          const touch = event.touches[0]
          if (
            Math.abs(touch.clientX - state.lastTouchTapX) >
              REGIONAL_INLINE_TAP_MOVEMENT_THRESHOLD_PX ||
            Math.abs(touch.clientY - state.lastTouchTapY) >
              REGIONAL_INLINE_TAP_MOVEMENT_THRESHOLD_PX
          ) {
            state.lastTouchTapAt = 0
          }
        }

        if (event.touches.length === 2) {
          state.lastTouchTapAt = 0
          const distance = getTouchDistance(event.touches)
          if (state.pinchStartDistance > 0) {
            const firstTouch = event.touches[0]
            const secondTouch = event.touches[1]
            zoomRegionalSeaInlineAtPoint(
              cardElement,
              (firstTouch.clientX + secondTouch.clientX) / 2,
              (firstTouch.clientY + secondTouch.clientY) / 2,
              state.pinchStartScale *
                (distance / state.pinchStartDistance),
              {
                scale: state.pinchStartScale,
                offsetX: state.pinchStartOffsetX,
                offsetY: state.pinchStartOffsetY,
                clientX: state.pinchStartX,
                clientY: state.pinchStartY
              }
            )
          }
          state.didGesture = true
          event.preventDefault()
          return
        }
        if (event.touches.length === 1 && state.scale > 1) {
          state.offsetX =
            state.panOriginOffsetX +
            event.touches[0].clientX -
            state.panStartX
          state.offsetY =
            state.panOriginOffsetY +
            event.touches[0].clientY -
            state.panStartY
          applyRegionalSeaInlineZoom(cardElement)
          state.didGesture = true
          event.preventDefault()
        }
      },
      { passive: false }
    )

    cardElement.addEventListener(
      'touchend',
      event => {
        if (event.touches.length === 1 && state.scale > 1) {
          state.panStartX = event.touches[0].clientX
          state.panStartY = event.touches[0].clientY
          state.panOriginOffsetX = state.offsetX
          state.panOriginOffsetY = state.offsetY
          state.pinchStartDistance = 0
        } else if (event.touches.length === 0) {
          state.pinchStartDistance = 0
          if (state.didGesture) {
            window.setTimeout(() => {
              state.didGesture = false
            }, 0)
          }
        }
      },
      { passive: true }
    )

    cardElement.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') {
        return
      }
      if (state.scale <= 1) {
        return
      }
      cardElement.classList.add('is-inline-pointer-focus')
      cardElement.focus({ preventScroll: true })
      state.pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
      })
      state.panStartX = event.clientX
      state.panStartY = event.clientY
      state.panOriginOffsetX = state.offsetX
      state.panOriginOffsetY = state.offsetY
      state.didGesture = true
      cardElement.setPointerCapture?.(event.pointerId)
      event.preventDefault()
    })

    cardElement.addEventListener('pointermove', event => {
      if (
        event.pointerType === 'touch' ||
        state.scale <= 1 ||
        !state.pointers.has(event.pointerId)
      ) {
        return
      }
      state.offsetX =
        state.panOriginOffsetX +
        event.clientX -
        state.panStartX
      state.offsetY =
        state.panOriginOffsetY +
        event.clientY -
        state.panStartY
      applyRegionalSeaInlineZoom(cardElement)
      event.preventDefault()
    })

    cardElement.addEventListener('pointerup', event => {
      state.pointers.delete(event.pointerId)
      if (state.pointers.size === 0) {
        window.setTimeout(() => {
          state.didGesture = false
        }, 0)
      }
    })
    cardElement.addEventListener('pointercancel', event => {
      state.pointers.delete(event.pointerId)
    })

    cardElement.addEventListener('dblclick', event => {
      event.preventDefault()
      event.stopPropagation()
      if (state.scale > REGIONAL_INLINE_ZOOM_MIN_SCALE) {
        resetRegionalSeaInlineZoom(cardElement)
      } else {
        zoomRegionalSeaInlineAtPoint(
          cardElement,
          event.clientX,
          event.clientY
        )
      }
    })

    cardElement.addEventListener('blur', () => {
      cardElement.classList.remove('is-inline-pointer-focus')
    })

    cardElement.addEventListener('keydown', event => {
      cardElement.classList.remove('is-inline-pointer-focus')
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        event.stopPropagation()
        setRegionalSeaInlineZoom(
          cardElement,
          state.scale + REGIONAL_INLINE_ZOOM_WHEEL_STEP
        )
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault()
        event.stopPropagation()
        setRegionalSeaInlineZoom(
          cardElement,
          state.scale - REGIONAL_INLINE_ZOOM_WHEEL_STEP
        )
      } else if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        resetRegionalSeaInlineZoom(cardElement)
      } else if (state.scale > 1 && isArrowLeft(event)) {
        event.preventDefault()
        event.stopPropagation()
        state.offsetX += REGIONAL_INLINE_PAN_STEP_PX
        applyRegionalSeaInlineZoom(cardElement)
      } else if (state.scale > 1 && isArrowRight(event)) {
        event.preventDefault()
        event.stopPropagation()
        state.offsetX -= REGIONAL_INLINE_PAN_STEP_PX
        applyRegionalSeaInlineZoom(cardElement)
      } else if (state.scale > 1 && event.key === 'ArrowUp') {
        event.preventDefault()
        event.stopPropagation()
        state.offsetY += REGIONAL_INLINE_PAN_STEP_PX
        applyRegionalSeaInlineZoom(cardElement)
      } else if (state.scale > 1 && event.key === 'ArrowDown') {
        event.preventDefault()
        event.stopPropagation()
        state.offsetY -= REGIONAL_INLINE_PAN_STEP_PX
        applyRegionalSeaInlineZoom(cardElement)
      }
    })
  }

  function getInitialCarouselPageIndex () {
    let pageId
    try {
      pageId = localStorage.getItem(LAST_CAROUSEL_PAGE_STORAGE_KEY)
    } catch (error) {
      console.warn('Carousel-Seite konnte nicht gelesen werden:', error)
      return BODEN_SEEWETTER_PAGE_INDEX
    }
    const page = Array.from(document.querySelectorAll('.page')).find(
      element => element.dataset.pageId === pageId
    )
    const index = Number(page?.dataset.page)
    const pageStyle = page && getComputedStyle(page)
    if (
      !page || page.hidden || page.getAttribute('aria-hidden') === 'true' ||
      pageStyle.display === 'none' || pageStyle.visibility !== 'visible' ||
      !Number.isInteger(index) || index < 0 || index >= PAGE_NAMES.length
    ) {
      return BODEN_SEEWETTER_PAGE_INDEX
    }
    return index
  }

  function goToPage (pageIndex) {
    // Cyclic navigation: wrap around at boundaries
    const previousPageIndex = currentPageIndex
    currentPageIndex =
      ((pageIndex % PAGE_NAMES.length) + PAGE_NAMES.length) % PAGE_NAMES.length

    const currentPage = document.querySelector(
      `.page[data-page="${currentPageIndex}"]`
    )
    if (currentPage?.dataset.pageId) {
      try {
        localStorage.setItem(LAST_CAROUSEL_PAGE_STORAGE_KEY, currentPage.dataset.pageId)
      } catch (error) {
        console.warn('Carousel-Seite konnte nicht gespeichert werden:', error)
      }
    }

    document.querySelectorAll('.page').forEach(page => {
      page.inert = Number(page.dataset.page) !== currentPageIndex
    })

    if (previousPageIndex !== currentPageIndex) {
      activeSeaWeatherLegend?.close(false)
      const previousPageElement = document.querySelector(
        `.page[data-page="${previousPageIndex}"]`
      )
      const previousSeaReport = previousPageElement?.querySelector(
        '.sea-region-report'
      )
      if (previousSeaReport) {
        resetSeaRegionWeatherText(previousSeaReport)
      }
      const previousMapPage = previousPageElement?.querySelector(
        '.sea-region-page, .nordatlantik-page, .boden-seewetter-page'
      )
      seaMapPlaybackStates.get(previousMapPage)?.stopPlayback()
      if (isSeaReportPageWithInlineZoom(previousPageIndex)) {
        resetRegionalSeaInlineZooms(previousPageElement)
      }
    }

    if (carouselElement) {
      carouselElement.style.transform = `translateX(${
        -currentPageIndex * 100
      }vw)`
    }

    if (currentPageIndex === LAND_PAGE_INDEX) {
      void preloadWetterlageInBackground()
    }
    if (currentPageIndex === BODEN_SEEWETTER_PAGE_INDEX) {
      void ensureBodenSeewetterPageContent()
    }
    if (currentPageIndex === NORDATLANTIK_PAGE_INDEX) {
      void ensureNordatlantikReportContent()
    }
    const regionalReportConfig =
      getRegionalSeaReportConfigForPageIndex(currentPageIndex)
    if (regionalReportConfig) {
      void ensureRegionalSeaReportContent(regionalReportConfig)
    }

    refreshVisibleImages()
    refreshPageSwitcher()
  }

  function getGalleryImagesForPage (imageElement) {
    const pageElement = imageElement.closest('.page')
    const isAvailable = candidateImageElement =>
      isLightboxImageAvailable(candidateImageElement)

    if (!pageElement) {
      const availableImages = IMAGE_ELEMENTS.filter(isAvailable)
      return {
        list: availableImages,
        index: availableImages.indexOf(imageElement)
      }
    }

    const pageIndex = Number(pageElement.dataset.page)
    const pageImages = IMAGE_ELEMENTS.filter(candidateImageElement => {
      const candidatePageElement = candidateImageElement.closest('.page')
      return (
        candidatePageElement &&
        Number(candidatePageElement.dataset.page) === pageIndex &&
        isAvailable(candidateImageElement)
      )
    })

    const imageIndex = pageImages.indexOf(imageElement)

    return {
      list: pageImages,
      index: imageIndex
    }
  }

  function refreshOpenLightboxGallery () {
    if (!isLightboxOpen || !lightboxOpenerElement) {
      return
    }

    const currentImageElement =
      lightboxImageList[currentLightboxImageIndex]
    const gallery = getGalleryImagesForPage(lightboxOpenerElement)
    const currentImageIndex = gallery.list.indexOf(currentImageElement)

    if (currentImageIndex < 0) {
      return
    }

    lightboxImageList = gallery.list
    currentLightboxImageIndex = currentImageIndex
    updateLightboxPeekImages()
  }

  function resetLightboxZoom () {
    lightboxScale = LIGHTBOX_MIN_SCALE
    lightboxOffsetX = 0
    lightboxOffsetY = 0
    applyLightboxTransform()
  }

  function getWrappedLightboxIndex (index) {
    if (!lightboxImageList.length) {
      return -1
    }

    return (index + lightboxImageList.length) % lightboxImageList.length
  }

  function setLightboxPeekImage (peekElement, listIndex) {
    if (!peekElement || !lightboxImageList.length) {
      return
    }

    const imageElement = lightboxImageList[getWrappedLightboxIndex(listIndex)]
    const imageSource = imageElement?.src

    if (
      !imageSource ||
      !isLightboxImageAvailable(imageElement) ||
      lightboxImageList.length < 2
    ) {
      peekElement.classList.remove('is-visible')
      peekElement.removeAttribute('src')
      return
    }

    peekElement.src = imageSource
    peekElement.classList.add('is-visible')
  }

  function updateLightboxPeekImages () {
    if (!lightboxPeekPreviousElement || !lightboxPeekNextElement) {
      return
    }

    if (!isLightboxOpen || !lightboxImageList.length) {
      lightboxPeekPreviousElement.classList.remove('is-visible')
      lightboxPeekPreviousElement.removeAttribute('src')
      lightboxPeekNextElement.classList.remove('is-visible')
      lightboxPeekNextElement.removeAttribute('src')
      return
    }

    setLightboxPeekImage(
      lightboxPeekPreviousElement,
      currentLightboxImageIndex - 1
    )
    setLightboxPeekImage(lightboxPeekNextElement, currentLightboxImageIndex + 1)
  }

  function getLightboxBounds () {
    const imageRect = lightboxImageElement.getBoundingClientRect()
    const renderedWidth = lightboxImageElement.offsetWidth || imageRect.width
    const renderedHeight = lightboxImageElement.offsetHeight || imageRect.height
    const overflowX = Math.max(0, renderedWidth * (lightboxScale - 1))
    const overflowY = Math.max(0, renderedHeight * (lightboxScale - 1))

    return {
      minOffsetX: -overflowX / 2,
      maxOffsetX: overflowX / 2,
      minOffsetY: -overflowY / 2,
      maxOffsetY: overflowY / 2
    }
  }

  function clampValue (value, min, max) {
    return Math.min(max, Math.max(min, value))
  }

  function applyElasticResistance (value, min, max) {
    if (value < min) {
      const overflow = min - value
      return (
        min -
        Math.min(
          LIGHTBOX_ELASTIC_MAX_PX,
          overflow * LIGHTBOX_ELASTIC_RESISTANCE
        )
      )
    }

    if (value > max) {
      const overflow = value - max
      return (
        max +
        Math.min(
          LIGHTBOX_ELASTIC_MAX_PX,
          overflow * LIGHTBOX_ELASTIC_RESISTANCE
        )
      )
    }

    return value
  }

  function clampLightboxPan (mode = 'strict') {
    const bounds = getLightboxBounds()

    if (mode === 'elastic') {
      lightboxOffsetX = applyElasticResistance(
        lightboxOffsetX,
        bounds.minOffsetX,
        bounds.maxOffsetX
      )
      lightboxOffsetY = applyElasticResistance(
        lightboxOffsetY,
        bounds.minOffsetY,
        bounds.maxOffsetY
      )
      return
    }

    lightboxOffsetX = clampValue(
      lightboxOffsetX,
      bounds.minOffsetX,
      bounds.maxOffsetX
    )
    lightboxOffsetY = clampValue(
      lightboxOffsetY,
      bounds.minOffsetY,
      bounds.maxOffsetY
    )
  }

  function isLightboxPanOutsideBounds () {
    const bounds = getLightboxBounds()

    return (
      lightboxOffsetX < bounds.minOffsetX ||
      lightboxOffsetX > bounds.maxOffsetX ||
      lightboxOffsetY < bounds.minOffsetY ||
      lightboxOffsetY > bounds.maxOffsetY
    )
  }

  function clearLightboxSnapbackState () {
    clearTimeout(lightboxSnapbackTimerId)
    lightboxElement?.classList.remove('lb-snapback')
  }

  function beginLightboxPanGesture (clientX, clientY) {
    isLightboxPanning = true
    didLightboxPanInGesture = false
    lightboxPanStartX = clientX
    lightboxPanStartY = clientY
    clearLightboxSnapbackState()
    lightboxElement?.classList.add('lb-dragging')
  }

  function markLightboxPanGesture (clientX, clientY) {
    if (didLightboxPanInGesture) {
      return
    }

    const deltaX = clientX - lightboxPanStartX
    const deltaY = clientY - lightboxPanStartY
    didLightboxPanInGesture =
      Math.abs(deltaX) >= LIGHTBOX_PAN_GESTURE_THRESHOLD_PX ||
      Math.abs(deltaY) >= LIGHTBOX_PAN_GESTURE_THRESHOLD_PX
  }

  function endLightboxPanGesture () {
    if (!isLightboxPanning) {
      return
    }

    isLightboxPanning = false
    lightboxElement?.classList.remove('lb-dragging')

    if (!isLightboxPanOutsideBounds()) {
      return
    }

    lightboxElement?.classList.add('lb-snapback')
    applyLightboxTransform('strict')
    lightboxSnapbackTimerId = window.setTimeout(() => {
      lightboxElement?.classList.remove('lb-snapback')
    }, LIGHTBOX_SNAPBACK_DURATION_MS)
  }

  function applyLightboxTransform (mode = 'strict') {
    clampLightboxPan(mode)
    lightboxImageElement.style.transform = `translate(${
      lightboxOffsetX + lightboxImageShiftX
    }px, ${lightboxOffsetY}px) scale(${lightboxScale})`
    lightboxImageElement.style.transformOrigin = 'center center'
    lightboxImageElement.style.cursor = isLightboxPanning
      ? 'grabbing'
      : lightboxScale > 1
      ? 'grab'
      : 'zoom-out'

    if (lightboxElement) {
      lightboxElement.classList.toggle('lb-zoomed', lightboxScale > 1)
    }
  }

  function showLightboxNavigationTemporarily () {
    if (!lightboxElement) {
      return
    }

    lightboxElement.classList.add('lb-show')
    clearTimeout(lightboxHideTimerId)
    lightboxHideTimerId = window.setTimeout(() => {
      lightboxElement.classList.remove('lb-show')
    }, LIGHTBOX_NAV_HIDE_DELAY_MS)
  }

  function showLightboxImageAt (direction) {
    refreshOpenLightboxGallery()
    if (!lightboxImageList.length) {
      return
    }

    const nextIndex = currentLightboxImageIndex + direction
    const wrappedIndex =
      (nextIndex + lightboxImageList.length) % lightboxImageList.length
    const imageElement = lightboxImageList[wrappedIndex]

    if (!imageElement || !isLightboxImageAvailable(imageElement)) {
      return
    }

    if (lightboxWeatherlageElement?.contains(document.activeElement)) {
      showLightboxNavigationTemporarily()
      const focusTarget =
        direction < 0 ? lightboxPreviousButton : lightboxNextButton
      ;(focusTarget || lightboxElement).focus({ preventScroll: true })
    }

    currentLightboxImageIndex = wrappedIndex
    clearTimeout(lightboxAnimationTimerId)
    lightboxImageShiftX = 0
    lightboxElement?.classList.remove('lb-animating')

    lightboxImageElement.src = imageElement.src
    updateLightboxAccessibleName(imageElement)
    resetLightboxZoom()

    if (direction !== 0 && lightboxElement) {
      lightboxElement.classList.add('lb-animating')
      lightboxImageShiftX =
        direction > 0 ? -LIGHTBOX_IMAGE_SHIFT_PX : LIGHTBOX_IMAGE_SHIFT_PX
      applyLightboxTransform()
      window.requestAnimationFrame(() => {
        lightboxImageShiftX = 0
        applyLightboxTransform()
      })

      lightboxAnimationTimerId = window.setTimeout(() => {
        lightboxElement.classList.remove('lb-animating')
      }, LIGHTBOX_IMAGE_SHIFT_DURATION_MS)
    }

    updateLightboxPeekImages()
    showLightboxNavigationTemporarily()
    updateWetterlageOverlayForCurrentLightboxImage()
  }

  function showPreviousLightboxImage () {
    showLightboxImageAt(-1)
  }

  function showNextLightboxImage () {
    showLightboxImageAt(1)
  }

  function openLightboxForImage (imageElement) {
    if (!isLightboxImageAvailable(imageElement)) {
      return
    }

    lightboxOpenerElement = imageElement
    const gallery = getGalleryImagesForPage(imageElement)
    lightboxImageList = gallery.list
    currentLightboxImageIndex = gallery.index

    lightboxImageElement.src = imageElement.src
    updateLightboxAccessibleName(imageElement)
    resetLightboxZoom()
    lightboxElement.classList.add('open', 'lb-show')
    lightboxElement.setAttribute('aria-hidden', 'false')
    isLightboxOpen = true
    updatePageSwitcherLocation()
    updateLightboxPeekImages()
    showLightboxNavigationTemporarily()
    updateWetterlageOverlayForCurrentLightboxImage()
    ;(lightboxPreviousButton || lightboxElement).focus({ preventScroll: true })
  }

  function updateLightboxAccessibleName (imageElement) {
    lightboxImageElement.alt = imageElement.alt
    lightboxElement.setAttribute(
      'aria-label',
      imageElement.alt ? `Bildansicht: ${imageElement.alt}` : 'Bildansicht'
    )
  }

  function getLightboxFocusableElements () {
    return Array.from(lightboxElement.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
    )).filter(element =>
      element.tabIndex >= 0 &&
      !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
      window.getComputedStyle(element).visibility === 'visible' &&
      element.getClientRects().length > 0
    )
  }

  function trapLightboxTab (event) {
    const focusableElements = getLightboxFocusableElements()
    if (!focusableElements.length) {
      event.preventDefault()
      lightboxElement.focus({ preventScroll: true })
      return
    }

    const activeIndex = focusableElements.indexOf(document.activeElement)
    const step = event.shiftKey ? -1 : 1
    const nextIndex = activeIndex < 0
      ? event.shiftKey ? focusableElements.length - 1 : 0
      : (activeIndex + step + focusableElements.length) % focusableElements.length
    event.preventDefault()
    focusableElements[nextIndex].focus({ preventScroll: true })
  }

  function closeLightbox () {
    const opener = lightboxOpenerElement
    lightboxOpenerElement = null
    lightboxElement.classList.remove('open', 'lb-show')
    lightboxElement.setAttribute('aria-hidden', 'true')
    lightboxImageElement.src = ''
    lightboxImageShiftX = 0
    lightboxImageList = []
    currentLightboxImageIndex = -1
    isLightboxOpen = false
    updatePageSwitcherLocation()
    clearTimeout(lightboxHideTimerId)
    clearTimeout(lightboxAnimationTimerId)
    clearLightboxSnapbackState()
    lightboxElement.classList.remove('lb-animating', 'lb-zoomed', 'lb-dragging')
    isLightboxPanning = false
    didLightboxPanInGesture = false
    updateLightboxPeekImages()
    renderWetterlageOverlay('', { visible: false })
    resetLightboxZoom()
    if (opener?.isConnected) {
      window.requestAnimationFrame(() => opener.focus({ preventScroll: true }))
    }
  }

  function getTouchDistance (touches) {
    const deltaX = touches[0].clientX - touches[1].clientX
    const deltaY = touches[0].clientY - touches[1].clientY
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY)
  }

  function startLightboxSwipe (clientX, clientY) {
    lightboxSwipeStartX = clientX
    lightboxSwipeStartY = clientY
    lightboxSwipeStartTimestamp = Date.now()
  }

  function finishLightboxSwipe (clientX, clientY) {
    if (lightboxSwipeStartX === null || lightboxSwipeStartY === null) {
      return
    }

    const deltaX = clientX - lightboxSwipeStartX
    const deltaY = clientY - lightboxSwipeStartY
    const gestureDurationMs = Date.now() - lightboxSwipeStartTimestamp

    if (lightboxScale > 1) {
      lightboxSwipeStartX = null
      lightboxSwipeStartY = null
      return
    }

    if (
      gestureDurationMs <= LIGHTBOX_PAGE_SWIPE_MAX_DURATION_MS &&
      Math.abs(deltaX) >= LIGHTBOX_PAGE_SWIPE_MIN_DISTANCE_PX &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      if (deltaX < 0) {
        showNextLightboxImage()
      } else {
        showPreviousLightboxImage()
      }
    } else {
      showLightboxNavigationTemporarily()
    }

    lightboxSwipeStartX = null
    lightboxSwipeStartY = null
  }

  function isUpperAirImage (imagePath) {
    return (
      imagePath.includes('ico_500ht') ||
      imagePath.includes('ico_700rf') ||
      imagePath.includes('ico_850ht')
    )
  }

  function startLongPress (imageElement) {
    const imagePath = imageElement.dataset.path || ''
    if (!isUpperAirImage(imagePath)) {
      return
    }

    didTriggerLongPress = false
    clearTimeout(longPressTimerId)
    longPressTimerId = window.setTimeout(() => {
      didTriggerLongPress = true
    }, LONG_PRESS_DURATION_MS)
  }

  function cancelLongPress () {
    clearTimeout(longPressTimerId)
  }

  function startPageSwipe (clientX, clientY) {
    pageSwipeStartX = clientX
    pageSwipeStartY = clientY
    pageSwipeStartTimestamp = Date.now()
  }

  function finishPageSwipe (clientX, clientY) {
    if (pageSwipeStartX === null || pageSwipeStartY === null) {
      return
    }

    const deltaX = clientX - pageSwipeStartX
    const deltaY = clientY - pageSwipeStartY
    const gestureDurationMs = Date.now() - pageSwipeStartTimestamp

    if (
      gestureDurationMs <= PAGE_SWIPE_MAX_DURATION_MS &&
      Math.abs(deltaX) >= PAGE_SWIPE_MIN_DISTANCE_PX &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      if (deltaX < 0) {
        goToPage(currentPageIndex + 1)
      } else {
        goToPage(currentPageIndex - 1)
      }
    }

    pageSwipeStartX = null
    pageSwipeStartY = null
  }

  function handleEdgeTap (clientX) {
    const viewportWidth = window.innerWidth || 0

    if (clientX <= EDGE_TAP_ZONE_PX) {
      goToPage(currentPageIndex - 1)
      return true
    }

    if (clientX >= viewportWidth - EDGE_TAP_ZONE_PX) {
      goToPage(currentPageIndex + 1)
      return true
    }

    return false
  }

  function isNordatlantikReportInteraction (target) {
    return (
      currentPageIndex === NORDATLANTIK_PAGE_INDEX &&
      target?.closest?.(
        '.nordatlantik-report__situation, .sea-area-filter, .nordatlantik-report__timeseries .ostsee-ts-wrap'
      ) != null
    )
  }

  function isBodenSeewetterReportInteraction (target) {
    return (
      currentPageIndex === BODEN_SEEWETTER_PAGE_INDEX &&
      target?.closest?.(
        '#bodenSeewetterCurrent, #bodenSeewetterMidterm, .boden-seewetter-front-legend'
      ) != null
    )
  }

  function isRegionalSeaReportInteraction (target) {
    const config = getRegionalSeaReportConfigForPageIndex(currentPageIndex)
    return Boolean(
      config &&
        target?.closest?.(
          '.sea-region-report__situation, .sea-area-filter, .sea-region-report__timeseries .ostsee-ts-wrap'
        )
    )
  }

  function isSeaReportInteraction (target) {
    return (
      target?.closest?.('.upperair-legend, .sea-weather-legend, .sea-weather-legend-button') != null ||
      isNordatlantikReportInteraction(target) ||
      isBodenSeewetterReportInteraction(target) ||
      isRegionalSeaReportInteraction(target)
    )
  }

  function getCurrentPageReportScrollTop () {
    if (currentPageIndex === BODEN_SEEWETTER_PAGE_INDEX) {
      return (
        document.querySelector(
          `.page[data-page="${BODEN_SEEWETTER_PAGE_INDEX}"]`
        )?.scrollTop || 0
      )
    }

    if (currentPageIndex === NORDATLANTIK_PAGE_INDEX) {
      return (
        nordatlantikReportElement?.querySelector(
          '.nordatlantik-report__timeseries .ostsee-ts-wrap'
        )?.scrollTop ||
        nordatlantikReportElement?.parentElement?.scrollTop ||
        0
      )
    }

    const config = getRegionalSeaReportConfigForPageIndex(currentPageIndex)
    if (config) {
      const reportElement = document.getElementById(
        `regionalSeaReport-${config.key}`
      )
      return (
        reportElement?.querySelector('.sea-region-report__timeseries .ostsee-ts-wrap')
          ?.scrollTop ||
        reportElement?.parentElement?.scrollTop ||
        0
      )
    }

    return carouselElement?.querySelector('.page:not([inert])')?.scrollTop || 0
  }

  function refreshCurrentPageSeaReport (force = false) {
    if (currentPageIndex === BODEN_SEEWETTER_PAGE_INDEX) {
      return ensureBodenSeewetterPageContent(force)
    }

    if (currentPageIndex === NORDATLANTIK_PAGE_INDEX) {
      return ensureNordatlantikReportContent(force)
    }

    const config = getRegionalSeaReportConfigForPageIndex(currentPageIndex)
    return config
      ? ensureRegionalSeaReportContent(config, force)
      : Promise.resolve()
  }

  function startPullRefresh (clientY) {
    // Only track pull-to-refresh if at top of viewport and on allowed pages
    if (
      getCurrentPageReportScrollTop() === 0 &&
      isPullToRefreshEnabledPage(currentPageIndex)
    ) {
      pullRefreshStartY = clientY
      pullRefreshStartTimestamp = Date.now()
    }
  }

  function finishPullRefresh (clientY) {
    if (pullRefreshStartY === null) {
      return
    }

    const deltaY = clientY - pullRefreshStartY
    const gestureDurationMs = Date.now() - pullRefreshStartTimestamp
    const PULL_REFRESH_MIN_DISTANCE_PX = 60
    const PULL_REFRESH_MAX_DURATION_MS = 800

    // Trigger refresh if pull was downward, fast, and at top
    if (
      deltaY >= PULL_REFRESH_MIN_DISTANCE_PX &&
      gestureDurationMs <= PULL_REFRESH_MAX_DURATION_MS &&
      getCurrentPageReportScrollTop() === 0 &&
      isPullToRefreshEnabledPage(currentPageIndex) &&
      !isLightboxOpen
    ) {
      refreshVisibleImages(true)
      void refreshCurrentPageSeaReport(true)
      void preloadRegionalSeaDataInBackground(true)
    }

    pullRefreshStartY = null
    pullRefreshStartTimestamp = 0
  }

  IMAGE_ELEMENTS.forEach(imageElement => {
    setCardState(imageElement, 'loading')
    const cardElement = imageElement.closest('.card')
    const isInlineZoomCard =
      cardElement?.matches(SEA_INLINE_ZOOM_CARD_SELECTOR)
    if (isInlineZoomCard) {
      initRegionalSeaInlineZoomCard(cardElement)
    } else {
      updateImageKeyboardAccess(imageElement)
      imageElement.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          return
        }
        event.preventDefault()
        openLightboxForImage(imageElement)
      })
    }

    imageElement.addEventListener('load', () => handleImageLoaded(imageElement))

    imageElement.addEventListener('error', () => {
      if (navigator.onLine) {
        setCardState(imageElement, 'error')
      } else {
        const hadPriorLoad =
          imageElement.classList.contains('image-loaded') ||
          Boolean(getLastKnownImageUrl(imageElement))
        setCardState(imageElement, hadPriorLoad ? 'offline' : 'error')
      }
      updateImageKeyboardAccess(imageElement)
    })

    imageElement.addEventListener('click', event => {
      if (cardElement?.matches(SEA_INLINE_ZOOM_CARD_SELECTOR)) {
        event.preventDefault()
        event.stopPropagation()
        return
      }

      // Preserve edge navigation on desktop even when an image covers the edge.
      if (
        !isLightboxOpen &&
        event.detail > 0 &&
        handleEdgeTap(event.clientX)
      ) {
        event.preventDefault()
        event.stopPropagation()
        return
      }

      if (didTriggerLongPress) {
        event.preventDefault()
        event.stopPropagation()
        didTriggerLongPress = false
        return
      }

      openLightboxForImage(imageElement)
    })

    imageElement.addEventListener(
      'touchstart',
      () => startLongPress(imageElement),
      { passive: true }
    )
    imageElement.addEventListener('touchend', cancelLongPress, {
      passive: true
    })
    imageElement.addEventListener('touchcancel', cancelLongPress, {
      passive: true
    })
    imageElement.addEventListener('mousedown', () =>
      startLongPress(imageElement)
    )
    imageElement.addEventListener('mouseup', cancelLongPress)
    imageElement.addEventListener('mouseleave', cancelLongPress)
  })

  window.addEventListener('online', () => {
    updateOfflineUi()
    void preloadWetterlageInBackground()
    void preloadRegionalSeaDataInBackground(true)
    void refreshCurrentPageSeaReport(true)
    IMAGE_ELEMENTS.forEach(imageElement => {
      const cardElement = imageElement.closest('.card')
      const statusBadge = cardElement?.querySelector('.card-status')
      const hadError = statusBadge?.classList.contains('card-status--error')
      const wasOffline = statusBadge?.classList.contains('card-status--offline')
      if (hadError || wasOffline) {
        setCardState(imageElement, 'loading')
        const timestamp = Date.now()
        const imageUrl = buildImageUrl(imageElement, timestamp)
        if (imageUrl) {
          imageElement.src = imageUrl
          updateImageKeyboardAccess(imageElement)
        }
      }
    })
    refreshVisibleImages()
  })

  window.addEventListener('offline', () => {
    updateOfflineUi()
    lastImageStatesBeforeOffline.clear()

    if (currentPageIndex === NORDATLANTIK_PAGE_INDEX) {
      const cachedReport = getCachedNordatlantikReport()
      renderNordatlantikReport(
        cachedReport,
        cachedReport
          ? 'offline'
          : 'Offline: kein gespeicherter Streckenwetterbericht verfügbar.'
      )
    }
    const regionalReportConfig =
      getRegionalSeaReportConfigForPageIndex(currentPageIndex)
    if (regionalReportConfig) {
      const cachedReport = getCachedRegionalSeaReport(regionalReportConfig)
      renderRegionalSeaReport(
        regionalReportConfig,
        cachedReport,
        cachedReport
          ? 'offline'
          : `Offline: Keine gespeicherte ${regionalReportConfig.label}-Zeitreihe verfügbar.`
      )
    }

    IMAGE_ELEMENTS.forEach(imageElement => {
      const pageElement = imageElement.closest('.page')
      if (
        pageElement &&
        Number(pageElement.dataset.page) === currentPageIndex
      ) {
        const cardElement = imageElement.closest('.card')
        const statusBadge = cardElement?.querySelector('.card-status')
        if (statusBadge) {
          lastImageStatesBeforeOffline.set(imageElement, statusBadge.className)
        }
        setCardState(imageElement, 'offline')
      }
    })
  })

  installHintCloseButton?.addEventListener('click', () => {
    installHintElement.classList.add('is-hidden')
  })

  lightboxPreviousButton?.addEventListener('click', event => {
    event.stopPropagation()
    showPreviousLightboxImage()
  })

  lightboxNextButton?.addEventListener('click', event => {
    event.stopPropagation()
    showNextLightboxImage()
  })

  lightboxElement.addEventListener('click', event => {
    if (event.target === lightboxElement) {
      closeLightbox()
    }
  })

  lightboxWeatherlageElement?.addEventListener('click', event => {
    const toggleButton = event.target.closest('.ostsee-ts-toggle')
    if (toggleButton) {
      event.stopPropagation()
      const shellElement = toggleButton.closest('.ostsee-ts-shell')
      const isCollapsed = shellElement
        ? !shellElement.classList.contains('is-collapsed')
        : false
      setOstseeTimeseriesToggleState(isCollapsed)
      return
    }

    event.stopPropagation()
  })

  lightboxWeatherlageElement?.addEventListener(
    'touchstart',
    event => {
      event.stopPropagation()
    },
    { passive: true }
  )

  lightboxWeatherlageElement?.addEventListener(
    'wheel',
    event => {
      event.stopPropagation()
    },
    { passive: true }
  )

  lightboxImageElement.addEventListener('click', event => {
    event.stopPropagation()
    if (isLightboxOpen) {
      showLightboxNavigationTemporarily()
    }
  })

  lightboxImageElement.addEventListener(
    'wheel',
    event => {
      if (!isLightboxOpen) {
        return
      }

      event.preventDefault()

      const zoomDelta =
        event.deltaY < 0 ? LIGHTBOX_WHEEL_STEP : -LIGHTBOX_WHEEL_STEP
      lightboxScale = Math.min(
        LIGHTBOX_MAX_SCALE,
        Math.max(LIGHTBOX_MIN_SCALE, lightboxScale + zoomDelta)
      )

      if (lightboxScale === LIGHTBOX_MIN_SCALE) {
        lightboxOffsetX = 0
        lightboxOffsetY = 0
      }

      applyLightboxTransform('strict')
      showLightboxNavigationTemporarily()
    },
    { passive: false }
  )

  lightboxImageElement.addEventListener('pointerdown', event => {
    if (!isLightboxOpen || lightboxScale < LIGHTBOX_PAN_MIN_SCALE) {
      return
    }

    isDraggingLightboxImage = true
    beginLightboxPanGesture(event.clientX, event.clientY)
    dragOriginX = event.clientX - lightboxOffsetX
    dragOriginY = event.clientY - lightboxOffsetY

    if (lightboxImageElement.setPointerCapture) {
      lightboxImageElement.setPointerCapture(event.pointerId)
    }
  })

  lightboxImageElement.addEventListener('pointermove', event => {
    if (
      !isLightboxOpen ||
      !isDraggingLightboxImage ||
      lightboxScale < LIGHTBOX_PAN_MIN_SCALE
    ) {
      return
    }

    markLightboxPanGesture(event.clientX, event.clientY)
    lightboxOffsetX = event.clientX - dragOriginX
    lightboxOffsetY = event.clientY - dragOriginY
    applyLightboxTransform('elastic')
    event.preventDefault()
  })

  lightboxImageElement.addEventListener('pointerup', () => {
    isDraggingLightboxImage = false
    endLightboxPanGesture()
  })

  lightboxImageElement.addEventListener('pointercancel', () => {
    isDraggingLightboxImage = false
    endLightboxPanGesture()
  })

  lightboxImageElement.addEventListener(
    'touchstart',
    event => {
      if (!isLightboxOpen) {
        return
      }

      if (event.touches.length === 2) {
        pinchStartDistance = getTouchDistance(event.touches)
        pinchStartScale = lightboxScale
        didRunPinchGesture = true
        return
      }

      if (
        event.touches.length === 1 &&
        lightboxScale >= LIGHTBOX_PAN_MIN_SCALE
      ) {
        panStartOffsetX = event.touches[0].clientX - lightboxOffsetX
        panStartOffsetY = event.touches[0].clientY - lightboxOffsetY
        beginLightboxPanGesture(
          event.touches[0].clientX,
          event.touches[0].clientY
        )
      }

      const changedTouch = event.changedTouches[0]
      startLightboxSwipe(changedTouch.clientX, changedTouch.clientY)
    },
    { passive: true }
  )

  lightboxImageElement.addEventListener(
    'touchmove',
    event => {
      if (!isLightboxOpen) {
        return
      }

      if (event.touches.length === 2) {
        const currentTouchDistance = getTouchDistance(event.touches)
        const imageRect = lightboxImageElement.getBoundingClientRect()
        const centerX =
          (event.touches[0].clientX + event.touches[1].clientX) / 2
        const centerY =
          (event.touches[0].clientY + event.touches[1].clientY) / 2
        const offsetX = centerX - imageRect.left
        const offsetY = centerY - imageRect.top
        const nextScale = Math.min(
          LIGHTBOX_MAX_SCALE,
          Math.max(
            LIGHTBOX_MIN_SCALE,
            pinchStartScale * (currentTouchDistance / pinchStartDistance)
          )
        )
        const scaleRatio = nextScale / lightboxScale

        lightboxOffsetX = offsetX - (offsetX - lightboxOffsetX) * scaleRatio
        lightboxOffsetY = offsetY - (offsetY - lightboxOffsetY) * scaleRatio
        lightboxScale = nextScale

        if (lightboxScale === LIGHTBOX_MIN_SCALE) {
          lightboxOffsetX = 0
          lightboxOffsetY = 0
        }

        applyLightboxTransform('elastic')
        event.preventDefault()
        return
      }

      if (
        event.touches.length === 1 &&
        lightboxScale >= LIGHTBOX_PAN_MIN_SCALE
      ) {
        markLightboxPanGesture(
          event.touches[0].clientX,
          event.touches[0].clientY
        )
        lightboxOffsetX = event.touches[0].clientX - panStartOffsetX
        lightboxOffsetY = event.touches[0].clientY - panStartOffsetY
        applyLightboxTransform('elastic')
        event.preventDefault()
      }
    },
    { passive: false }
  )

  lightboxImageElement.addEventListener(
    'touchend',
    event => {
      if (!isLightboxOpen) {
        return
      }

      const now = Date.now()

      if (didRunPinchGesture && event.touches.length === 0) {
        didRunPinchGesture = false
        endLightboxPanGesture()
        if (lightboxScale < 1.02) {
          resetLightboxZoom()
        }
        return
      }

      if (event.changedTouches.length !== 1) {
        return
      }

      const changedTouch = event.changedTouches[0]
      endLightboxPanGesture()

      if (now - lastTapTimestamp < LIGHTBOX_DOUBLE_TAP_DELAY_MS) {
        if (lightboxScale > 1) {
          resetLightboxZoom()
        } else {
          lightboxScale = LIGHTBOX_DOUBLE_TAP_SCALE
          lightboxOffsetX = 0
          lightboxOffsetY = 0
          applyLightboxTransform()
        }

        showLightboxNavigationTemporarily()
      } else {
        const deltaX = changedTouch.clientX - lightboxSwipeStartX
        const deltaY = changedTouch.clientY - lightboxSwipeStartY
        const gestureDurationMs = now - lightboxSwipeStartTimestamp
        const isFastEnough =
          gestureDurationMs <= LIGHTBOX_CLOSE_SWIPE_MAX_DURATION_MS
        const isMostlyVertical = Math.abs(deltaY) > Math.abs(deltaX)
        const isSwipeDown = deltaY > LIGHTBOX_CLOSE_SWIPE_MIN_DISTANCE_PX

        if (didLightboxPanInGesture) {
          didLightboxPanInGesture = false
          lastTapTimestamp = now
          return
        }

        // Swipe down is the explicit mobile exit from the zoomed image view.
        if (isFastEnough && isMostlyVertical && isSwipeDown) {
          closeLightbox()
          lastTapTimestamp = now
          return
        }

        finishLightboxSwipe(changedTouch.clientX, changedTouch.clientY)
      }

      lastTapTimestamp = now
    },
    { passive: true }
  )

  viewportElement.addEventListener(
    'touchstart',
    event => {
      if (isLightboxOpen) {
        return
      }

      const inlineZoomCard = event.target.closest?.(
        SEA_INLINE_ZOOM_CARD_SELECTOR
      )
      if (inlineZoomCard) {
        const regionalState =
          regionalSeaInlineZoomStates.get(inlineZoomCard)
        if (regionalState?.scale > 1 || regionalState?.didGesture) {
          pageSwipeStartX = null
          pageSwipeStartY = null
          pullRefreshStartY = null
          return
        }
      }

      if (isSeaReportInteraction(event.target)) {
        pageSwipeStartX = null
        pageSwipeStartY = null
        pullRefreshStartY = null
        return
      }

      const changedTouch = event.changedTouches[0]
      startPageSwipe(changedTouch.clientX, changedTouch.clientY)
      startPullRefresh(changedTouch.clientY)
    },
    { passive: true }
  )

  viewportElement.addEventListener(
    'touchend',
    event => {
      if (isLightboxOpen) {
        return
      }

      const inlineZoomCard = event.target.closest?.(
        SEA_INLINE_ZOOM_CARD_SELECTOR
      )
      if (inlineZoomCard) {
        const regionalState =
          regionalSeaInlineZoomStates.get(inlineZoomCard)
        if (regionalState?.scale > 1 || regionalState?.didGesture) {
          pageSwipeStartX = null
          pageSwipeStartY = null
          pullRefreshStartY = null
          return
        }
      }

      if (isSeaReportInteraction(event.target)) {
        pageSwipeStartX = null
        pageSwipeStartY = null
        pullRefreshStartY = null
        return
      }

      const changedTouch = event.changedTouches[0]
      finishPageSwipe(changedTouch.clientX, changedTouch.clientY)
      finishPullRefresh(changedTouch.clientY)
    },
    { passive: true }
  )

  viewportElement.addEventListener(
    'pointerup',
    event => {
      if (isLightboxOpen) {
        return
      }

      if (event.target.closest?.('a, button, summary, details')) {
        return
      }

      if (event.target.closest?.(SEA_INLINE_ZOOM_CARD_SELECTOR)) {
        return
      }

      if (isSeaReportInteraction(event.target)) {
        return
      }

      if (event.pointerType === 'touch' && !getOpenSeaAreaFilterToggle()) {
        handleEdgeTap(event.clientX)
      }
    },
    { passive: true }
  )

  viewportElement.addEventListener('click', event => {
    if (isLightboxOpen) {
      return
    }

    if (event.target.closest('a, button, summary, details')) {
      return
    }

    if (event.target.closest('img[data-base][data-path]')) {
      return
    }

    if (isSeaReportInteraction(event.target)) {
      return
    }

    handleEdgeTap(event.clientX)
  })

  function isArrowLeft (event) {
    return event.key === 'ArrowLeft' || event.code === 'ArrowLeft'
  }

  function isArrowRight (event) {
    return event.key === 'ArrowRight' || event.code === 'ArrowRight'
  }

  let climateTouchOutsideToggle = false
  document.addEventListener('pointerdown', event => {
    // Touch hit adjustment can redirect a tap just below the name to its button.
    climateTouchOutsideToggle = event.pointerType === 'touch' &&
      !document.elementFromPoint(event.clientX, event.clientY)?.closest('.water-climate__toggle')
  }, true)

  document.addEventListener('click', event => {
    const toggle = event.target.closest('.water-climate__toggle')
    if (toggle && (event.detail === 0 || !climateTouchOutsideToggle)) {
      setWaterClimateExpanded(toggle, toggle.getAttribute('aria-expanded') !== 'true')
    }
    climateTouchOutsideToggle = false
  })

  // Capture before cards, playback controls and the carousel handle the same click.
  document.addEventListener('click', event => {
    if (isLightboxOpen || event.detail === 0) return
    if (
      bodenFrontLegendElement?.open &&
      !bodenFrontLegendElement.contains(event.target)
    ) {
      event.preventDefault()
      event.stopPropagation()
      bodenFrontLegendElement.open = false
      return
    }
    const toggle = getOpenSeaAreaFilterToggle()
    if (!toggle || toggle.closest('.sea-area-filter').contains(event.target)) return
    event.preventDefault()
    event.stopPropagation()
    closeSeaAreaFilter(toggle)
  }, true)

  document.addEventListener('keydown', event => {
    if (feedbackDialogElement.open) {
      return
    }

    if (event.key === 'Escape' && isLightboxOpen) {
      closeLightbox()
      return
    }

    if (isLightboxOpen) {
      if (event.key === 'Tab') {
        trapLightboxTab(event)
        return
      }

      if (isArrowLeft(event)) {
        event.preventDefault()
        showPreviousLightboxImage()
        return
      }

      if (isArrowRight(event)) {
        event.preventDefault()
        showNextLightboxImage()
        return
      }

      return
    }

    if (pageOverviewIsOpen) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePageOverview()
        return
      }

      const currentItem = event.target.closest('.page-overview__item')
      if (currentItem && (isArrowLeft(event) || isArrowRight(event))) {
        const items = getPageOverviewItems()
        const currentIndex = items.indexOf(currentItem)
        const nextIndex = Math.max(
          0,
          Math.min(items.length - 1, currentIndex + (isArrowRight(event) ? 1 : -1))
        )
        if (nextIndex !== currentIndex) {
          event.preventDefault()
          focusPageOverviewItem(items[nextIndex])
        }
        return
      }
    }

    if (event.key === 'Escape') {
      if (activeSeaWeatherLegend) {
        event.preventDefault()
        activeSeaWeatherLegend.close()
        return
      }
      const toggle = getOpenSeaAreaFilterToggle()
      if (toggle) {
        event.preventDefault()
        closeSeaAreaFilter(toggle)
        return
      }
    }

    if (
      event.target.closest(
        'button, input, select, textarea, a, [contenteditable="true"], summary, details'
      ) || event.target.closest('.sea-weather-legend')
    ) {
      return
    }

    if (isArrowLeft(event)) {
      event.preventDefault()
      goToPage(currentPageIndex - 1)
    }

    if (isArrowRight(event)) {
      event.preventDefault()
      goToPage(currentPageIndex + 1)
    }
  })

  if ('serviceWorker' in navigator) {
    const hadServiceWorkerController = Boolean(navigator.serviceWorker.controller)

    navigator.serviceWorker.addEventListener('message', event => {
      if (event.data?.type === SERVICE_WORKER_IMAGE_FALLBACK_MESSAGE) {
        markServiceWorkerCachedImage(event.data.url)
      }
    })

    // Maps loaded before the first SW takeover bypassed its cache.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadServiceWorkerController) {
        cacheLoadedImagesThroughServiceWorker()
      }
    })

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Service worker support is optional for the app to work.
      })
      void unregisterLegacyServiceWorker()
    })
  }

  initTheme()
  initInstallHint()
  initExternalLinks()

  if (ENABLE_BODEN_UTC_SCENARIO_TEST) {
    runBodenUtcScenarioTest()
  }

  updateOfflineUi()
  void preloadWetterlageInBackground()
  goToPage(getInitialCarouselPageIndex())
  if (document.documentElement.classList.contains('carousel-restoring')) {
    carouselElement?.getBoundingClientRect()
    document.documentElement.classList.remove('carousel-restoring')
  }
  void preloadRegionalSeaDataInBackground(true)
  refreshVisibleImages()

  window.setInterval(
    updateNordatlantikCurrentTimeColumn,
    NORDATLANTIK_CURRENT_SLOT_UPDATE_INTERVAL_MS
  )
  window.setInterval(() => {
    REGIONAL_SEA_REPORT_CONFIGS.forEach(
      updateRegionalSeaReportCurrentTimeColumn
    )
  }, NORDATLANTIK_CURRENT_SLOT_UPDATE_INTERVAL_MS)

  window.setInterval(() => {
    if (
      !isLightboxOpen &&
      currentPageIndex !== TEXT_PAGE_INDEX &&
      getPageImages(currentPageIndex).length > 0
    ) {
      refreshVisibleImages()
    }
    if (!isLightboxOpen) {
      void refreshCurrentPageSeaReport()
    }
  }, REFRESH_INTERVAL_MS)
})
