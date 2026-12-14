USE studymate;
-- UC8: Submissions waiting to be graded, for one teacher
SELECT c.code, p.data->>'$.title' AS assignment, u.name AS student, s.submitted_at
FROM submissions s
JOIN posts p ON p.id = s.post_id
JOIN classes c ON c.id = s.class_id
JOIN users u ON u.id = s.student_id
WHERE s.score IS NULL AND c.teacher_id IN ('T1', 'T2')
ORDER BY s.submitted_at;
