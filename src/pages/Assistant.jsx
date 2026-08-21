import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bot, Send, Sparkles } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import ChatBubble from '../components/ChatBubble.jsx'
import { matchIntent, relatedQuestions, suggestedQuestions } from '../lib/matcher.js'
import { detectDepartment, getDepartment, hasAnyData } from '../lib/departments.js'

// Builds a bot reply purely from the department record saved by the admin.
function departmentReply(id, dept, record) {
  const fields = []
  const push = (label, value) => {
    if (value && String(value).trim()) fields.push({ label, value: String(value).trim() })
  }
  push('Admission Fee', record.admissionFee)
  push('Course Fee', record.courseFee)
  const start = (record.admissionStart || '').trim()
  const end = (record.admissionEnd || '').trim()
  if (start && end) push('Admission Dates', start + ' – ' + end)
  else if (start || end) push('Admission Dates', start || end)
  push('Office Timing', record.officeTiming)
  push('Contact', record.contactNumber)
  push('Documents', record.documents)
  push('Notice', record.notice)

  const label = (record.departmentName || '').trim() || dept.label
  return {
    id,
    role: 'bot',
    text: 'Latest information from the ' + label + ' office:',
    department: { label, fields },
  }
}

const GREETING = {
  id: 'greeting',
  role: 'bot',
  text: 'Hi! I am Sahayak. Ask me about admission, fees, hostel, exams, scholarships or certificates.',
  chips: suggestedQuestions(6).map((intent) => intent.question),
}

function Assistant() {
  const [searchParams] = useSearchParams()
  const [messages, setMessages] = useState([GREETING])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)

  const timerRef = useRef(null)
  const endRef = useRef(null)
  const seedRef = useRef(false)
  const counterRef = useRef(0)
  const mountedRef = useRef(true)

  const send = useCallback((rawText) => {
    const text = rawText.trim()
    if (!text) return

    counterRef.current += 1
    const turn = counterRef.current

    setMessages((current) => [...current, { id: 'u' + turn, role: 'user', text }])
    setInput('')
    setTyping(true)

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      timerRef.current = null
      if (!mountedRef.current) return // never update state after teardown

      // Admin-published department info takes priority over static knowledge.
      const dept = detectDepartment(text)
      if (dept) {
        // Typing indicator stays visible while the remote record is fetched.
        // getDepartment never rejects: it resolves to null on error.
        const record = await getDepartment(dept.id)
        if (!mountedRef.current) return // resolved after teardown, drop it
        const reply = hasAnyData(record)
          ? departmentReply('b' + turn, dept, record)
          : {
              id: 'b' + turn,
              role: 'bot',
              text: 'No information available for this query. Please contact the respective department.',
            }
        setTyping(false)
        setMessages((current) => [...current, reply])
        return
      }

      const match = matchIntent(text)
      const reply = match
        ? {
            id: 'b' + turn,
            role: 'bot',
            text: match.intent.answer,
            steps: match.intent.steps,
            serviceId: match.intent.serviceId,
            chips: relatedQuestions(match.intent.id, 3).map((intent) => intent.question),
          }
        : {
            id: 'b' + turn,
            role: 'bot',
            text: "I couldn't find that. Please create a support request.",
            fallback: true,
            chips: suggestedQuestions(3).map((intent) => intent.question),
          }

      setTyping(false)
      setMessages((current) => [...current, reply])
    }, 700)
  }, [])

  // Auto-send ?q= exactly once.
  useEffect(() => {
    if (seedRef.current) return
    seedRef.current = true
    const initial = searchParams.get('q')
    if (initial && initial.trim()) send(initial)
  }, [searchParams, send])

  // Flag-based teardown guard: StrictMode's remount restores it, so a pending
  // reply scheduled during the first mount still lands.
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (messages.length <= 1 && !typing) return
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing])

  function handleSubmit(event) {
    event.preventDefault()
    send(input)
  }

  const lastMessage = messages[messages.length - 1]
  const chips = !typing && lastMessage && lastMessage.role === 'bot' ? lastMessage.chips : null

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <SectionHeading
        title="AI Assistant"
        subtitle="Ask about admission, fees, hostel, exams, scholarships and more."
      />

      <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 sm:px-6 py-4">
          <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
            <Bot className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">Sahayak Assistant</p>
            <p className="text-xs text-slate-400">Instant answers, 24×7, no queue</p>
          </div>
          <span className="ml-auto shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1">
            <Sparkles className="w-3 h-3" />
            Online
          </span>
        </div>

        <div className="h-[26rem] sm:h-[30rem] overflow-y-auto bg-slate-50 px-4 sm:px-6 py-6 space-y-4">
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}

          {typing && (
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
                <Bot className="w-4 h-4" />
              </span>
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-4 flex items-center gap-1.5">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="w-2 h-2 rounded-full bg-slate-300 animate-bounce"
                    style={{ animationDelay: delay + 'ms' }}
                  />
                ))}
              </div>
            </div>
          )}

          {chips && chips.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {chips.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => send(question)}
                  className="max-w-full text-left break-words bg-white border border-slate-200 rounded-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-3 border-t border-slate-200 px-4 sm:px-6 py-4"
        >
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask a question, e.g. how to pay fees"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  )
}

export default Assistant
