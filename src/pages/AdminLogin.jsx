import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn, ArrowRight } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import { DEPARTMENTS } from '../lib/departments.js'
import { supabase, isSupabaseConfigured, SUPABASE_NOT_CONFIGURED } from '../lib/supabaseClient.js'
import { setAdminSession, isAdminAuthed, onAdminSessionChange } from '../lib/adminSession.js'

function AdminLogin() {
  const navigate = useNavigate()

  const [authed, setAuthed] = useState(() => isAdminAuthed())
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [dept, setDept] = useState('')

  const mountedRef = useRef(true)
  useEffect(() => {
    mountedRef.current = true
    const unsubscribe = onAdminSessionChange(() => {
      if (mountedRef.current) setAuthed(isAdminAuthed())
    })
    return () => {
      mountedRef.current = false
      unsubscribe()
    }
  }, [])

  async function handleLogin(event) {
    event.preventDefault()
    if (pending) return

    if (!isSupabaseConfigured || !supabase) {
      setError(SUPABASE_NOT_CONFIGURED)
      return
    }

    const id = username.trim()
    if (!id || !password) {
      setError('Invalid ID/Password')
      return
    }

    setPending(true)
    setError('')

    const { data, error: rpcError } = await supabase.rpc('check_admin', {
      p_username: id,
      p_password: password,
    })

    if (!mountedRef.current) return
    setPending(false)

    if (rpcError) {
      setError(rpcError.message || 'Could not sign in. Please try again.')
      return
    }

    if (data !== true) {
      setError('Invalid ID/Password')
      return
    }

    setAdminSession(id, password)
    setPassword('')
    setAuthed(true)
  }

  function handleContinue(event) {
    event.preventDefault()
    if (!dept) return
    navigate('/admin/dashboard?dept=' + dept)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="Department Admin Portal"
        subtitle={
          authed
            ? 'Select your department to update the information students see in the assistant.'
            : 'Sign in with your admin ID and password to continue.'
        }
      />

      {authed ? (
        <form
          onSubmit={handleContinue}
          className="mt-8 max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
        >
          <label htmlFor="dept" className="block text-sm font-medium text-slate-700">
            Department
          </label>
          <select
            id="dept"
            value={dept}
            onChange={(event) => setDept(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          >
            <option value="">Choose a department</option>
            {DEPARTMENTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!dept}
            className="mt-5 inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
          >
            <ArrowRight className="w-4 h-4" />
            Continue
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleLogin}
          className="mt-8 max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
        >
          <label htmlFor="username" className="block text-sm font-medium text-slate-700">
            Admin ID
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          />

          <label htmlFor="password" className="mt-5 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          />

          <button
            type="submit"
            disabled={pending}
            className="mt-5 inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
          >
            <LogIn className="w-4 h-4" />
            {pending ? 'Signing in…' : 'Login'}
          </button>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </form>
      )}
    </div>
  )
}

export default AdminLogin
