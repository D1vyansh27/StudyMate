package com.studymate.web;

import com.studymate.config.Ids;
import com.studymate.dao.NotificationDao;
import com.studymate.dao.UserDao;
import com.studymate.security.AuthInterceptor;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Saves a bell notification for one person or a whole class. */
@RestController
public class NotificationController {
    private final NotificationDao notifications;
    private final UserDao users;
    private final Access access;

    public NotificationController(NotificationDao notifications, UserDao users, Access access) {
        this.notifications = notifications;
        this.users = users;
        this.access = access;
    }

    @PostMapping("/api/notifications")
    public Map<String, Object> send(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @RequestBody Map<String, Object> body) throws SQLException {
        String toUser = Body.textOrNull(Body.required(body), "toUserId");
        String classId = Body.textOrNull(body, "classId");
        if (toUser == null && classId == null) throw ApiException.badRequest("Say who the notification is for.");

        if (classId != null) access.requireInClass(me, classId);
        if (toUser != null) {
            UserDao.UserRow target = users.findById(toUser);
            if (target == null || !target.college().equals(me.college())) throw ApiException.notFound("That person was not found.");
        }
        String text = Body.text(body, "text");
        if (text.isEmpty() || text.length() > 500) throw ApiException.badRequest("Notification text is missing or too long.");

        Map<String, Object> data = Body.without(body, "id", "by", "toUserId", "classId");
        data.put("text", text);
        data.putIfAbsent("createdAt", Instant.now().toString());
        notifications.insert(Ids.accept(body.get("id")), me.id(), toUser, classId, data);
        return Map.of("ok", true);
    }
}
