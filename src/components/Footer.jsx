import { Link } from 'react-router-dom'
import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react'

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
                <GraduationCap className="w-5 h-5" />
              </span>
              <span className="font-semibold text-slate-900">CSJMU Sahayak</span>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              A smart student help desk for Chhatrapati Shahu Ji Maharaj University. Instant
              answers, clear steps, zero queue time.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Quick links</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link to="/assistant" className="text-slate-600 hover:text-blue-600 transition-colors">
                  AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-slate-600 hover:text-blue-600 transition-colors">
                  All Services
                </Link>
              </li>
              <li>
                <Link to="/new-request" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Raise a Request
                </Link>
              </li>
              <li>
                <Link to="/track" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Track a Ticket
                </Link>
              </li>
              <li>
                <Link to="/roadmap" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Roadmap
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Department Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Reach the help desk</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                <span className="min-w-0 break-words">Admin Block, CSJM University, Kanpur</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 text-slate-400" />
                <span>Mon–Fri, 10:00 AM – 4:00 PM</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                <span className="min-w-0 break-words">helpdesk@csjmu.example.in</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 pt-6 border-t border-slate-200 text-sm text-slate-400">
          Student project demo. Not an official university portal.
        </p>
      </div>
    </footer>
  )
}

export default Footer
