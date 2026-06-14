-- ============================================================
-- D-Notes: Seed Script — 3 accounts
-- ============================================================
-- NOTE: Supabase does not allow inserting directly into auth.users
-- via SQL in the standard dashboard. Instead, use the Supabase
-- Management API or the Dashboard "Authentication > Users > Add User"
-- UI to create the users first, then run the profiles insert below.
--
-- RECOMMENDED APPROACH:
--   1. Go to Supabase Dashboard > Authentication > Users
--   2. Create the 3 users below ("Add User" button)
--   3. Copy the UUIDs that Supabase generates for each user
--   4. Replace the placeholder UUIDs in the INSERT below
--   5. Run this SQL in the SQL Editor
-- ============================================================

-- ── Step 1: Create these users in the Supabase Auth dashboard ──
-- User 1 (Admin 1): admin1@dnotes.com     / <your-admin1-password>
-- User 2 (Admin 2): admin2@dnotes.com     / <your-admin2-password>
-- User 3 (Student): class@dnotes.com      / <shared-student-password>

-- ── Step 2: Replace UUIDs below and run ──────────────────────
do $$
declare
  admin1_id uuid := '<REPLACE_WITH_ADMIN1_UUID>';
  admin2_id uuid := '<REPLACE_WITH_ADMIN2_UUID>';
  student_id uuid := '<REPLACE_WITH_STUDENT_UUID>';
begin
  insert into public.profiles (id, email, role) values
    (admin1_id, 'admin1@dnotes.com', 'admin'),
    (admin2_id, 'admin2@dnotes.com', 'admin'),
    (student_id, 'class@dnotes.com', 'student')
  on conflict (id) do update
    set role = excluded.role,
        email = excluded.email;
end $$;

-- ── Optional: Seed a sample subject ──────────────────────────
-- insert into public.subjects (name, description, created_by) values
--   ('Mathematics', 'Calculus, Linear Algebra, and Statistics', '<REPLACE_WITH_ADMIN1_UUID>');
