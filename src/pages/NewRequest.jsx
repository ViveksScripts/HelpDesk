import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Copy, CheckCircle2 } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import services from '../data/services.js'
import { addTicket } from '../lib/storage.js'

const inputClass =
  'w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50'
const errorInputClass =
  'w-full rounded-xl border border-red-400 px-4 py-3 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-50'

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your full name.'
  if (values.enrollment.trim() && values.enrollment.trim().length < 6)
    errors.enrollment = 'Enrollment number must be at least 6 characters.'
  if (!values.category) errors.category = 'Please select a service category.'
  if (!values.description.trim()) errors.description = 'Please describe your issue.'
  return errors
}

function NewRequest() {
  const [searchParams] = useSearchParams()
  const requested = searchParams.get('category') || ''
  const prefilled = services.find((service) => service.name === requested)

  const [values, setValues] = useState({
    name: '',
    enrollment: '',
    category: prefilled ? prefilled.name : '',
    description: '',
  })
  const [errors, setErrors] = useState({})
  const [ticket, setTicket] = useState(null)
  const [copied, setCopied] = useState(false)

  function setField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) {
      const next = validate({ ...values, [field]: value })
      setErrors((current) => {
        const updated = { ...current }
        if (!next[field]) delete updated[field]
        else updated[field] = next[field]
        return updated
      })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setTicket(
      addTicket({
        name: values.name.trim(),
        enrollment: values.enrollment.trim(),
        category: values.category,
        description: values.description.trim(),
      })
    )
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(ticket.id)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="Raise a Request"
        subtitle="Tell us what you need and get a ticket ID you can track."
      />

      <div className="mt-8 max-w-2xl">
        {ticket ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            <span className="mx-auto w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 grid place-items-center">
              <CheckCircle2 className="w-6 h-6" />
            </span>
            <h3 className="mt-4 text-xl font-semibold text-slate-900">Request submitted</h3>
            <p className="mt-2 text-slate-600">
              Save this ticket ID. You can use it any time to track your request.
            </p>
            <p className="mt-6 font-mono text-3xl sm:text-4xl font-bold tracking-tight text-blue-600">
              {ticket.id}
            </p>
            <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-xl px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy ticket ID'}
              </button>
              <Link
                to="/track"
                className="inline-flex items-center justify-center bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
              >
                Track this ticket
              </Link>
              <Link
                to="/"
                className="inline-flex items-center justify-center bg-white border border-slate-200 rounded-xl px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                Back to home
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 grid gap-5"
          >
            <div>
              <label htmlFor="name" className="block font-medium text-slate-900">
                Full name
              </label>
              <input
                id="name"
                type="text"
                value={values.name}
                onChange={(event) => setField('name', event.target.value)}
                placeholder="e.g. Aman Verma"
                className={`mt-2 ${errors.name ? errorInputClass : inputClass}`}
              />
              {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="enrollment" className="block font-medium text-slate-900">
                Enrollment number <span className="text-sm font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="enrollment"
                type="text"
                value={values.enrollment}
                onChange={(event) => setField('enrollment', event.target.value)}
                placeholder="e.g. CSJM21BCA045"
                className={`mt-2 ${errors.enrollment ? errorInputClass : inputClass}`}
              />
              {errors.enrollment && <p className="mt-2 text-sm text-red-600">{errors.enrollment}</p>}
            </div>

            <div>
              <label htmlFor="category" className="block font-medium text-slate-900">
                Service category
              </label>
              <select
                id="category"
                value={values.category}
                onChange={(event) => setField('category', event.target.value)}
                className={`mt-2 ${errors.category ? errorInputClass : inputClass}`}
              >
                <option value="">Select a service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.name}>
                    {service.name}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-2 text-sm text-red-600">{errors.category}</p>}
            </div>

            <div>
              <label htmlFor="description" className="block font-medium text-slate-900">
                Describe your issue
              </label>
              <textarea
                id="description"
                rows={5}
                value={values.description}
                onChange={(event) => setField('description', event.target.value)}
                placeholder="Share the details so the right office can help you faster."
                className={`mt-2 ${errors.description ? errorInputClass : inputClass}`}
              />
              {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description}</p>}
            </div>

            <div>
              <button
                type="submit"
                className="bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
              >
                Submit request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default NewRequest
