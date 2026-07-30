import { Link, useParams } from 'react-router-dom'
import {
  GraduationCap,
  FileText,
  Award,
  Home,
  CreditCard,
  FileCheck,
  IdCard,
  BookOpen,
  LayoutGrid,
  Check,
  CheckCircle2,
  MapPin,
  Clock,
  Timer,
  ChevronRight,
  FileQuestion,
} from 'lucide-react'
import EmptyState from '../components/EmptyState.jsx'
import services from '../data/services.js'

const icons = {
  GraduationCap,
  FileText,
  Award,
  Home,
  CreditCard,
  FileCheck,
  IdCard,
  BookOpen,
}

function ServiceDetail() {
  const { id } = useParams()
  const service = services.find((item) => item.id === id)

  if (!service) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <EmptyState
          icon={FileQuestion}
          title="Service not found"
          description="We could not find that service. It may have been renamed or the link is incorrect."
          action={
            <Link
              to="/services"
              className="bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
            >
              Back to all services
            </Link>
          }
        />
      </div>
    )
  }

  const Icon = icons[service.icon] || LayoutGrid

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-slate-600">
        <Link to="/" className="hover:text-blue-600 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        <Link to="/services" className="hover:text-blue-600 transition-colors">
          Services
        </Link>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-medium break-words">{service.name}</span>
      </nav>

      <div className="mt-6 flex items-start gap-4">
        <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 grid place-items-center shrink-0">
          <Icon className="w-6 h-6" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 break-words">{service.name}</h1>
          <p className="mt-2 text-slate-600">{service.tagline}</p>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2 grid gap-6">
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="font-semibold text-slate-900">Required documents</h2>
            <ul className="mt-4 grid gap-3">
              {service.documents.map((document) => (
                <li key={document} className="flex items-start gap-3 text-slate-600">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <span className="min-w-0 break-words">{document}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="font-semibold text-slate-900">Steps to follow</h2>
            <ol className="mt-4 grid gap-4">
              {service.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 grid place-items-center text-sm font-semibold shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-slate-600 pt-1.5 min-w-0 break-words">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900">Where to go</h2>
          <dl className="mt-4 grid gap-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <dt className="text-slate-400">Office</dt>
                <dd className="text-slate-600 break-words">{service.office}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <dt className="text-slate-400">Timing</dt>
                <dd className="text-slate-600">{service.timing}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Timer className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <dt className="text-slate-400">Processing time</dt>
                <dd className="text-slate-600">{service.processingTime}</dd>
              </div>
            </div>
          </dl>

          <Link
            to={'/new-request?category=' + encodeURIComponent(service.name)}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
          >
            <Check className="w-4 h-4" />
            Raise a request for this service
          </Link>
        </aside>
      </div>
    </div>
  )
}

export default ServiceDetail
