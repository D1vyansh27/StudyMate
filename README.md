# StudyMate – Front End Project

A simple study-management web application for students and teachers, built with React, React Router, CSS3, and localStorage. 

## Features

### For Students

- Add subjects and topics
- Track progress per subject
- Add study notes
- Generate mock summaries and questions
- Attempt MCQ quizzes and view results

### For Teachers

- Add subjects and topics
- Add teaching material
- Create MCQ quizzes from material
- Preview created quizzes

## Tech Stack

- React (functional components, hooks)
- React Router (protected routes, dynamic routes)
- CSS3 (Flexbox, Grid, media queries)
- localStorage for data persistence
- Custom hooks for reusable logic
Contributed by a team member.
## New in this version

- **Citrus Aurora theme** (`src/theme.css`): glass cards, animated gradient blobs, 3D tilt cards, automatic dark mode.
- **Classrooms**: teachers create classes with a join code, students join with it.
- **Stream and classwork**: announcements, shared materials, assignments with due dates and points, and your existing quizzes attached to a class.
- **Grading**: teachers grade submissions with feedback, plus a simple similarity check that flags submissions with very similar text.
- **Notes**: teachers share sticky-note class notes, and everyone has a private notebook per class.
- **Progress orbs**: animated circles showing how much work each student has completed.
- **Gradebook** and an upcoming-deadlines list.

- **College entry**: `/college` asks for a college and its code first (Chitkara University = 8002, Chandigarh University = 8003 placeholder). Login and signup only open after that, with the college photo as background. Edit `src/data/colleges.js` to change colleges, codes or photos.
- **Student and teacher login tabs** on the login page.
- **Class code on every teacher subject**; students join with it from Classes.
- **Manual quiz builder** next to the generated one in Create Quiz.
- **Live classes**: a teacher starts a Google Meet beside any subject on the dashboard, and students of that class get a pop-up.

- **12 colleges** in `src/data/colleges.js` with their codes (8001 to 8012, placeholders you can change). The college picture only appears after a college is chosen.
- **Email OTP at signup**: a 6-digit code must be entered before an account is created. To send real emails, make a free EmailJS account, copy `.env.example` to `.env`, fill in the three values and restart Vite. Template variables: `to_email`, `to_name`, `otp_code`, `college`, `expires_in`. Without these values the page runs in demo mode and shows the code on screen.
- **College photos**: run `node scripts/fetch-college-photos.mjs` (needs internet) to download campus photos from Wikimedia Commons into `public/colleges/`. Credits go to `public/colleges/CREDITS.txt`.
- Only teachers see "Start live class". Students only see "Join live class" while their class is live.
- New professional welcome page.

- **Password reset** (Forgot password on the login page) and **salted SHA-256 password hashes**. Old plain-text accounts upgrade on their next login.
- **Notifications bell** for new posts, grades, joins and live classes.
- **Leaderboard and badges**, **timed quizzes** (countdown, shuffled questions, tab-switch warnings), **attendance**, **quiz analytics**, **late penalties and rubrics**, **file attachments (1 MB each)**, **CSV export and print to PDF**.
- Student tools: **Calendar** (with Add to Google Calendar), **Study Timer** (Pomodoro, daily streak), **Flashcards** made from study material, and **My Insights** (weak topics, badges, streak).
- Teacher tools: **Question Bank** and quiz analytics.
- **College admin role**: sign up with the admin key (`ADM-` plus the college code, set in `src/data/colleges.js`). Admins approve teachers, suspend or remove accounts and see college-wide numbers.
- **Editable profile** with photo upload.
- `BACKEND_GUIDE.md` explains how to move to a real online database.

### Fixes
- The logged-in session no longer stores the password.
- Quiz results now remember which student made them, and the result page shows the signed-in student's latest attempt.

### Known limits
Everything is saved in the browser's localStorage, so users on different devices cannot see each other's data. A backend (Firebase, Supabase or a Node API) is needed for that. The OTP is generated in the browser, so it is a sign-up check and not real security; a backend is needed for that. Passwords are still stored as plain text in localStorage, so do not reuse a real password.
