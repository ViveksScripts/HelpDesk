// Supabase-backed department info store. Reads go through the `departments`
// table (read-only for the anon key); writes go through the `save_department`
// RPC, which verifies admin credentials server-side. Every access is guarded so
// a missing/broken Supabase config degrades instead of throwing.
import { supabase, isSupabaseConfigured, SUPABASE_NOT_CONFIGURED } from './supabaseClient.js'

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

// camelCase record key -> snake_case column name.
const COLUMNS = {
  departmentName: 'department_name',
  admissionStart: 'admission_start',
  admissionEnd: 'admission_end',
  admissionFee: 'admission_fee',
  courseFee: 'course_fee',
  officeTiming: 'office_timing',
  contactNumber: 'contact_number',
  documents: 'documents',
  notice: 'notice',
}

const SELECT_COLUMNS = FIELDS.map((key) => COLUMNS[key]).join(', ')

function normalise(record) {
  const out = {}
  FIELDS.forEach((key) => {
    const value = record && record[key]
    out[key] = typeof value === 'string' ? value : value == null ? '' : String(value)
  })
  return out
}

// Async: reads the row from Supabase and maps it back to the camelCase shape
// the UI already expects. Returns null when unconfigured, missing or on error.
export async function getDepartment(id) {
  if (!supabase) return null
  if (!id) return null

  try {
    const { data, error } = await supabase
      .from('departments')
      .select(SELECT_COLUMNS)
      .eq('id', id)
      .maybeSingle()

    if (error) {
      console.error('[departments] failed to load "' + id + '":', error.message)
      return null
    }
    if (!data) return null

    const record = {}
    FIELDS.forEach((key) => {
      record[key] = data[COLUMNS[key]]
    })
    return normalise(record)
  } catch (err) {
    console.error('[departments] failed to load "' + id + '":', err)
    return null
  }
}

// Writes via the security-definer RPC. `credentials` is { username, password }.
// Resolves to { ok: true } or { ok: false, message }.
export async function saveDepartmentRemote(credentials, id, record) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: SUPABASE_NOT_CONFIGURED }
  }

  const username = (credentials && credentials.username) || ''
  const password = (credentials && credentials.password) || ''
  if (!username || !password) {
    return { ok: false, message: 'Invalid credentials' }
  }

  const values = normalise(record)

  try {
    const { error } = await supabase.rpc('save_department', {
      p_username: username,
      p_password: password,
      p_id: id,
      p_department_name: values.departmentName,
      p_admission_start: values.admissionStart,
      p_admission_end: values.admissionEnd,
      p_admission_fee: values.admissionFee,
      p_course_fee: values.courseFee,
      p_office_timing: values.officeTiming,
      p_contact_number: values.contactNumber,
      p_documents: values.documents,
      p_notice: values.notice,
    })

    if (error) return { ok: false, message: error.message || 'Could not save. Please try again.' }
    return { ok: true }
  } catch (err) {
    return { ok: false, message: (err && err.message) || 'Could not save. Please try again.' }
  }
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
