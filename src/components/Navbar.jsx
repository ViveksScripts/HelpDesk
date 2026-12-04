import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { GraduationCap, LogOut, Menu, Shield, X } from 'lucide-react'
import { clearAdminSession, isAdminAuthed, onAdminSessionChange } from '../lib/adminSession.js'

const links = [
  { to: '/', label: 'Home' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/services', label: 'Services' },
  { to: '/track', label: 'Track' },
]

function Navbar() {
  const [open, setOpen] = useState(false)
  const [authed, setAuthed] = useState(() => isAdminAuthed())
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // close the mobile panel whenever the route changes
  useEffect(() => {
    setOpen(false)
    setAuthed(isAdminAuthed())
  }, [pathname])

  useEffect(() => {
    return onAdminSessionChange(() => {
      setAuthed(isAdminAuthed())
    })
  }, [])

  function handleLogout() {
    clearAdminSession()
    setOpen(false)
    navigate('/admin', { replace: true })
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'text-blue-600 bg-blue-50'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`

  const mobileLinkClass = ({ isActive }) =>
    `block px-3 py-3 rounded-lg text-base font-medium transition-colors ${
      isActive
        ? 'text-blue-600 bg-blue-50'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`

  // secondary/staff action, matches both /admin and /admin/dashboard
  const adminClass = ({ isActive }) =>
    `hidden sm:inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 border-blue-200 text-blue-600'
        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
    }`

  const mobileAdminClass = ({ isActive }) =>
    `flex items-center justify-center gap-2 rounded-xl border px-5 py-3 font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 border-blue-200 text-blue-600'
        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
    }`

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="font-semibold text-slate-900">CSJMU Sahayak</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <NavLink to="/admin" className={adminClass}>
              <Shield className="w-4 h-4" />
              Admin
            </NavLink>
            {authed ? (
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            ) : (
              <Link
                to="/new-request"
                className="hidden md:inline-flex bg-blue-600 text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Raise Request
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="md:hidden w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 grid place-items-center hover:bg-slate-50 transition-colors"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-slate-200 py-3 space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={mobileLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/admin" className={mobileAdminClass}>
              <Shield className="w-4 h-4" />
              Admin
            </NavLink>
            {authed ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            ) : (
              <Link
                to="/new-request"
                className="block text-center bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
              >
                Raise Request
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}

export default Navbar
