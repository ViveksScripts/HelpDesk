import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Check, Inbox, SearchX } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { findTicket, getTickets } from '../lib/storage.js'

const steps = ['Submitted', 'In Progress', 'Completed']
const stepByStatus = { Pending: 1, 'In Progress': 2, Completed: 3 }

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function ProgressTracker({ status }) {
  const current = stepByStatus[status] || 1
  return (
    <ol className="mt-6 flex items-start">
      {steps.map((step, index) => {
        const reached = index + 1 <= current
        return (
          <li key={step} className="flex-1 min-w-0 flex flex-col items-center text-center">
            <div className="flex items-center w-full min-w-0">
              <span className={`h-1 flex-1 min-w-0 rounded-full ${index === 0 ? 'bg-transparent' : reached ? 'bg-blue-600' : 'bg-slate-200'}`} />
              <span
                className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full grid place-items-center text-xs sm:text-sm font-semibold ${
                  reached ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {reached ? <Check className="w-4 h-4" /> : index + 1}
              </span>
              <span
                className={`h-1 flex-1 min-w-0 rounded-full ${
                  index === steps.length - 1 ? 'bg-transparent' : index + 2 <= current ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              />
            </div>
            <span
              className={`mt-2 max-w-full break-words leading-tight text-xs sm:text-sm ${
                reached ? 'text-blue-600 font-medium' : 'text-slate-400'
              }`}
            >
              {step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function TrackTicket() {
  const [query, setQuery] = useState('')
  const [ticket, setTicket] = useState(null)
  const [searched, setSearched] = useState(false)
  const tickets = getTickets()

  function handleSubmit(event) {
    event.preventDefault()
    setTicket(findTicket(query))
    setSearched(true)
  }

  function loadTicket(selected) {
    setQuery(selected.id)
    setTicket(selected)
    setSearched(true)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="Track a Ticket"
        subtitle="Enter your ticket ID to see where your request stands."
      />

      <form onSubmit={handleSubmit} className="mt-8 max-w-2xl flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="e.g. CSJMU-2001"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
        >
          <Search className="w-4 h-4" />
          Track
        </button>
      </form>

      {searched && (
        <div className="mt-8 max-w-2xl">
          {ticket ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-mono text-xl font-bold text-slate-900 break-words min-w-0">{ticket.id}</h3>
                <StatusBadge status={ticket.status} />
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-400">Category</dt>
                  <dd className="text-slate-600">{ticket.category}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Submitted on</dt>
                  <dd className="text-slate-600">{formatDate(ticket.createdAt)}</dd>
                </div>
                <div className="sm:col-span-2 min-w-0">
                  <dt className="text-slate-400">Description</dt>
                  <dd className="text-slate-600 break-words">{ticket.description}</dd>
                </div>
              </dl>
              <ProgressTracker status={ticket.status} />
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No ticket found"
              description="We could not find a ticket with that ID. Check the ID or raise a new request."
              action={
                <Link
                  to="/new-request"
                  className="bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
                >
                  Raise a request
                </Link>
              }
            />
          )}
        </div>
      )}

      <div className="mt-12">
        <h2 className="text-xl font-semibold text-slate-900">All your requests</h2>
        <div className="mt-4">
          {tickets.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No requests yet"
              description="Once you raise a request it will show up here with its live status."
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
            <ul className="grid gap-3">
              {tickets.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => loadTicket(item)}
                    className="w-full text-left bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 hover:shadow-lg hover:border-blue-200 transition-all duration-200"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono font-semibold text-slate-900 break-words">{item.id}</p>
                        <p className="mt-1 text-sm text-slate-600 break-words">{item.category}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <StatusBadge status={item.status} />
                        <span className="text-sm text-slate-400">{formatDate(item.createdAt)}</span>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default TrackTicket
