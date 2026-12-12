package com.studymate.web;

import com.studymate.dao.AttendanceDao;
import com.studymate.dao.ClassDao;
import com.studymate.dao.LiveDao;
import com.studymate.dao.NotificationDao;
import com.studymate.dao.QuizDao;
import com.studymate.dao.QuizResultDao;
import com.studymate.dao.SubmissionDao;
import com.studymate.dao.UserDao;
import com.studymate.dao.UserDataDao;
import com.studymate.security.AuthInterceptor;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RestController;

/**
 * One call that returns everything the logged-in person is allowed to see, in the same shape the React app
 * already keeps in the browser. The app calls it after login and then every few seconds to stay up to date.
 */
@RestController
public class BootstrapController {
    private final UserDao users;
    private final ClassDao classes;
    private final SubmissionDao submissions;
    private final QuizDao quizzes;
    private final QuizResultDao results;
    private final LiveDao live;
    private final AttendanceDao attendance;
    private final NotificationDao notifications;
    private final UserDataDao userData;

    public BootstrapController(UserDao users, ClassDao classes, SubmissionDao submissions, QuizDao quizzes, QuizResultDao results,
                               LiveDao live, AttendanceDao attendance, NotificationDao notifications, UserDataDao userData) {
        this.users = users;
        this.classes = classes;
        this.submissions = submissions;
        this.quizzes = quizzes;
        this.results = results;
        this.live = live;
        this.attendance = attendance;
        this.notifications = notifications;
        this.userData = userData;
    }

    @GetMapping("/api/bootstrap")
    public Map<String, Object> bootstrap(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me) throws SQLException {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("user", UserDao.toPublic(users.findById(me.id())));

        if (me.isAdmin()) {
            List<String> classIds = classes.idsForCollege(me.college());
            List<Map<String, Object>> people = users.listByCollege(me.college());
            List<String> studentIds = people.stream().filter(u -> "student".equals(u.get("role"))).map(u -> (String) u.get("id")).toList();
            out.put("users", people);
            out.put("classes", classes.loadFull(classIds));
            out.put("classSubmissions", List.of());
            out.put("quizzes", List.of());
            out.put("quizResults", results.listForStudents(studentIds));
            out.put("liveClasses", live.listForClasses(classIds));
            out.put("attendance", List.of());
            out.put("notifications", notifications.listFor(me.id(), List.of()));
        } else if (me.isTeacher()) {
            List<String> classIds = classes.idsForTeacher(me.id());
            List<String> studentIds = classes.memberIds(classIds);
            out.put("users", List.of());
            out.put("classes", classes.loadFull(classIds));
            out.put("classSubmissions", submissions.listForClasses(classIds, null));
            out.put("quizzes", quizzes.listByTeachers(List.of(me.id())));
            out.put("quizResults", results.listFor(quizzes.idsByTeacher(me.id()), studentIds, null));
            out.put("liveClasses", live.listForTeacher(me.id()));
            out.put("attendance", attendance.listForClasses(classIds));
            out.put("notifications", notifications.listFor(me.id(), classIds));
        } else {
            List<String> classIds = classes.idsForMember(me.id());
            List<String> teacherIds = classes.teacherIds(classIds);
            List<Map<String, Object>> visibleQuizzes = quizzes.listByTeachers(teacherIds);
            List<String> quizIds = visibleQuizzes.stream().map(q -> (String) q.get("id")).toList();
            List<String> classmates = new ArrayList<>(classes.memberIds(classIds));
            if (!classmates.contains(me.id())) classmates.add(me.id());

            // Own attempts in full (including quizzes no longer visible), classmates' scores only
            List<Map<String, Object>> myResults = results.listForStudent(me.id());
            List<Map<String, Object>> shared = results.listFor(quizIds, classmates, me.id());
            shared.removeIf(r -> me.id().equals(r.get("studentId")));
            List<Map<String, Object>> allResults = new ArrayList<>(myResults);
            allResults.addAll(shared);

            out.put("users", List.of());
            out.put("classes", classes.loadFull(classIds));
            out.put("classSubmissions", submissions.listForClasses(classIds, me.id()));
            out.put("quizzes", visibleQuizzes);
            out.put("quizResults", allResults);
            out.put("liveClasses", live.listForClasses(classIds));
            out.put("attendance", attendance.listForStudent(me.id()));
            out.put("notifications", notifications.listFor(me.id(), classIds));
        }

        out.put("private", userData.getAll(me.id()));
        return out;
    }
}
