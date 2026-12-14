USE studymate;
-- UC12: Latest notifications for a student (personal ones and those for their classes)
SELECT n.created_at, n.data->>'$.text' AS message,
       CASE WHEN n.to_user IS NOT NULL THEN 'Personal' ELSE 'Class' END AS type
FROM notifications n
WHERE n.to_user = 'S1'
   OR n.class_id IN (SELECT class_id FROM class_members WHERE user_id = 'S1')
ORDER BY n.created_at DESC
LIMIT 5;
