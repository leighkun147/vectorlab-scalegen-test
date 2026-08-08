import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const BUILD_ID = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : String(Date.now())

/**
 * Telegram WebViews cache Mini App documents aggressively.
 * Force a one-time navigation onto a unique URL whenever the build changes
 * (and once per WebView session) so HTML/JS are fetched fresh.
 */
function bustTelegramCache() {
  try {
    const url = new URL(window.location.href)
    const bootKey = 'viewer_app_boot_build'
    const alreadyBooted = sessionStorage.getItem(bootKey) === BUILD_ID
    const urlMatches = url.searchParams.get('b') === BUILD_ID

    if (alreadyBooted && urlMatches) return false

    sessionStorage.setItem(bootKey, BUILD_ID)
    url.searchParams.set('b', BUILD_ID)
    url.searchParams.set('_t', String(Date.now()))
    window.location.replace(url.toString())
    return true
  } catch (_) {
    return false
  }
}

if (bustTelegramCache()) {
  // Stop React boot until the fresh navigation completes.
} else {
  window.__VIEWER_BUILD_ID__ = BUILD_ID
  console.info('[viewer-app] build', BUILD_ID)

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App buildId={BUILD_ID} />
    </StrictMode>,
  )
}
