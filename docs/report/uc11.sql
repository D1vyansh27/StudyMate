USE studymate;
-- UC11: Live class going on right now, with its join link
SELECT c.code, c.data->>'$.name' AS class_name, u.name AS teacher, l.data->>'$.link' AS meet_link, l.started_at
FROM live_classes l
JOIN classes c ON c.id = l.class_id
JOIN users u ON u.id = l.teacher_id
WHERE l.active = TRUE;
