package com.studymate.web;

import com.studymate.dao.UserDao;
import com.studymate.security.AuthInterceptor;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.util.Map;
import java.util.Set;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** College admins approve, suspend or remove accounts in their own college. */
@RestController
@RequestMapping("/api/admin/users")
public class AdminController {
    private static final Set<String> STATUSES = Set.of("active", "pending", "suspended");

    private final UserDao users;
    private final Access access;

    public AdminController(UserDao users, Access access) {
        this.users = users;
        this.access = access;
    }

    @PatchMapping("/{id}")
    public Map<String, Object> setStatus(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String id,
                                         @RequestBody Map<String, Object> body) throws SQLException {
        UserDao.UserRow target = targetInMyCollege(me, id);
        String status = Body.text(body, "status");
        if (!STATUSES.contains(status)) throw ApiException.badRequest("Unknown status.");
        users.updateStatus(target.id(), status);
        return Map.of("ok", true);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> remove(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String id) throws SQLException {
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
