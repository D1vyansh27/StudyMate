USE studymate;
-- UC3: Teacher creates a class with a unique join code
INSERT INTO classes (id, teacher_id, code, college, data)
VALUES ('C4', 'T2', 'DBM305', 'chitkara', '{"name": "Database Management Systems", "section": "A"}');
SELECT c.id, c.code, c.data->>'$.name' AS class_name, u.name AS teacher
FROM classes c JOIN users u ON u.id = c.teacher_id
WHERE c.code = 'DBM305';
