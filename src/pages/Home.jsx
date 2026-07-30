import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  Inbox,
  Megaphone,
  CalendarCheck,
  BellRing,
  LayoutDashboard,
  QrCode,
  LayoutGrid,
} from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import SearchBar from '../components/SearchBar.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Badge from '../components/Badge.jsx'
import services from '../data/services.js'
import announcements from '../data/announcements.js'
import comingSoon from '../data/comingSoon.js'
import { getTickets } from '../lib/storage.js'

const stats = ['8 Services', '24×7 Answers', '0 Queue Time']

const teaserIcons = { CalendarCheck, BellRing, LayoutDashboard, QrCode }

function formatDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [recent] = useState(() => getTickets().slice(0, 3))

  function handleSearch(value) {
    const trimmed = String(value || '').trim()
    if (!trimmed) return
    navigate('/assistant?q=' + encodeURIComponent(trimmed))
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white rounded-3xl px-6 sm:px-12 py-14 sm:py-20">
        <div
          className="pointer-events-none absolute -top-24 -right-16 w-96 h-96 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 w-96 h-96 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 70%)',
          }}
        />
        <div className="relative max-w-3xl min-w-0">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight break-words">
            CSJMU Sahayak — your smart student help desk
          </h1>
          <p className="mt-5 text-lg text-blue-100">
            Get instant answers about admission, fees, hostel, exams and
            scholarships. Raise a request and track it, without standing in a
            single queue.
          </p>
          <p className="mt-4 text-blue-100/90">
            Students lose whole mornings moving between counters for answers
            that never needed a counter. Sahayak replaces that physical queue
            with a self-serve portal you can use from your phone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 bg-white text-blue-700 rounded-xl px-5 py-3 font-medium hover:bg-blue-50 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Ask the Assistant
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-xl px-5 py-3 font-medium hover:bg-white/20 transition-colors"
            >
              Browse Services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            {stats.map((stat) => (
              <span
                key={stat}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-3 text-sm font-medium"
              >
                {stat}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="-mt-8 sm:-mt-10 relative px-2 sm:px-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <SearchBar
            value={query}
            onChange={setQuery}
            onSubmit={handleSearch}
            placeholder="Ask anything, e.g. how do I pay my semester fee?"
          />
          <p className="mt-3 text-sm text-slate-400">
            Your question goes straight to the assistant, no login needed.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <SectionHeading
          title="Quick services"
          subtitle="The requests students raise most often."
          action={
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              View all services
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="pb-12 sm:pb-16">
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center gap-6">
          <span className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 grid place-items-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </span>
          <div className="md:flex-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ask the AI assistant instead of asking around
            </h2>
            <p className="mt-2 text-blue-100">
              Fees, hostel, migration, exam forms — answered in seconds with the
              exact steps and documents you need.
            </p>
          </div>
          <Link
            to="/assistant"
            className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 rounded-xl px-5 py-3 font-medium hover:bg-blue-50 transition-colors shrink-0"
          >
            Open Assistant
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="pb-12 sm:pb-16">
        <SectionHeading
          title="Recent requests"
          subtitle="The latest tickets raised from this device."
          action={
            <Link
              to="/track"
              className="inline-flex items-center gap-1 text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              Track a ticket
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
        <div className="mt-8">
          {recent.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No requests yet"
              description="Raise your first request and it will show up here with a trackable ticket ID."
              action={
                <Link
                  to="/new-request"
                  className="bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
                >
                  Raise a request
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4">
              {recent.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-slate-900 break-words">{ticket.id}</p>
                    <p className="mt-1 text-sm text-slate-600 break-words">{ticket.category}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StatusBadge status={ticket.status} />
                    <span className="text-sm text-slate-400">{formatDate(ticket.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="pb-12 sm:pb-16">
        <SectionHeading
          title="Announcements"
          subtitle="Notices from the university offices."
        />
        <div className="mt-8 grid gap-4">
          {announcements.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex gap-4"
            >
              <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 grid place-items-center shrink-0">
                <Megaphone className="w-6 h-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="font-semibold text-slate-900 break-words">{item.title}</h3>
                  <span className="text-sm text-slate-400">{item.date}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-12 sm:pb-16">
        <SectionHeading
          title="Coming soon"
          subtitle="Planned upgrades that are not live yet."
          action={
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1 text-blue-600 font-medium hover:text-blue-700 transition-colors"
            >
              See the roadmap
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {comingSoon.slice(0, 4).map((item) => {
            const Icon = teaserIcons[item.icon] || LayoutGrid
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
                <div className="mt-3">
                  <Badge tone="blue">🚀 Coming Soon</Badge>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default Home
