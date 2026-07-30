import { useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import services from '../data/services.js'

function Services() {
  const [query, setQuery] = useState('')

  const term = query.trim().toLowerCase()
  const filtered = term
    ? services.filter(
        (service) =>
          service.name.toLowerCase().includes(term) ||
          service.tagline.toLowerCase().includes(term),
      )
    : services

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="Services"
        subtitle="Every student service in one place, with documents and steps spelled out."
      />

      <div className="mt-8 relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter services by name or description…"
          aria-label="Filter services"
          className="w-full rounded-xl border border-slate-200 pl-11 pr-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        />
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={SearchX}
            title="No services matched your search"
            description={'Nothing found for "' + query.trim() + '". Try a shorter word like fee, hostel or exam.'}
            action={
              <button
                type="button"
                onClick={() => setQuery('')}
                className="bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
              >
                Clear filter
              </button>
            }
          />
        </div>
      )}
    </div>
  )
}

export default Services
