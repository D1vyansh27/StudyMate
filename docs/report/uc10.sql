USE studymate;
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
