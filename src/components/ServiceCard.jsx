import { Link } from 'react-router-dom'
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
} from 'lucide-react'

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

function ServiceCard({ service }) {
  const Icon = icons[service.icon] || LayoutGrid

  return (
    <Link
      to={'/services/' + service.id}
      className="block bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-lg hover:border-blue-200 hover:-translate-y-1 transition-all duration-200"
    >
      <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
        <Icon className="w-6 h-6" />
      </span>
      <h3 className="mt-4 font-semibold text-slate-900">{service.name}</h3>
      <p className="mt-1 text-sm text-slate-600">{service.tagline}</p>
    </Link>
  )
}

export default ServiceCard
