import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ShieldAlert, Save, LogOut } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { DEPARTMENTS, getDepartment, saveDepartmentRemote, hasAnyData } from '../lib/departments.js'
import { isAdminAuthed, getAdminCredentials, clearAdminSession } from '../lib/adminSession.js'

const FIELDS = [
  { key: 'departmentName', label: 'Department Name', type: 'text' },
  { key: 'admissionStart', label: 'Admission Start Date', type: 'date' },
  { key: 'admissionEnd', label: 'Admission End Date', type: 'date' },
  { key: 'admissionFee', label: 'Admission Fee', type: 'text' },
  { key: 'courseFee', label: 'Course Fee', type: 'text' },
  { key: 'officeTiming', label: 'Office Timing', type: 'text' },
  { key: 'contactNumber', label: 'Contact Number', type: 'text' },
  { key: 'documents', label: 'Required Documents', type: 'textarea' },
  { key: 'notice', label: 'Important Notice', type: 'textarea' },
]

const BLANK = {
  departmentName: '',
  admissionStart: '',
  admissionEnd: '',
  admissionFee: '',
  courseFee: '',
  officeTiming: '',
  contactNumber: '',
  documents: '',
  notice: '',
}

function AdminDashboard() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const deptId = searchParams.get('dept') || ''
  const dept = DEPARTMENTS.find((item) => item.id === deptId) || null

  const authed = isAdminAuthed()

  const [form, setForm] = useState(BLANK)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const timerRef = useRef(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!dept || !authed) return

    let cancelled = false
    setLoading(true)
    setSaved(false)
    setError('')

    getDepartment(dept.id).then((record) => {
      if (cancelled || !mountedRef.current) return
      const next = record ? { ...BLANK, ...record } : { ...BLANK }
      if (!hasAnyData(next)) next.departmentName = dept.label
      setForm(next)
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [dept, authed])

  if (!authed) return <Navigate to="/admin" replace />

  if (!dept) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <EmptyState
          icon={ShieldAlert}
          title="No department selected"
          description="Choose a department from the admin portal to edit its information."
          action={
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
            >
              Go to Department Admin Portal
            </Link>
          }
        />
      </div>
    )
  }

  function update(key, value) {
    setSaved(false)
    setError('')
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleLogout() {
    clearAdminSession()
    navigate('/admin', { replace: true })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    setSaving(true)
    setSaved(false)
    setError('')

    const result = await saveDepartmentRemote(getAdminCredentials(), dept.id, form)

    if (!mountedRef.current) return
    setSaving(false)

    if (!result.ok) {
      setError(result.message)
      return
    }

    setSaved(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      if (mountedRef.current) setSaved(false)
    }, 4000)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title={dept.label + ' Dashboard'}
        subtitle="Update the details students receive from the AI Assistant."
        action={
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
              Switch department
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        }
      />

      {loading ? (
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <p className="text-sm text-slate-500">Loading current information…</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label htmlFor={field.key} className="block text-sm font-medium text-slate-700">
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    id={field.key}
                    rows={3}
                    value={form[field.key]}
                    onChange={(event) => update(field.key, event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                ) : (
                  <input
                    id={field.key}
                    type={field.type}
                    value={form[field.key]}
                    onChange={(event) => update(field.key, event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save'}
            </button>
            {saved && <p className="text-sm text-emerald-600">Saved. Students now see this information.</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        </form>
      )}
    </div>
  )
}

export default AdminDashboard
