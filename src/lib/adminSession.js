// Admin session state. The credentials are kept because `save_department`
// re-verifies them server-side on every write (there is no Supabase Auth
// session here). All access is guarded so unavailable localStorage degrades to
// "not logged in" instead of throwing.
const AUTH_KEY = 'shd_admin_authed'
const CREDS_KEY = 'shd_admin_creds'

export function setAdminSession(username, password) {
  try {
    window.localStorage.setItem(AUTH_KEY, '1')
    window.localStorage.setItem(CREDS_KEY, JSON.stringify({ username, password }))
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
    return true
  } catch {
    return false
  }
}
