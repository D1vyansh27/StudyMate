USE studymate;
-- UC15: Deleting a class removes its members, posts and submissions (ON DELETE CASCADE)
DELETE FROM classes WHERE id = 'C3';
SELECT
  (SELECT COUNT(*) FROM classes WHERE id = 'C3')             AS class_rows,
  (SELECT COUNT(*) FROM class_members WHERE class_id = 'C3') AS member_rows;
