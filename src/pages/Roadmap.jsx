import {
  CalendarCheck,
  BellRing,
  LayoutDashboard,
  QrCode,
  Brain,
  Mic,
  ScanLine,
  Languages,
  LayoutGrid,
} from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import Badge from '../components/Badge.jsx'
import comingSoon from '../data/comingSoon.js'

const icons = {
  CalendarCheck,
  BellRing,
  LayoutDashboard,
  QrCode,
  Brain,
  Mic,
  ScanLine,
  Languages,
}

function Roadmap() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="Roadmap"
        subtitle="What is coming next to CSJMU Sahayak."
      />
      <p className="mt-4 max-w-2xl text-slate-600">
        Everything below is planned, not shipped. These cards are previews of the
        next phase, so they are not clickable yet.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {comingSoon.map((item) => {
          const Icon = icons[item.icon] || LayoutGrid
          return (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 cursor-default"
            >
              <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 grid place-items-center opacity-60">
                <Icon className="w-6 h-6" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
              <div className="mt-4">
                <Badge tone="blue">🚀 Coming Soon</Badge>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Roadmap
