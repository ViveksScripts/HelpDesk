-- CSJMU Sahayak - admin auth + department info schema.
-- Paste this whole file into the Supabase SQL editor and run it. It is
-- idempotent: re-running it is safe and will not error.
--
-- SECURITY MODEL
--   * The browser only ever holds the anon key.
--   * `admins` has RLS enabled and ZERO policies, and all privileges are
--     revoked from anon/authenticated, so the anon key can never read
--     usernames or password hashes.
--   * `departments` has RLS enabled with exactly one SELECT policy (read-only
--     for anon + authenticated). There are no insert/update/delete policies,
--     so the anon key cannot write through the REST/PostgREST table API.
--   * The two `security definer` functions below are the ONLY write path.
--     They execute as the function owner (postgres), which bypasses RLS, and
--     `save_department` re-checks the admin credentials itself before writing.
--     `search_path` is pinned to avoid function-resolution hijacking.
--   * Passwords are stored as bcrypt hashes via pgcrypto's crypt()/gen_salt().

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.admins (
  username      text primary key,
  password_hash text not null
);

create table if not exists public.departments (
  id              text primary key,
  department_name text,
  admission_start text,
  admission_end   text,
  admission_fee   text,
  course_fee      text,
  office_timing   text,
  contact_number  text,
  documents       text,
  notice          text,
  updated_at      timestamptz default now()
);

alter table public.admins      enable row level security;
alter table public.departments enable row level security;

-- No policies on admins at all: RLS with zero policies denies everything to
-- non-owner roles. Belt and braces, also revoke table privileges.
revoke all on table public.admins from anon, authenticated;

-- Single read-only policy for departments.
drop policy if exists "departments_read" on public.departments;
create policy "departments_read"
  on public.departments
  for select
  to anon, authenticated
  using (true);

grant select on table public.departments to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

-- Returns true only when the username exists AND the bcrypt hash matches.
-- Returns false (never an error, never a distinguishing message) otherwise, so
-- callers cannot tell a bad username from a bad password.
create or replace function public.check_admin(p_username text, p_password text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.admins a
    where a.username = p_username
      and a.password_hash = crypt(p_password, a.password_hash)
  );
$$;

-- The only write path for department info. Verifies credentials internally,
-- validates the department id, then upserts.
create or replace function public.save_department(
  p_username        text,
  p_password        text,
  p_id              text,
  p_department_name text,
  p_admission_start text,
  p_admission_end   text,
  p_admission_fee   text,
  p_course_fee      text,
  p_office_timing   text,
  p_contact_number  text,
  p_documents       text,
  p_notice          text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin(p_username, p_password) then
    raise exception 'Invalid credentials';
  end if;

  if p_id is null or p_id not in ('bca', 'cse', 'scholarship-cell') then
    raise exception 'Invalid department';
  end if;

  insert into public.departments as d (
    id, department_name, admission_start, admission_end, admission_fee,
    course_fee, office_timing, contact_number, documents, notice, updated_at
  )
  values (
    p_id, p_department_name, p_admission_start, p_admission_end, p_admission_fee,
    p_course_fee, p_office_timing, p_contact_number, p_documents, p_notice, now()
  )
  on conflict (id) do update set
    department_name = excluded.department_name,
    admission_start = excluded.admission_start,
    admission_end   = excluded.admission_end,
    admission_fee   = excluded.admission_fee,
    course_fee      = excluded.course_fee,
    office_timing   = excluded.office_timing,
    contact_number  = excluded.contact_number,
    documents       = excluded.documents,
    notice          = excluded.notice,
    updated_at      = now();
end;
$$;

revoke all on function public.check_admin(text, text) from public;
revoke all on function public.save_department(
  text, text, text, text, text, text, text, text, text, text, text, text
) from public;

grant execute on function public.check_admin(text, text) to anon, authenticated;
grant execute on function public.save_department(
  text, text, text, text, text, text, text, text, text, text, text, text
) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------------------

-- Admin account. Change the password by re-running this statement with a new
-- literal; the hash is regenerated with a fresh salt each time.
insert into public.admins (username, password_hash)
values ('admin', crypt('@IAMADMIN@', gen_salt('bf')))
on conflict (username) do update
  set password_hash = excluded.password_hash;

-- Blank department rows so reads always return a row.
insert into public.departments (id) values ('bca'), ('cse'), ('scholarship-cell')
on conflict (id) do nothing;
