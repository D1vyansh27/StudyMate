package com.studymate.web;

import com.studymate.dao.ClassDao;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import org.springframework.stereotype.Component;

/** Permission checks shared by the controllers. The browser is never trusted to decide who may do what. */
@Component
public class Access {
    private final ClassDao classes;

    public Access(ClassDao classes) {
        this.classes = classes;
    }

    public ClassDao.ClassRef classOrThrow(String classId) throws SQLException {
        ClassDao.ClassRef c = classId == null ? null : classes.find(classId);
        if (c == null) throw ApiException.notFound("That class no longer exists.");
        return c;
    }

    /** Only the class's own teacher. */
    public ClassDao.ClassRef requireTeacherOf(AuthUser me, String classId) throws SQLException {
        ClassDao.ClassRef c = classOrThrow(classId);
        if (!c.teacherId().equals(me.id())) throw ApiException.forbidden("Only the teacher of this class can do that.");
        return c;
    }

    /** The teacher or a student who joined. */
    public ClassDao.ClassRef requireInClass(AuthUser me, String classId) throws SQLException {
        ClassDao.ClassRef c = classOrThrow(classId);
        if (!c.teacherId().equals(me.id()) && !classes.isMember(classId, me.id())) {
            throw ApiException.forbidden("Join this class first.");
        }
        return c;
    }

    public void requireRole(AuthUser me, String role) {
        if (!role.equals(me.role())) throw ApiException.forbidden("Only a " + role + " can do that.");
    }
}
