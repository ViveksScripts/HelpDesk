// Supabase client. The app must keep working (student pages, static assistant
// answers, ticket system) even when the env vars are missing, so a missing
// config degrades to `supabase === null` instead of throwing at import time.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

export const SUPABASE_NOT_CONFIGURED =
  'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env and restart the dev server.'

if (!isSupabaseConfigured) {
  console.warn('[supabase] ' + SUPABASE_NOT_CONFIGURED)
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, { auth: { persistSession: false } })
  : null

export default supabase
