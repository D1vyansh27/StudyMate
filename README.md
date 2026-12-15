# StudyMate

A classroom web app for colleges. Teachers run classes, share material, set quizzes and go live; students join with a class code, study, and track their progress. Built with **React** on the front end and a **plain Java server (no framework) that stores everything in MySQL through JDBC**.

**Live demo:** https://study-mate-theta-eight.vercel.app
(The live demo runs in browser-only mode. The MySQL version runs locally, see [Running it](#running-it).)

---

## How it fits together

```
React website  ──HTTP/JSON──▶  Java server (plain Java)  ──JDBC──▶  MySQL database
 (Vite, port 5173)              (port 8080)                          (database: studymate)
```

- The website never talks to MySQL directly. It calls the Java server's REST API.
- The Java server uses **plain JDBC** (`Connection`, `PreparedStatement`, `ResultSet`) to run SQL on MySQL. No Hibernate or JPA.
- If `VITE_API_URL` is empty, the website falls back to saving in the browser (localStorage), which is how the Vercel demo works.

---

## Features

### Students
- Join classes with a class code; see the class stream, classwork and notes
- Subjects and topics with progress tracking, plus a private notebook per class
- Summaries, practice questions and flashcards made from study material
- Quizzes one question at a time, with timer, keyboard shortcuts and a full answer review
- Study Timer (Pomodoro) with daily streaks and collectable gems
- Calendar (with "Add to Google Calendar"), My Insights (weak topics, badges)
- Live class pop-ups and notifications when a teacher posts or goes live

### Teachers
- Create classes with join codes; post announcements, material and assignments
- Build quizzes by hand or generate them from material; Question Bank and quiz analytics
- Grade submissions with feedback, rubrics and late penalties; similarity check on answers
- Start a live class (Google Meet) and take attendance automatically
- Gradebook, CSV export and print to PDF

### College admins
- Approve teachers, suspend or remove accounts, see college-wide numbers
- Sign up with the admin key (`ADM-` plus the college code, set in `src/data/colleges.js`)

### Accounts and security
- College entry screen (college + college code) before login or signup
- Email code (OTP) at signup and for password reset, sent through EmailJS
- Passwords hashed with salted **PBKDF2** on the server; logins use signed tokens
- Every request is checked on the server, so students cannot reach teacher-only actions

---

## Tech stack

| Part | Technology |
|---|---|
| Front end | React 19, React Router 7, Vite, CSS3 |
| Back end | Java 17+, the JDK's built-in `HttpServer`, no framework |
| Database access | **JDBC** with `DriverManager` and `PreparedStatement` |
| Database | MySQL 8 (14 tables, see `backend/src/main/resources/schema.sql`) |
| Email | EmailJS (REST API, called from the server) |
| Hosting | Vercel (website) |

---

## Database (MySQL)

14 tables, linked with foreign keys:

| Area | Tables |
|---|---|
| Accounts | `users`, `otp_codes` |
| Classes | `classes`, `class_members` |
| Class content | `posts`, `post_comments`, `class_notes`, `submissions` |
| Quizzes | `quizzes`, `quiz_results` |
| Live classes | `live_classes`, `attendance` |
| Other | `notifications`, `user_data` |

## JDBC code: where to look

| File | What it does |
|---|---|
| `backend/src/main/java/com/studymate/dao/BaseDao.java` | Shared JDBC helpers: gets a `Connection` from the pool, runs a `PreparedStatement` with `?` placeholders, maps the `ResultSet`, closes everything with try-with-resources |
| `dao/UserDao.java`, `ClassDao.java`, `QuizDao.java`, … | One DAO per area, each with its own SQL (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) |
| `web/*Controller.java` | REST endpoints the website calls, e.g. `POST /api/auth/signup` |
| `security/TokenService.java`, `AuthInterceptor.java` | Login tokens and the per-request access check |
| `resources/application.properties` | JDBC URL: `jdbc:mysql://localhost:3306/studymate` |

---

## Running it

You need **Node.js**, **MySQL 8**, **Java 17 or 21** and **IntelliJ IDEA** (or Maven).

**1. Database**
Open `backend/create_studymate.sql` in MySQL Workbench and run it. It creates the `studymate` database and all 14 tables. (The server also creates them by itself on first start.)

**2. Java server**
- Create `backend/config/application.properties` with your MySQL password:
  ```
  db.password=your_mysql_password
  ```
  This file is ignored by Git, so the password never reaches GitHub. EmailJS keys can go here too (`studymate.emailjs.service-id`, `template-id`, `public-key`, `private-key`).
- Open the `backend` folder in IntelliJ and run `StudyMateApplication`.
- Check http://localhost:8080/api/health

**3. Website**
- Copy `.env.example` to `.env` and set `VITE_API_URL=http://localhost:8080`
- Install and start:
  ```
  npm install
  npm run dev
  ```
- Open http://localhost:5173

Leave `VITE_API_URL` empty to run the website on its own, saving to the browser instead of MySQL.

More detail, including putting the server and database online, is in [`BACKEND_GUIDE.md`](BACKEND_GUIDE.md).

---

## Project structure

```
src/                     React website
  pages/                 student, teacher, admin, classroom and public pages
  components/            shared UI (sidebar, notifications, live class pop-up, ...)
  hooks/                 data hooks (classes, quizzes, live classes, notifications, ...)
  services/api.js        calls to the Java server
  services/sync.js       keeps the page in step with the server
backend/                 Java server
  src/main/java/com/studymate/
    dao/                 JDBC data access (one class per area)
    web/                 REST controllers
    security/            tokens and access checks
    service/             email codes (OTP) and EmailJS
  src/main/resources/
    application.properties
    schema.sql           the 14 MySQL tables
  create_studymate.sql   one-click database setup for MySQL Workbench
```
