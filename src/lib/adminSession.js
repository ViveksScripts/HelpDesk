// Admin session state. The credentials are kept because `save_department`
// re-verifies them server-side on every write (there is no Supabase Auth
// session here). All access is guarded so unavailable localStorage degrades to
// "not logged in" instead of throwing.
const AUTH_KEY = 'shd_admin_authed'
const CREDS_KEY = 'shd_admin_creds'

const SESSION_EVENT = 'shd-admin-session-change'

function notifySessionChange() {
  try {
    window.dispatchEvent(new Event(SESSION_EVENT))
  } catch {
    // ignore unavailable window
  }
}

export function onAdminSessionChange(callback) {
  const handleStorage = (event) => {
    if (!event.key || event.key === AUTH_KEY || event.key === CREDS_KEY) {
      callback()
    }
  }
  window.addEventListener(SESSION_EVENT, callback)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(SESSION_EVENT, callback)
    window.removeEventListener('storage', handleStorage)
  }
}

export function setAdminSession(username, password) {
  try {
    window.localStorage.setItem(AUTH_KEY, '1')
    window.localStorage.setItem(CREDS_KEY, JSON.stringify({ username, password }))
    notifySessionChange()
    return true
  } catch {
    return false
  }
}

export function isAdminAuthed() {
  try {
    return window.localStorage.getItem(AUTH_KEY) === '1'
  } catch {
    return false
  }
}

export function getAdminCredentials() {
  try {
    const raw = window.localStorage.getItem(CREDS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    if (!parsed.username || !parsed.password) return null
    return { username: String(parsed.username), password: String(parsed.password) }
  } catch {
    return null
  }
}

export function clearAdminSession() {
  try {
    window.localStorage.removeItem(AUTH_KEY)
    window.localStorage.removeItem(CREDS_KEY)
    notifySessionChange()
    return true
  } catch {
    return false
  }
}
