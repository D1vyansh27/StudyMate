USE studymate;
-- UC5: List the students in a class
SELECT u.id, u.name, u.email, m.joined_at
FROM classes c
JOIN class_members m ON m.class_id = c.id
JOIN users u ON u.id = m.user_id
WHERE c.code = 'PHY101' AND u.role = 'student'
ORDER BY u.name;
