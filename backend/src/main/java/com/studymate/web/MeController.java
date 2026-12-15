package com.studymate.web;

import com.studymate.dao.UserDao;
import com.studymate.dao.UserDataDao;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.util.Map;
import java.util.Set;

/** The logged-in person's own profile and personal lists. */
public class MeController {
    /** The only personal keys the app may save. Anything else is rejected. */
    public static final Set<String> PRIVATE_KEYS = Set.of(
        "subjects", "materials", "summaries", "savedQuestions", "studentNotebook",
        "teacherSubjects", "teacherMaterials", "questionBank", "studySessions", "gemsAwarded", "notificationsRead");

    private final UserDao users;
    private final UserDataDao userData;

    public MeController(UserDao users, UserDataDao userData) {
        this.users = users;
        this.userData = userData;
    }
    public Map<String, Object> me(AuthUser me) throws SQLException {
        return UserDao.toPublic(users.findById(me.id()));
    }
    public Map<String, Object> update(AuthUser me, Map<String, Object> body) throws SQLException {
        String name = Body.text(body, "name");
        if (name.length() < 2 || name.length() > 100) throw ApiException.badRequest("Please enter at least 2 characters for your name.");
        String avatar = Body.text(body, "avatar");
        if (avatar.length() > 2_000_000) throw ApiException.badRequest("That photo is too large. Choose a smaller image.");
        users.updateProfile(me.id(), name, avatar.isEmpty() ? null : avatar);
        return UserDao.toPublic(users.findById(me.id()));
    }

    /** Saves one personal list, e.g. PUT /api/me/data/subjects with {"value": [...]}. */
    public Map<String, Object> saveData(AuthUser me, String key,
                                        Map<String, Object> body) throws SQLException {
        if (!PRIVATE_KEYS.contains(key)) throw ApiException.badRequest("Unknown data key.");
        if (body == null || !body.containsKey("value")) throw ApiException.badRequest("Missing value.");
        userData.put(me.id(), key, body.get("value"));
        return Map.of("ok", true);
    }
}
