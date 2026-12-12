-- StudyMate database. Runs on every start, and IF NOT EXISTS makes it safe to run again.
-- Key fields are real columns (for joins, lookups and permissions).
-- The rest of each record is kept in a JSON column so the React app gets back exactly the shape it sent.

CREATE TABLE IF NOT EXISTS users (
  id             VARCHAR(40)  NOT NULL PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(190) NOT NULL,
  password_hash  VARCHAR(100) NOT NULL,
  role           VARCHAR(10)  NOT NULL,
  status         VARCHAR(12)  NOT NULL DEFAULT 'active',
  college        VARCHAR(20)  NOT NULL,
  avatar         MEDIUMTEXT   NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_college (college)
);

CREATE TABLE IF NOT EXISTS otp_codes (
  email       VARCHAR(190) NOT NULL,
  purpose     VARCHAR(10)  NOT NULL,
  code_hash   CHAR(64)     NOT NULL,
  expires_at  BIGINT       NOT NULL,
  attempts    INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (email, purpose)
);

CREATE TABLE IF NOT EXISTS classes (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  teacher_id  VARCHAR(40) NOT NULL,
  subject_id  VARCHAR(40) NULL,
  code        VARCHAR(10) NOT NULL,
  college     VARCHAR(20) NULL,
  data        JSON        NOT NULL,
  created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_classes_code (code),
  KEY idx_classes_teacher (teacher_id),
  CONSTRAINT fk_classes_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS class_members (
  class_id   VARCHAR(40) NOT NULL,
  user_id    VARCHAR(40) NOT NULL,
  joined_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (class_id, user_id),
  KEY idx_members_user (user_id),
  CONSTRAINT fk_members_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_members_user  FOREIGN KEY (user_id)  REFERENCES users(id)   ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS posts (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  class_id    VARCHAR(40) NOT NULL,
  author_id   VARCHAR(40) NOT NULL,
  type        VARCHAR(12) NOT NULL,
  data        JSON        NOT NULL,
  created_at  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY idx_posts_class (class_id),
  CONSTRAINT fk_posts_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS post_comments (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  post_id     VARCHAR(40) NOT NULL,
  author_id   VARCHAR(40) NOT NULL,
  data        JSON        NOT NULL,
  created_at  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY idx_comments_post (post_id),
  CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS class_notes (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  class_id    VARCHAR(40) NOT NULL,
  author_id   VARCHAR(40) NOT NULL,
  data        JSON        NOT NULL,
  created_at  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY idx_notes_class (class_id),
  CONSTRAINT fk_notes_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS submissions (
  id            VARCHAR(40)   NOT NULL PRIMARY KEY,
  class_id      VARCHAR(40)   NOT NULL,
  post_id       VARCHAR(40)   NOT NULL,
  student_id    VARCHAR(40)   NOT NULL,
  score         DECIMAL(8,2)  NULL,
  data          JSON          NOT NULL,
  submitted_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_subs_post (post_id),
  KEY idx_subs_student (student_id),
  CONSTRAINT fk_subs_class   FOREIGN KEY (class_id)   REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_subs_student FOREIGN KEY (student_id) REFERENCES users(id)   ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quizzes (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  teacher_id  VARCHAR(40) NOT NULL,
  data        JSON        NOT NULL,
  created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_quizzes_teacher (teacher_id),
  CONSTRAINT fk_quizzes_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id            VARCHAR(40) NOT NULL PRIMARY KEY,
  quiz_id       VARCHAR(40) NOT NULL,
  student_id    VARCHAR(40) NOT NULL,
  percentage    INT         NOT NULL,
  data          JSON        NOT NULL,
  attempted_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_results_quiz (quiz_id),
  KEY idx_results_student (student_id),
  CONSTRAINT fk_results_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS live_classes (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  teacher_id  VARCHAR(40) NOT NULL,
  class_id    VARCHAR(40) NULL,
  subject_id  VARCHAR(40) NULL,
  active      BOOLEAN     NOT NULL DEFAULT TRUE,
  data        JSON        NOT NULL,
  started_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_live_class (class_id),
  KEY idx_live_teacher (teacher_id),
  CONSTRAINT fk_live_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attendance (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  live_id     VARCHAR(40) NOT NULL,
  class_id    VARCHAR(40) NULL,
  student_id  VARCHAR(40) NOT NULL,
  data        JSON        NOT NULL,
  joined_at   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_attendance (live_id, student_id),
  KEY idx_attendance_class (class_id),
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  by_user     VARCHAR(40) NULL,
  to_user     VARCHAR(40) NULL,
  class_id    VARCHAR(40) NULL,
  data        JSON        NOT NULL,
  created_at  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY idx_notes_to (to_user),
  KEY idx_notes_classid (class_id)
);

-- Personal data that only its owner reads: subjects, notes, flashcard material, timer sessions, gems ...
CREATE TABLE IF NOT EXISTS user_data (
  user_id     VARCHAR(40) NOT NULL,
  data_key    VARCHAR(40) NOT NULL,
  data_value  JSON        NOT NULL,
  updated_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, data_key),
  CONSTRAINT fk_userdata_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
