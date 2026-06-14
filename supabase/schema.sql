-- ============================================================
-- D-Notes: Supabase Schema + RLS Policies
-- Run this in the Supabase SQL Editor (Project > SQL Editor)
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. PROFILES TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id   uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role  text not null check (role in ('admin', 'student'))
);

alter table public.profiles enable row level security;

-- Users can only select their own profile row
create policy "profiles: select own row"
  on public.profiles
  for select
  using (auth.uid() = id);

-- ────────────────────────────────────────────────────────────
-- 2. SUBJECTS TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

alter table public.subjects enable row level security;

-- Any authenticated user can read subjects
create policy "subjects: select for authenticated"
  on public.subjects
  for select
  using (auth.role() = 'authenticated');

-- Only admins can insert/update/delete subjects
create policy "subjects: admin insert"
  on public.subjects
  for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "subjects: admin update"
  on public.subjects
  for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "subjects: admin delete"
  on public.subjects
  for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ────────────────────────────────────────────────────────────
-- 3. NOTES TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  subject_id  uuid not null references public.subjects (id) on delete cascade,
  file_url    text not null,
  file_type   text not null check (file_type in ('pdf', 'image', 'doc')),
  uploaded_by uuid references public.profiles (id) on delete set null,
  uploaded_at timestamptz not null default now()
);

alter table public.notes enable row level security;

-- Any authenticated user can read notes
create policy "notes: select for authenticated"
  on public.notes
  for select
  using (auth.role() = 'authenticated');

-- Only admins can insert/update/delete notes
create policy "notes: admin insert"
  on public.notes
  for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "notes: admin update"
  on public.notes
  for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "notes: admin delete"
  on public.notes
  for delete
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ────────────────────────────────────────────────────────────
-- 4. STORAGE BUCKET POLICIES
-- Run these after creating a "notes" bucket in Supabase Storage
-- (Dashboard > Storage > New Bucket > name: "notes", private: true)
-- ────────────────────────────────────────────────────────────

-- Allow any authenticated user to read (SELECT) objects from "notes" bucket
-- (signed URLs are used, so this allows the URL to be generated)
create policy "storage notes: read for authenticated"
  on storage.objects
  for select
  using (
    bucket_id = 'notes'
    and auth.role() = 'authenticated'
  );

-- Allow only admins to insert files into "notes" bucket
create policy "storage notes: admin insert"
  on storage.objects
  for insert
  with check (
    bucket_id = 'notes'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Allow only admins to update/delete files in "notes" bucket
create policy "storage notes: admin update"
  on storage.objects
  for update
  using (
    bucket_id = 'notes'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "storage notes: admin delete"
  on storage.objects
  for delete
  using (
    bucket_id = 'notes'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ────────────────────────────────────────────────────────────
-- 5. AUTO-CREATE PROFILE ON USER SIGNUP (trigger)
-- ────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
