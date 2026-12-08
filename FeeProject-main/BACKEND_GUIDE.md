# Moving StudyMate to a real online database

StudyMate currently saves everything in the browser (localStorage), so people on different devices cannot see each other's data. A hosted database fixes this. The easiest free option is **Supabase** (Postgres + login + file storage).

## Steps
1. Create a project at supabase.com and copy the Project URL and anon key into `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. `npm install @supabase/supabase-js`
3. Create the tables below (SQL editor).
4. Replace each `useLocalStorage("key", ...)` hook with a Supabase query. Start with `users` and `classes`, because every other feature depends on them.
5. Use **Supabase Auth** (email + one-time code) instead of the browser OTP and password hash. That makes sign-up and password reset properly secure.
6. Turn on **Row Level Security** so students only read their own submissions, and teachers only their own classes.
7. Store attachments in **Supabase Storage** instead of base64 in the post.
8. Use Supabase **Realtime** on `live_classes` and `notifications` so the live pop-up and bell update instantly on every device, and a scheduled function (or EmailJS/Resend) for email alerts.

## Starting schema
```sql
create table profiles (id uuid primary key references auth.users, name text, role text, college text, status text default 'active', avatar_url text);
create table classes (id uuid primary key default gen_random_uuid(), name text, section text, code text unique, teacher_id uuid references profiles, college text, subject_id text);
create table members (class_id uuid references classes, student_id uuid references profiles, primary key (class_id, student_id));
create table posts (id uuid primary key default gen_random_uuid(), class_id uuid references classes, type text, title text, body text, link text, due date, points int, late_penalty int, rubric jsonb, time_limit int, quiz_id uuid, created_at timestamptz default now());
create table submissions (id uuid primary key default gen_random_uuid(), post_id uuid references posts, student_id uuid references profiles, text text, link text, score numeric, raw_score numeric, penalty numeric, feedback text, submitted_at timestamptz default now());
create table quizzes (id uuid primary key default gen_random_uuid(), title text, subject text, topic text, questions jsonb, owner_id uuid references profiles);
create table quiz_results (id uuid primary key default gen_random_uuid(), quiz_id uuid references quizzes, student_id uuid references profiles, percentage int, selected jsonb, tab_warnings int, attempted_at timestamptz default now());
create table live_classes (id uuid primary key default gen_random_uuid(), class_id uuid references classes, link text, active boolean default true, started_at timestamptz default now());
create table attendance (live_id uuid references live_classes, student_id uuid references profiles, joined_at timestamptz default now(), primary key (live_id, student_id));
create table notifications (id uuid primary key default gen_random_uuid(), class_id uuid, to_user uuid, text text, created_at timestamptz default now());
create table question_bank (id uuid primary key default gen_random_uuid(), owner_id uuid references profiles, question text, options jsonb, correct text, subject text, topic text);
```
Ask Claude to do the conversion one table at a time. Move `users` first, then `classes`, then the rest.
