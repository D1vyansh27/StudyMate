-- StudyMate report: sample data for the use-case queries.
-- Safe to run more than once: it first removes only these demo rows (ids starting with T, S, A, C, P... as below).
USE studymate;

DELETE FROM users WHERE id IN ('T1','T2','S1','S2','S3','S4','S5','S6','S7','A1');
DELETE FROM otp_codes WHERE email = 'riya.malhotra@example.com';
DELETE FROM quiz_results WHERE id LIKE 'R_%';
DELETE FROM live_classes WHERE id IN ('L1','L2','L3');
DELETE FROM notifications WHERE id LIKE 'N_%';

-- Users: 2 teachers, 6 students, 1 college admin (passwords are BCrypt hashes in the real app; dummy here)
INSERT INTO users (id, name, email, password_hash, role, status, college, created_at) VALUES
('T1', 'Dr. Anita Mehta',   'anita.mehta@example.com',   '$2a$10$demoHashTeacherAnita000000000000000000000000000000', 'teacher', 'active', 'chitkara', '2026-11-02 09:15:00'),
('T2', 'Prof. Rajiv Rao',   'rajiv.rao@example.com',     '$2a$10$demoHashTeacherRajiv000000000000000000000000000000', 'teacher', 'active', 'chitkara', '2026-11-02 09:40:00'),
('S1', 'Divyansh Sharma',   'divyansh.sharma@example.com','$2a$10$demoHashStudentDivyansh00000000000000000000000000', 'student', 'active', 'chitkara', '2026-11-03 10:05:00'),
('S2', 'Aarav Gupta',       'aarav.gupta@example.com',   '$2a$10$demoHashStudentAarav00000000000000000000000000000', 'student', 'active', 'chitkara', '2026-11-03 10:12:00'),
('S3', 'Isha Verma',        'isha.verma@example.com',    '$2a$10$demoHashStudentIsha000000000000000000000000000000', 'student', 'active', 'chitkara', '2026-11-03 11:30:00'),
('S4', 'Kabir Singh',       'kabir.singh@example.com',   '$2a$10$demoHashStudentKabir00000000000000000000000000000', 'student', 'active', 'chitkara', '2026-11-04 08:50:00'),
('S5', 'Meera Nair',        'meera.nair@example.com',    '$2a$10$demoHashStudentMeera00000000000000000000000000000', 'student', 'active', 'chitkara', '2026-11-04 09:20:00'),
('S6', 'Rohan Das',         'rohan.das@example.com',     '$2a$10$demoHashStudentRohan00000000000000000000000000000', 'student', 'active', 'chitkara', '2026-11-05 14:10:00'),
('A1', 'Neha Kapoor',       'neha.kapoor@example.com',   '$2a$10$demoHashAdminNeha000000000000000000000000000000000', 'admin',   'active', 'chitkara', '2026-11-01 08:00:00');

-- Classes (data holds the class name and section, as the app stores it)
INSERT INTO classes (id, teacher_id, subject_id, code, college, data, created_at) VALUES
('C1', 'T1', NULL, 'PHY101', 'chitkara', '{"name": "Physics 101", "section": "A"}',            '2026-11-06 10:00:00'),
('C2', 'T2', NULL, 'DSA202', 'chitkara', '{"name": "Data Structures", "section": "B"}',        '2026-11-06 11:00:00'),
('C3', 'T1', NULL, 'MTH110', 'chitkara', '{"name": "Engineering Maths", "section": "A"}',      '2026-11-07 09:30:00');

INSERT INTO class_members (class_id, user_id, joined_at) VALUES
('C1','S1','2026-11-06 12:00:00'), ('C1','S2','2026-11-06 12:20:00'), ('C1','S3','2026-11-06 13:05:00'), ('C1','S4','2026-11-07 09:00:00'),
('C2','S1','2026-11-06 15:00:00'), ('C2','S3','2026-11-06 15:30:00'), ('C2','S5','2026-11-07 10:10:00'), ('C2','S6','2026-11-08 11:45:00'),
('C3','S2','2026-11-07 10:00:00'), ('C3','S4','2026-11-07 10:30:00'), ('C3','S5','2026-11-08 09:15:00');

-- Class stream posts: assignments, announcements and material
INSERT INTO posts (id, class_id, author_id, type, data, created_at) VALUES
('P1', 'C1', 'T1', 'assignment',   '{"title": "Lab Report: Newton''s Laws", "points": 20, "due": "2026-12-18"}', '2026-12-01 09:00:00'),
('P2', 'C1', 'T1', 'announcement', '{"title": "Quiz on Friday", "text": "Chapters 3 and 4"}',                  '2026-12-02 10:30:00'),
('P3', 'C2', 'T2', 'assignment',   '{"title": "Linked List Implementation", "points": 20, "due": "2026-12-20"}', '2026-12-03 11:00:00'),
('P4', 'C2', 'T2', 'material',     '{"title": "Stacks and Queues notes"}',                                    '2026-12-04 08:45:00');

INSERT INTO post_comments (id, post_id, author_id, data, created_at) VALUES
('PC1', 'P1', 'S2', '{"text": "Can we submit a PDF?"}', '2026-12-01 18:20:00'),
('PC2', 'P1', 'T1', '{"text": "Yes, PDF is fine."}',    '2026-12-01 19:05:00');

INSERT INTO class_notes (id, class_id, author_id, data, created_at) VALUES
('CN1', 'C1', 'S1', '{"text": "F = ma, remember units"}', '2026-12-02 20:00:00');

-- Submissions (score NULL = not graded yet)
INSERT INTO submissions (id, class_id, post_id, student_id, score, data, submitted_at) VALUES
('SB1', 'C1', 'P1', 'S1', 18.00, '{"file": "lab_divyansh.pdf"}', '2026-12-10 21:15:00'),
('SB2', 'C1', 'P1', 'S2', 15.00, '{"file": "lab_aarav.pdf"}',    '2026-12-11 19:40:00'),
('SB3', 'C1', 'P1', 'S3', NULL,  '{"file": "lab_isha.pdf"}',     '2026-12-12 22:05:00'),
('SB4', 'C2', 'P3', 'S1', 20.00, '{"file": "ll_divyansh.zip"}',  '2026-12-12 17:30:00'),
('SB5', 'C2', 'P3', 'S5', 17.00, '{"file": "ll_meera.zip"}',     '2026-12-13 10:00:00'),
('SB6', 'C2', 'P3', 'S6', NULL,  '{"file": "ll_rohan.zip"}',     '2026-12-13 11:20:00');

-- Quizzes and results
INSERT INTO quizzes (id, teacher_id, data, created_at) VALUES
('Q1', 'T1', '{"title": "Newton''s Laws Quiz", "classId": "C1", "questions": 10}',  '2026-12-05 09:00:00'),
('Q2', 'T2', '{"title": "Stacks and Queues Quiz", "classId": "C2", "questions": 10}', '2026-12-06 09:00:00');

INSERT INTO quiz_results (id, quiz_id, student_id, percentage, data, attempted_at) VALUES
('R_1', 'Q1', 'S1', 90, '{"correct": 9}', '2026-12-05 11:00:00'),
('R_2', 'Q1', 'S2', 70, '{"correct": 7}', '2026-12-05 11:05:00'),
('R_3', 'Q1', 'S3', 80, '{"correct": 8}', '2026-12-05 11:10:00'),
('R_4', 'Q1', 'S4', 60, '{"correct": 6}', '2026-12-05 11:20:00'),
('R_5', 'Q2', 'S1', 85, '{"correct": 8}', '2026-12-06 12:00:00'),
('R_6', 'Q2', 'S3', 95, '{"correct": 9}', '2026-12-06 12:04:00'),
('R_7', 'Q2', 'S5', 75, '{"correct": 7}', '2026-12-06 12:09:00'),
('R_8', 'Q2', 'S6', 65, '{"correct": 6}', '2026-12-06 12:15:00');

-- Live classes (only one active per class) and attendance
INSERT INTO live_classes (id, teacher_id, class_id, subject_id, active, data, started_at) VALUES
('L1', 'T1', 'C1', NULL, FALSE, '{"title": "Physics revision", "link": "https://meet.google.com/abc-defg-hij"}', '2026-12-08 10:00:00'),
('L2', 'T1', 'C1', NULL, TRUE,  '{"title": "Newton''s laws doubts", "link": "https://meet.google.com/klm-nopq-rst"}', '2026-12-13 10:00:00'),
('L3', 'T2', 'C2', NULL, FALSE, '{"title": "Linked lists walkthrough", "link": "https://meet.google.com/uvw-xyza-bcd"}', '2026-12-09 15:00:00');

INSERT INTO attendance (id, live_id, class_id, student_id, data, joined_at) VALUES
('AT1', 'L1', 'C1', 'S1', '{}', '2026-12-08 10:01:00'),
('AT2', 'L1', 'C1', 'S2', '{}', '2026-12-08 10:03:00'),
('AT3', 'L1', 'C1', 'S3', '{}', '2026-12-08 10:06:00'),
('AT4', 'L2', 'C1', 'S1', '{}', '2026-12-13 10:02:00'),
('AT5', 'L2', 'C1', 'S4', '{}', '2026-12-13 10:04:00'),
('AT6', 'L3', 'C2', 'S1', '{}', '2026-12-09 15:01:00'),
('AT7', 'L3', 'C2', 'S3', '{}', '2026-12-09 15:02:00'),
('AT8', 'L3', 'C2', 'S5', '{}', '2026-12-09 15:05:00');

-- Notifications: to one user (to_user) or to a whole class (class_id)
INSERT INTO notifications (id, by_user, to_user, class_id, data, created_at) VALUES
('N_1', 'T1', NULL, 'C1', '{"text": "New assignment: Lab Report: Newton''s Laws"}', '2026-12-01 09:00:01'),
('N_2', 'T1', NULL, 'C1', '{"text": "Dr. Anita Mehta started a live class"}',       '2026-12-13 10:00:01'),
('N_3', 'T2', NULL, 'C2', '{"text": "New quiz: Stacks and Queues Quiz"}',           '2026-12-06 09:00:01'),
('N_4', 'T1', 'S1', NULL, '{"text": "Your lab report was graded: 18/20"}',          '2026-12-11 16:30:00'),
('N_5', 'T2', 'S1', NULL, '{"text": "Your linked list assignment was graded: 20/20"}', '2026-12-13 12:10:00');

INSERT INTO user_data (user_id, data_key, data_value) VALUES
('S1', 'studyTimer', '{"minutesThisWeek": 400, "streakDays": 6}');

INSERT INTO otp_codes (email, purpose, code_hash, expires_at, attempts) VALUES
('riya.malhotra@example.com', 'signup', SHA2('482913', 256), UNIX_TIMESTAMP() * 1000 + 600000, 0);
