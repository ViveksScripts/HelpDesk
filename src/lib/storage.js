// localStorage-backed ticket store. Every access is guarded so a broken
// or unavailable localStorage degrades to an empty list instead of throwing.
const STORAGE_KEY = 'shd_tickets'

const seedTickets = [
  {
    id: 'CSJMU-2001',
    name: 'Aman Verma',
    enrollment: 'CSJM21BCA045',
    category: 'Fee Payment',
    description: 'Semester 5 fee was debited from my account but the receipt is not generated yet.',
    status: 'Pending',
    createdAt: '2025-01-06T09:20:00.000Z',
  },
  {
    id: 'CSJMU-2002',
    name: 'Priya Singh',
    enrollment: 'CSJM20BSC118',
    category: 'Migration Certificate',
    description: 'Applied for a migration certificate after final year and need it for admission elsewhere.',
    status: 'In Progress',
    createdAt: '2025-01-09T11:45:00.000Z',
  },
  {
    id: 'CSJMU-2003',
    name: 'Rahul Yadav',
    enrollment: 'CSJM22BCOM076',
    category: 'Examination',
    description: 'Exam form shows one paper missing in the selected subject list. Please correct it.',
    status: 'Completed',
    createdAt: '2025-01-12T14:10:00.000Z',
  },
]

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((ticket) => ticket && typeof ticket.id === 'string') : []
  } catch {
    return []
  }
}

function writeRaw(tickets) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets))
    return true
  } catch {
    return false
  }
}

export function seedIfEmpty() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return
    writeRaw(seedTickets)
  } catch {
    // localStorage unavailable, seeding is skipped
  }
}

// Newest first, by createdAt descending.
export function getTickets() {
  return readRaw()
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function addTicket(fields) {
  const tickets = readRaw()
  const ticket = {
    id: 'CSJMU-' + (2045 + tickets.length),
    name: (fields && fields.name) || '',
    enrollment: (fields && fields.enrollment) || '',
    category: (fields && fields.category) || '',
    description: (fields && fields.description) || '',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  }
  writeRaw(tickets.concat(ticket))
  return ticket
}

export function findTicket(id) {
  const needle = String(id || '').trim().toLowerCase()
  if (!needle) return null
  return getTickets().find((ticket) => ticket.id.toLowerCase() === needle) || null
}

seedIfEmpty()
