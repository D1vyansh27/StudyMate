# StudyMate backend: Java + JDBC + MySQL

```
React website  --fetch / JSON-->  Java backend (plain Java, no framework)  --JDBC-->  MySQL
```

The browser never talks to the database. React calls the REST API, the Java code checks who you are and what you may do, then runs SQL through JDBC (`Connection`, `PreparedStatement`, `ResultSet`).

If `VITE_API_URL` is empty, the website still works on its own using browser storage, exactly as before. Set it and everything is saved in MySQL instead, shared between devices.

---

## 1. Run it on your laptop

**You need:** MySQL Server running, Java 17 or newer, and IntelliJ IDEA (or Maven).

1. **MySQL:** make sure the server is running and you know the `root` password. You don't need to create tables. The backend creates the `studymate` database and all 14 tables on its first start (`backend/src/main/resources/schema.sql`).
2. **Open the backend:** in IntelliJ, File > Open > choose `backend/pom.xml` > "Open as Project". Wait for Maven to download libraries. If it asks for a JDK, pick 17 or newer, or let it download one.
3. **Tell it your MySQL password:** Run > Edit Configurations > StudyMateApplication > Environment variables:
   ```
   DB_PASSWORD=your_mysql_root_password
   ```
   (Add `DB_USER=...` too if you don't use `root`.)
4. **Start it:** open `StudyMateApplication.java` and press the green Run button. Open http://localhost:8080/api/health; it should show `{"ok":true,...}`.
   Command-line alternative inside `backend/`: `mvn package` then `java -jar target/studymate-backend.jar` (with `DB_PASSWORD` set in the terminal first).
5. **Point the website at it:** in the project's `.env` add
   ```
   VITE_API_URL=http://localhost:8080
   ```
   then stop and start the website again (`node node_modules/vite/bin/vite.js`).
6. Sign up again. Accounts saved earlier in the browser are not copied to MySQL. Look at the data in MySQL Workbench: `USE studymate; SELECT * FROM users;`

**Email codes:** if `EMAILJS_SERVICE_ID` is not set for the backend, it runs in demo mode and the sign-up page shows the code. To send real emails from the server, set `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY` (and `EMAILJS_PRIVATE_KEY` if you turned on "Use private key") as backend environment variables. In the EmailJS dashboard go to **Account > Security** and allow **API requests from non-browser applications**, because the email is now sent by the Java server instead of the browser.

---

## 2. Put it online

Three pieces: MySQL in the cloud, the Java backend on a host, the website on Vercel (already done).

### a. MySQL in the cloud: TiDB Cloud Starter (free, MySQL-compatible)
1. Sign up at tidbcloud.com and create a **Starter** cluster (MySQL-compatible).
2. Click **Connect**, choose "Java/JDBC" and copy the host, port (4000), user and password.
3. In its SQL editor run `CREATE DATABASE studymate;`
4. Your `DB_URL` is
   `jdbc:mysql://HOST:4000/studymate?sslMode=VERIFY_IDENTITY&serverTimezone=UTC`
   (TiDB requires an encrypted (TLS) connection. If that fails, try `sslMode=REQUIRED`.)

Other choices: Railway or Aiven Developer have MySQL too, but at the time of writing they cost a few dollars a month (Aiven's free MySQL plan was retired).

### b. Java backend: Render (free web service, Docker)
1. Push this project to GitHub (the `backend/` folder is included).
2. render.com > New > **Web Service** > pick the repo.
   - Language / runtime: **Docker**
   - Root directory: `backend`
   - Instance type: Free
3. Environment variables:
   ```
   DB_URL=jdbc:mysql://HOST:4000/studymate?sslMode=VERIFY_IDENTITY&serverTimezone=UTC
   DB_USER=<tidb user>
   DB_PASSWORD=<tidb password>
   TOKEN_SECRET=<a long random string, e.g. 40+ letters and numbers>
   CORS_ORIGINS=https://studymate-mu-ten.vercel.app,http://localhost:5173
   EMAILJS_SERVICE_ID=service_kizanps
   EMAILJS_TEMPLATE_ID=template_nszx9qt
   EMAILJS_PUBLIC_KEY=<your public key>
   ```
4. Deploy. When it is live, open `https://<your-service>.onrender.com/api/health`.
   Free services sleep after 15 minutes without visits; the first request after that takes about a minute. Open the health link a minute before your demo.

### c. Website: Vercel
Vercel > your project > Settings > Environment Variables > add
`VITE_API_URL=https://<your-service>.onrender.com` > Redeploy.

---

## 3. What is where (for the viva)

**Database tables (MySQL)**

| Table | Holds |
|---|---|
| users | accounts: name, email, PBKDF2 password hash, role, status, college |
| otp_codes | SHA-256 hash of each email code, expiry time, wrong attempts |
| classes | class name, join code, teacher (foreign key to users) |
| class_members | which student joined which class (many-to-many) |
| posts | announcements, material, assignments, quiz posts per class |
| post_comments | comments under posts |
| class_notes | pinned notes in a class |
| submissions | student work, score, feedback, rubric |
| quizzes | quizzes and their questions |
| quiz_results | every attempt with its percentage |
| live_classes | Google Meet sessions, active or ended |
| attendance | who joined which live session (unique per student + session) |
| notifications | bell messages for a person or a whole class |
| user_data | personal lists (subjects, notes, timer sessions, gems...) as JSON |

Key fields are real columns with foreign keys and indexes. Other details are stored in a MySQL `JSON` column, so the React app gets back exactly the object it sent.

**Java code (`backend/src/main/java/com/studymate`)**

| Folder | What it does |
|---|---|
| `dao/` | JDBC: every SQL statement, with `PreparedStatement` and `?` placeholders (prevents SQL injection), try-with-resources closes connections |
| `web/` | `ApiServer` (JDK `HttpServer`: routing, CORS, token check, JSON in/out) and the controllers: permission checks, input validation |
| `security/` | signed login token (HMAC-SHA256, like a JWT) and PBKDF2 password hashing |
| `service/` | email codes (OtpService) and sending email through EmailJS |
| `config/` | settings loader, JDBC `Database`, hand-written JSON reader/writer, college admin keys |

**REST API**

| Method and URL | Who | Does |
|---|---|---|
| POST /api/auth/otp | anyone | email a 6-digit code (sign-up or reset) |
| POST /api/auth/signup | anyone | check code, create account (PBKDF2 hash) |
| POST /api/auth/login | anyone | check password, return token |
| POST /api/auth/reset | anyone | check code, set new password |
| GET /api/bootstrap | logged in | everything this person may see |
| PATCH /api/me, PUT /api/me/data/{key} | logged in | profile, personal lists |
| POST /api/classes, /api/classes/join | teacher / student | create class, join by code |
| POST /api/classes/{id}/posts, .../comments, .../notes | teacher / members | class stream |
| POST /api/submissions, /api/submissions/{id}/grade | student / teacher | turn in work, grade it |
| POST /api/quizzes, /api/quiz-results | teacher / student | save quiz, save attempt |
| POST /api/live, /api/live/{id}/end, /api/attendance | teacher / student | live classes and attendance |
| POST /api/notifications | logged in | bell notification |
| PATCH, DELETE /api/admin/users/{id} | college admin | approve, suspend, remove |

**How the website uses it:** `src/services/api.js` sends requests with the token. `src/services/sync.js` downloads `/api/bootstrap` after login and every 5 seconds, and keeps a copy in the browser so pages stay fast. Each change (new post, grade, join...) is shown at once and sent to the matching API URL.

**Security points to mention:** passwords hashed with salted PBKDF2; OTP checked on the server (only its hash stored, 10-minute expiry, 5 tries); every request re-checks the token and loads the user from MySQL, so a suspended account stops working at once; roles and class membership checked on the server; students only see classmates' scores, not their answers; `PreparedStatement` everywhere.

**Known limits:** updates arrive by polling every 5 s (WebSockets would be instant); file attachments are stored inside posts (cloud file storage would be better for big files); the old browser-only accounts are not migrated.
