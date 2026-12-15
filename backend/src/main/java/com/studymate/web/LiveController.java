package com.studymate.web;

import com.studymate.config.Ids;
import com.studymate.dao.AttendanceDao;
import com.studymate.dao.LiveDao;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.time.Instant;
import java.util.Map;

/** Starting and ending live Google Meet classes, and attendance when students join. */
public class LiveController {
    private final LiveDao live;
    private final AttendanceDao attendance;
    private final Access access;

    public LiveController(LiveDao live, AttendanceDao attendance, Access access) {
        this.live = live;
        this.attendance = attendance;
        this.access = access;
    }
    public Map<String, Object> start(AuthUser me, Map<String, Object> body) throws SQLException {
        access.requireRole(me, "teacher");
        String link = Body.text(Body.required(body), "link");
        if (!link.matches("https://meet\\.google\\.com/[A-Za-z0-9-]+.*")) throw ApiException.badRequest("Paste the full Google Meet link.");
        String classId = Body.textOrNull(body, "classId");
        if (classId != null) access.requireTeacherOf(me, classId);

        String id = Ids.accept(body.get("id"));
        Map<String, Object> data = Body.without(body, "id", "active", "teacherId");
        data.putIfAbsent("startedAt", Instant.now().toString());
        live.start(id, me.id(), classId, Body.textOrNull(body, "subjectId"), data);
        return Map.of("ok", true, "id", id);
    }
    public Map<String, Object> end(AuthUser me, String id) throws SQLException {
        LiveDao.LiveRef l = live.find(id);
        if (l == null) return Map.of("ok", true);
        if (!l.teacherId().equals(me.id())) throw ApiException.forbidden("Only the teacher who started this class can end it.");
        live.end(id);
        return Map.of("ok", true);
    }

    /** Called when a student clicks "Join live class". */
    public Map<String, Object> mark(AuthUser me, Map<String, Object> body) throws SQLException {
        access.requireRole(me, "student");
        String liveId = Body.text(Body.required(body), "liveId");
        LiveDao.LiveRef l = live.find(liveId);
        if (l == null) throw ApiException.notFound("That live class has ended.");
        if (l.classId() != null) access.requireInClass(me, l.classId());

        Map<String, Object> data = Body.without(body, "id", "liveId", "classId", "studentId");
        data.put("studentName", me.name());
        data.putIfAbsent("joinedAt", Instant.now().toString());
        attendance.mark(Ids.accept(body.get("id")), liveId, l.classId(), me.id(), data);
        return Map.of("ok", true);
    }
}
