USE studymate;
-- UC13: College admin dashboard: accounts by role
SELECT role, COUNT(*) AS accounts, SUM(status = 'active') AS active, SUM(status = 'suspended') AS suspended
FROM users
WHERE college = 'chitkara' AND id IN ('T1','T2','S1','S2','S3','S4','S5','S6','S7','A1')
GROUP BY role
ORDER BY accounts DESC;
