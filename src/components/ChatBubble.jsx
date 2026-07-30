import { Link } from 'react-router-dom'
import { Bot, User, ArrowRight, FilePlus2 } from 'lucide-react'
import services from '../data/services.js'

function ChatBubble({ message }) {
  const isBot = message.role === 'bot'
  const service = message.serviceId
    ? services.find((item) => item.id === message.serviceId)
    : null

  if (!isBot) {
    return (
      <div className="flex items-start justify-end gap-3">
        <div className="min-w-0 max-w-[85%] bg-blue-600 text-white rounded-2xl px-4 py-3 shadow-sm">
          <p className="text-sm leading-relaxed break-words">{message.text}</p>
        </div>
        <span className="shrink-0 w-9 h-9 rounded-xl bg-slate-100 text-slate-600 grid place-items-center">
          <User className="w-4 h-4" />
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3">
      <span className="shrink-0 w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
        <Bot className="w-4 h-4" />
      </span>
      <div className="min-w-0 max-w-[85%] bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <p className="text-sm leading-relaxed text-slate-700 break-words">{message.text}</p>

        {message.department && message.department.fields.length > 0 && (
          <dl className="mt-3 space-y-3">
            {message.department.fields.map((field) => (
              <div key={field.label} className="min-w-0">
                <dt className="text-xs text-slate-400">{field.label}</dt>
                {field.label === 'Notice' ? (
                  <dd className="mt-1 rounded-xl bg-amber-50 text-amber-800 text-sm px-3 py-2 break-words">
                    {field.value}
                  </dd>
                ) : (
                  <dd className="text-sm text-slate-700 break-words">{field.value}</dd>
                )}
              </div>
            ))}
          </dl>
        )}

        {message.steps && message.steps.length > 0 && (
          <ol className="mt-3 space-y-2">
            {message.steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm text-slate-600">
                <span className="shrink-0 w-6 h-6 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold grid place-items-center">
                  {index + 1}
                </span>
                <span className="min-w-0 leading-relaxed break-words">{step}</span>
              </li>
            ))}
          </ol>
        )}

        {message.fallback ? (
          <Link
            to="/new-request"
            className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors"
          >
            <FilePlus2 className="w-4 h-4" />
            Create a support request
          </Link>
        ) : (
          service && (
            <Link
              to={'/services/' + service.id}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            >
              View {service.name} details
              <ArrowRight className="w-4 h-4" />
            </Link>
          )
        )}
      </div>
    </div>
  )
}

export default ChatBubble
