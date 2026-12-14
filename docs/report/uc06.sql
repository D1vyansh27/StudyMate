USE studymate;
-- UC6: Each class with its teacher and number of students
SELECT c.code, c.data->>'$.name' AS class_name, t.name AS teacher, COUNT(m.user_id) AS students
FROM classes c
JOIN users t ON t.id = c.teacher_id
LEFT JOIN class_members m ON m.class_id = c.id
GROUP BY c.id, c.code, class_name, t.name
ORDER BY students DESC, c.code;
