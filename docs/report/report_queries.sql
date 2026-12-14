-- StudyMate report: one query block per use case. Run report_setup.sql first.
USE studymate;

-- UC1: Register a new student
INSERT INTO users (id, name, email, password_hash, role, status, college)
VALUES ('S7', 'Riya Malhotra', 'riya.malhotra@example.com',
        '$2a$10$demoHashStudentRiya000000000000000000000000000000', 'student', 'active', 'chitkara');
SELECT id, name, email, role, status, college, created_at
FROM users WHERE email = 'riya.malhotra@example.com';

-- UC2: Look up an account at login
SELECT id, name, role, status, college
FROM users
WHERE email = 'divyansh.sharma@example.com' AND status = 'active';

-- UC3: Teacher creates a class with a unique join code
INSERT INTO classes (id, teacher_id, code, college, data)
VALUES ('C4', 'T2', 'DBM305', 'chitkara', '{"name": "Database Management Systems", "section": "A"}');
SELECT c.id, c.code, c.data->>'$.name' AS class_name, u.name AS teacher
FROM classes c JOIN users u ON u.id = c.teacher_id
WHERE c.code = 'DBM305';

-- UC4: Student joins a class using its code
INSERT INTO class_members (class_id, user_id)
SELECT id, 'S6' FROM classes WHERE code = 'MTH110';
SELECT c.code, u.name AS student, m.joined_at
FROM class_members m
JOIN classes c ON c.id = m.class_id
JOIN users u ON u.id = m.user_id
WHERE c.code = 'MTH110'
ORDER BY m.joined_at;

-- UC5: List the students in a class
SELECT u.id, u.name, u.email, m.joined_at
FROM classes c
JOIN class_members m ON m.class_id = c.id
JOIN users u ON u.id = m.user_id
WHERE c.code = 'PHY101' AND u.role = 'student'
ORDER BY u.name;

-- UC6: Each class with its teacher and number of students
SELECT c.code, c.data->>'$.name' AS class_name, t.name AS teacher, COUNT(m.user_id) AS students
FROM classes c
JOIN users t ON t.id = c.teacher_id
LEFT JOIN class_members m ON m.class_id = c.id
GROUP BY c.id, c.code, class_name, t.name
ORDER BY students DESC, c.code;

-- UC7: Students who have not submitted an assignment
SELECT u.name AS student, p.data->>'$.title' AS assignment, p.data->>'$.due' AS due_date
FROM posts p
JOIN class_members m ON m.class_id = p.class_id
JOIN users u ON u.id = m.user_id
WHERE p.type = 'assignment'
  AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s.post_id = p.id AND s.student_id = u.id)
ORDER BY assignment, student;

-- UC8: Submissions waiting to be graded, for one teacher
SELECT c.code, p.data->>'$.title' AS assignment, u.name AS student, s.submitted_at
FROM submissions s
JOIN posts p ON p.id = s.post_id
JOIN classes c ON c.id = s.class_id
JOIN users u ON u.id = s.student_id
WHERE s.score IS NULL AND c.teacher_id IN ('T1', 'T2')
ORDER BY s.submitted_at;

-- UC9: Quiz leaderboard (average score, ranked)
SELECT RANK() OVER (ORDER BY AVG(r.percentage) DESC) AS `rank`,
       u.name AS student, COUNT(*) AS quizzes_taken, ROUND(AVG(r.percentage), 1) AS avg_percent
FROM quiz_results r
JOIN users u ON u.id = r.student_id
GROUP BY u.id, u.name
ORDER BY `rank`, u.name;

-- UC10: Attendance percentage for each student in Physics 101
SELECT u.name AS student,
       COUNT(a.id) AS attended,
       (SELECT COUNT(*) FROM live_classes l WHERE l.class_id = 'C1') AS sessions,
       ROUND(100 * COUNT(a.id) / (SELECT COUNT(*) FROM live_classes l WHERE l.class_id = 'C1'), 0) AS attendance_percent
FROM class_members m
JOIN users u ON u.id = m.user_id
LEFT JOIN attendance a ON a.student_id = m.user_id AND a.class_id = m.class_id
WHERE m.class_id = 'C1'
GROUP BY u.id, u.name
ORDER BY attendance_percent DESC, student;

-- UC11: Live class going on right now, with its join link
SELECT c.code, c.data->>'$.name' AS class_name, u.name AS teacher, l.data->>'$.link' AS meet_link, l.started_at
FROM live_classes l
JOIN classes c ON c.id = l.class_id
JOIN users u ON u.id = l.teacher_id
WHERE l.active = TRUE;

-- UC12: Latest notifications for a student (personal ones and those for their classes)
SELECT n.created_at, n.data->>'$.text' AS message,
       CASE WHEN n.to_user IS NOT NULL THEN 'Personal' ELSE 'Class' END AS type
FROM notifications n
WHERE n.to_user = 'S1'
   OR n.class_id IN (SELECT class_id FROM class_members WHERE user_id = 'S1')
ORDER BY n.created_at DESC
LIMIT 5;

-- UC13: College admin dashboard: accounts by role
SELECT role, COUNT(*) AS accounts, SUM(status = 'active') AS active, SUM(status = 'suspended') AS suspended
FROM users
WHERE college = 'chitkara' AND id IN ('T1','T2','S1','S2','S3','S4','S5','S6','S7','A1')
GROUP BY role
ORDER BY accounts DESC;

-- UC14: Admin suspends an account
UPDATE users SET status = 'suspended' WHERE id = 'S6';
SELECT id, name, role, status FROM users WHERE id = 'S6';

-- UC15: Deleting a class removes its members, posts and submissions (ON DELETE CASCADE)
DELETE FROM classes WHERE id = 'C3';
SELECT
  (SELECT COUNT(*) FROM classes WHERE id = 'C3')             AS class_rows,
  (SELECT COUNT(*) FROM class_members WHERE class_id = 'C3') AS member_rows;
