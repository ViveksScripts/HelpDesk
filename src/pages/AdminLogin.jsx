import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import { DEPARTMENTS } from '../lib/departments.js'

function AdminLogin() {
  const navigate = useNavigate()
  const [dept, setDept] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!dept) return
    navigate('/admin/dashboard?dept=' + dept)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="Department Admin Portal"
        subtitle="Select your department to update the information students see in the assistant."
      />

      <form onSubmit={handleSubmit} className="mt-8 max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <label htmlFor="dept" className="block text-sm font-medium text-slate-700">
          Department
        </label>
        <select
          id="dept"
          value={dept}
          onChange={(event) => setDept(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        >
          <option value="">Choose a department</option>
          {DEPARTMENTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={!dept}
          className="mt-5 inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
        >
          <LogIn className="w-4 h-4" />
          Login
        </button>
      </form>
    </div>
  )
}

export default AdminLogin
