package com.studymate;

import com.studymate.config.Config;
import com.studymate.config.Database;
import com.studymate.config.Json;
import com.studymate.dao.AttendanceDao;
import com.studymate.dao.ClassDao;
import com.studymate.dao.LiveDao;
import com.studymate.dao.NotificationDao;
import com.studymate.dao.OtpDao;
import com.studymate.dao.QuizDao;
import com.studymate.dao.QuizResultDao;
import com.studymate.dao.SubmissionDao;
import com.studymate.dao.UserDao;
import com.studymate.dao.UserDataDao;
import com.studymate.security.PasswordHasher;
import com.studymate.security.TokenService;
import com.studymate.service.EmailService;
import com.studymate.service.OtpService;
import com.studymate.web.Access;
import com.studymate.web.AdminController;
import com.studymate.web.ApiServer;
import com.studymate.web.AuthController;
import com.studymate.web.BootstrapController;
import com.studymate.web.ClassController;
import com.studymate.web.HealthController;
import com.studymate.web.LiveController;
import com.studymate.web.MeController;
import com.studymate.web.NotificationController;
import com.studymate.web.WorkController;

/**
 * Starts StudyMate's server in plain Java: no framework.
 * 1. read the settings, 2. connect to MySQL with JDBC and create the tables,
 * 3. create every DAO, service and controller by hand, 4. map each URL to a controller method, 5. start listening.
 */
public class StudyMateApplication {
    public static void main(String[] args) throws Exception {
        // 1. Settings
        Config config = new Config();
        int port = config.getInt("server.port", 8080);
        String dbUrl = config.get("db.url", "jdbc:mysql://localhost:3306/studymate?createDatabaseIfNotExist=true&serverTimezone=UTC");
        String dbUser = config.get("db.user", "root");
        String dbPassword = config.get("db.password", "");
        if (dbPassword.isEmpty()) dbPassword = config.get("spring.datasource.password", ""); // older local config files

        // 2. Database
        Database db = new Database(dbUrl, dbUser, dbPassword);
        db.runSchema();
        Json json = new Json();

        // 3. DAOs (all SQL lives here), services and controllers
        UserDao users = new UserDao(db, json);
        ClassDao classes = new ClassDao(db, json);
        SubmissionDao submissions = new SubmissionDao(db, json);
        QuizDao quizzes = new QuizDao(db, json);
        QuizResultDao results = new QuizResultDao(db, json);
        LiveDao live = new LiveDao(db, json);
        AttendanceDao attendance = new AttendanceDao(db, json);
        NotificationDao notifications = new NotificationDao(db, json);
        UserDataDao userData = new UserDataDao(db, json);
        OtpDao otps = new OtpDao(db, json);

        TokenService tokens = new TokenService(config.get("studymate.token-secret", "change-me-local-dev-secret-change-me"),
                config.getInt("studymate.token-days", 7));
        EmailService email = new EmailService(json,
                config.get("studymate.emailjs.service-id"), config.get("studymate.emailjs.template-id"),
                config.get("studymate.emailjs.public-key"), config.get("studymate.emailjs.private-key"));
        OtpService otp = new OtpService(otps);
        Access access = new Access(classes);

        AuthController auth = new AuthController(users, otp, email, tokens, new PasswordHasher());
        MeController me = new MeController(users, userData);
        BootstrapController bootstrap = new BootstrapController(users, classes, submissions, quizzes, results, live, attendance, notifications, userData);
        ClassController classCtl = new ClassController(classes, access);
        WorkController work = new WorkController(classes, submissions, quizzes, results, access);
        LiveController liveCtl = new LiveController(live, attendance, access);
        NotificationController notify = new NotificationController(notifications, users, access);
        AdminController admin = new AdminController(users, access);
        HealthController health = new HealthController();

        // 4. URL -> controller method
        ApiServer api = new ApiServer(json, tokens, users, config.get("studymate.cors-origins", "http://localhost:5173"));

        api.open("GET", "/api/health", r -> health.health());
        api.open("POST", "/api/auth/otp", r -> auth.sendCode(r.body()));
        api.open("POST", "/api/auth/signup", r -> auth.signup(r.body()));
        api.open("POST", "/api/auth/login", r -> auth.login(r.body()));
        api.open("POST", "/api/auth/reset", r -> auth.reset(r.body()));

        api.secured("GET", "/api/bootstrap", r -> bootstrap.bootstrap(r.user()));
        api.secured("GET", "/api/me", r -> me.me(r.user()));
        api.secured("PATCH", "/api/me", r -> me.update(r.user(), r.body()));
        api.secured("PUT", "/api/me/data/{key}", r -> me.saveData(r.user(), r.param("key"), r.body()));

        api.secured("POST", "/api/classes", r -> classCtl.create(r.user(), r.body()));
        api.secured("POST", "/api/classes/join", r -> classCtl.join(r.user(), r.body()));
        api.secured("POST", "/api/classes/{classId}/posts", r -> classCtl.addPost(r.user(), r.param("classId"), r.body()));
        api.secured("POST", "/api/classes/{classId}/posts/{postId}/comments",
                r -> classCtl.addComment(r.user(), r.param("classId"), r.param("postId"), r.body()));
        api.secured("POST", "/api/classes/{classId}/notes", r -> classCtl.addNote(r.user(), r.param("classId"), r.body()));
        api.secured("DELETE", "/api/classes/{classId}/notes/{noteId}",
                r -> classCtl.deleteNote(r.user(), r.param("classId"), r.param("noteId")));

        api.secured("POST", "/api/submissions", r -> work.submit(r.user(), r.body()));
        api.secured("POST", "/api/submissions/{id}/grade", r -> work.grade(r.user(), r.param("id"), r.body()));
        api.secured("POST", "/api/quizzes", r -> work.createQuiz(r.user(), r.body()));
        api.secured("POST", "/api/quiz-results", r -> work.saveResult(r.user(), r.body()));

        api.secured("POST", "/api/live", r -> liveCtl.start(r.user(), r.body()));
        api.secured("POST", "/api/live/{id}/end", r -> liveCtl.end(r.user(), r.param("id")));
        api.secured("POST", "/api/attendance", r -> liveCtl.mark(r.user(), r.body()));

        api.secured("POST", "/api/notifications", r -> notify.send(r.user(), r.body()));

        api.secured("PATCH", "/api/admin/users/{id}", r -> admin.setStatus(r.user(), r.param("id"), r.body()));
        api.secured("DELETE", "/api/admin/users/{id}", r -> admin.remove(r.user(), r.param("id")));

        // 5. Go
        api.start(port);
        System.out.println("StudyMate server running on http://localhost:" + port + "  (check: /api/health)");
    }
}
