import { Search } from 'lucide-react'

function SearchBar({ value, onChange, onSubmit, placeholder = 'Search…' }) {
  function handleSubmit(event) {
    event.preventDefault()
    if (onSubmit) onSubmit(value)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
      >
        <Search className="w-4 h-4" />
        Search
      </button>
    </form>
  )
}

export default SearchBar
