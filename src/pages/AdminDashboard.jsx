import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShieldAlert, Save } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { DEPARTMENTS, getDepartment, saveDepartment, hasAnyData } from '../lib/departments.js'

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
  const deptId = searchParams.get('dept') || ''
  const dept = DEPARTMENTS.find((item) => item.id === deptId) || null

  const [form, setForm] = useState(BLANK)
  const [saved, setSaved] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!dept) return
    const record = getDepartment(dept.id)
    const next = record ? { ...BLANK, ...record } : { ...BLANK }
    if (!hasAnyData(next)) next.departmentName = dept.label
    setForm(next)
    setSaved(false)
  }, [dept])

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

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
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    saveDepartment(dept.id, form)
    setSaved(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setSaved(false), 4000)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title={dept.label + ' Dashboard'}
        subtitle="Update the details students receive from the AI Assistant."
        action={
          <Link to="/admin" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
            Switch department
          </Link>
        }
      />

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
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          {saved && <p className="text-sm text-emerald-600">Saved. Students now see this information.</p>}
        </div>
      </form>
    </div>
  )
}

export default AdminDashboard
