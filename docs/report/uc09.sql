USE studymate;
-- UC9: Quiz leaderboard (average score, ranked)
SELECT RANK() OVER (ORDER BY AVG(r.percentage) DESC) AS `rank`,
       u.name AS student, COUNT(*) AS quizzes_taken, ROUND(AVG(r.percentage), 1) AS avg_percent
FROM quiz_results r
JOIN users u ON u.id = r.student_id
GROUP BY u.id, u.name
ORDER BY `rank`, u.name;
