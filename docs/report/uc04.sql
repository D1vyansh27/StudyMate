USE studymate;
-- UC4: Student joins a class using its code
INSERT INTO class_members (class_id, user_id)
SELECT id, 'S6' FROM classes WHERE code = 'MTH110';
SELECT c.code, u.name AS student, m.joined_at
FROM class_members m
JOIN classes c ON c.id = m.class_id
JOIN users u ON u.id = m.user_id
WHERE c.code = 'MTH110'
ORDER BY m.joined_at;
