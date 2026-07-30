// localStorage-backed department info store. All access is guarded so broken
// or unavailable localStorage degrades to an empty map instead of throwing.
const STORAGE_KEY = 'shd_departments'

export const DEPARTMENTS = [
  {
    id: 'bca',
    label: 'BCA',
    keywords: ['bachelor of computer applications', 'bachelor of computer application', 'b c a', 'bca'],
  },
  {
    id: 'cse',
    label: 'B.Tech CSE',
    keywords: ['btech cse', 'b.tech cse', 'b tech cse', 'computer science', 'b.tech', 'btech', 'b tech', 'cse'],
  },
  {
    id: 'scholarship-cell',
    label: 'Scholarship Cell',
    keywords: ['scholarships', 'scholarship', 'freeship', 'stipend', 'financial aid', 'fee waiver'],
  },
]

const FIELDS = [
  'departmentName',
  'admissionStart',
  'admissionEnd',
  'admissionFee',
  'courseFee',
  'officeTiming',
  'contactNumber',
  'documents',
  'notice',
]

function readMap() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeMap(map) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
    return true
  } catch {
    return false
  }
}

function normalise(record) {
  const out = {}
  FIELDS.forEach((key) => {
    const value = record && record[key]
    out[key] = typeof value === 'string' ? value : value == null ? '' : String(value)
  })
  return out
}

export function getDepartment(id) {
  const map = readMap()
  const record = map[id]
  if (!record || typeof record !== 'object') return null
  return normalise(record)
}

export function saveDepartment(id, record) {
  const map = readMap()
  map[id] = normalise(record)
  writeMap(map)
  return map[id]
}

export function hasAnyData(record) {
  if (!record) return false
  return FIELDS.some((key) => typeof record[key] === 'string' && record[key].trim() !== '')
}

export function detectDepartment(query) {
  const text = String(query || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!text) return null

  let best = null
  DEPARTMENTS.forEach((dept) => {
    dept.keywords.forEach((keyword) => {
      if (text.indexOf(keyword) === -1) return
      if (!best || keyword.length > best.length) {
        best = { id: dept.id, label: dept.label, length: keyword.length }
      }
    })
  })

  return best ? { id: best.id, label: best.label } : null
}
