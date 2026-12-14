USE studymate;
-- UC1: Register a new student
INSERT INTO users (id, name, email, password_hash, role, status, college)
VALUES ('S7', 'Riya Malhotra', 'riya.malhotra@example.com',
        '$2a$10$demoHashStudentRiya000000000000000000000000000000', 'student', 'active', 'chitkara');
SELECT id, name, email, role, status, college, created_at
FROM users WHERE email = 'riya.malhotra@example.com';
