package com.studymate.web;

import com.studymate.dao.UserDao;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.util.Map;
import java.util.Set;

/** College admins approve, suspend or remove accounts in their own college. */
public class AdminController {
    private static final Set<String> STATUSES = Set.of("active", "pending", "suspended");

    private final UserDao users;
    private final Access access;

    public AdminController(UserDao users, Access access) {
        this.users = users;
        this.access = access;
    }
    public Map<String, Object> setStatus(AuthUser me, String id,
                                         Map<String, Object> body) throws SQLException {
        UserDao.UserRow target = targetInMyCollege(me, id);
        String status = Body.text(body, "status");
        if (!STATUSES.contains(status)) throw ApiException.badRequest("Unknown status.");
        users.updateStatus(target.id(), status);
        return Map.of("ok", true);
    }
    public Map<String, Object> remove(AuthUser me, String id) throws SQLException {
        UserDao.UserRow target = targetInMyCollege(me, id);
        users.delete(target.id()); // classes, submissions and results go too (ON DELETE CASCADE)
        return Map.of("ok", true);
    }

    private UserDao.UserRow targetInMyCollege(AuthUser me, String id) throws SQLException {
        access.requireRole(me, "admin");
        UserDao.UserRow target = users.findById(id);
        if (target == null || !target.college().equals(me.college())) throw ApiException.notFound("That account was not found in your college.");
        if (target.role().equals("admin")) throw ApiException.forbidden("Admin accounts cannot be changed here.");
        return target;
    }
}
