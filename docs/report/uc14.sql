USE studymate;
-- UC14: Admin suspends an account
UPDATE users SET status = 'suspended' WHERE id = 'S6';
SELECT id, name, role, status FROM users WHERE id = 'S6';
