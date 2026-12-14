USE studymate;
-- UC2: Look up an account at login
SELECT id, name, role, status, college
FROM users
WHERE email = 'divyansh.sharma@example.com' AND status = 'active';
