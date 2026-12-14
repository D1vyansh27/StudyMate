USE studymate;
-- UC7: Students who have not submitted an assignment
SELECT u.name AS student, p.data->>'$.title' AS assignment, p.data->>'$.due' AS due_date
FROM posts p
JOIN class_members m ON m.class_id = p.class_id
JOIN users u ON u.id = m.user_id
WHERE p.type = 'assignment'
  AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s.post_id = p.id AND s.student_id = u.id)
ORDER BY assignment, student;
