package com.studymate.web;

import com.studymate.config.Ids;
import com.studymate.dao.ClassDao;
import com.studymate.dao.QuizDao;
import com.studymate.dao.QuizResultDao;
import com.studymate.dao.SubmissionDao;
import com.studymate.security.AuthInterceptor;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Assignments turned in, grading, quizzes and quiz attempts. */
@RestController
public class WorkController {
    private final ClassDao classes;
    private final SubmissionDao submissions;
    private final QuizDao quizzes;
    private final QuizResultDao results;
    private final Access access;

    public WorkController(ClassDao classes, SubmissionDao submissions, QuizDao quizzes, QuizResultDao results, Access access) {
        this.classes = classes;
        this.submissions = submissions;
        this.quizzes = quizzes;
        this.results = results;
        this.access = access;
    }

    /** A student turns in work for an assignment post. */
    @PostMapping("/api/submissions")
    public Map<String, Object> submit(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @RequestBody Map<String, Object> body) throws SQLException {
        access.requireRole(me, "student");
        String classId = Body.text(Body.required(body), "classId");
        String postId = Body.text(body, "postId");
        access.requireInClass(me, classId);
        if (!classId.equals(classes.classIdOfPost(postId))) throw ApiException.notFound("That assignment no longer exists.");

        String id = Ids.accept(body.get("id"));
        Map<String, Object> data = Body.without(body, "id", "classId", "postId", "studentId", "score");
        data.put("studentName", me.name());
        data.putIfAbsent("feedback", "");
        data.putIfAbsent("submittedAt", Instant.now().toString());
        submissions.insert(id, classId, postId, me.id(), data);
        return Map.of("ok", true, "id", id);
    }

    /** The class teacher grades a submission. Extra fields (rubric scores, late penalty...) are kept with it. */
    @PostMapping("/api/submissions/{id}/grade")
    @SuppressWarnings("unchecked")
    public Map<String, Object> grade(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String id,
                                     @RequestBody Map<String, Object> body) throws SQLException {
        SubmissionDao.SubmissionRef sub = submissions.find(id);
        if (sub == null) throw ApiException.notFound("That submission no longer exists.");
        access.requireTeacherOf(me, sub.classId());

        Double score;
        try {
            score = Double.valueOf(Body.text(Body.required(body), "score"));
        } catch (NumberFormatException e) {
            throw ApiException.badRequest("Please enter a number for the score.");
        }
        Map<String, Object> data = submissions.loadData(id);
        if (body.get("extra") instanceof Map<?, ?> extra) {
            ((Map<String, Object>) extra).forEach(data::put);
        }
        data.put("feedback", Body.text(body, "feedback"));
        data.put("gradedAt", Instant.now().toString());
        submissions.grade(id, score, data);
        return Map.of("ok", true);
    }

    /** A teacher saves a new quiz. */
    @PostMapping("/api/quizzes")
    public Map<String, Object> createQuiz(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @RequestBody Map<String, Object> body) throws SQLException {
        access.requireRole(me, "teacher");
        if (!(Body.required(body).get("questions") instanceof java.util.List<?> qs) || qs.isEmpty()) {
            throw ApiException.badRequest("A quiz needs at least one question.");
        }
        String id = Ids.accept(body.get("id"));
        if (quizzes.exists(id)) id = Ids.newId();
        Map<String, Object> data = Body.without(body, "id", "teacherId");
        data.putIfAbsent("createdAt", Instant.now().toString());
        quizzes.insert(id, me.id(), data);
        return Map.of("ok", true, "id", id);
    }

    /** A student's finished quiz attempt. */
    @PostMapping("/api/quiz-results")
    public Map<String, Object> saveResult(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @RequestBody Map<String, Object> body) throws SQLException {
        access.requireRole(me, "student");
        String quizId = Body.text(Body.required(body), "quizId");
        if (quizId.isEmpty()) throw ApiException.badRequest("Missing quiz.");
        int percentage;
        try {
            percentage = (int) Math.round(Double.parseDouble(Body.text(body, "percentage")));
        } catch (NumberFormatException e) {
            throw ApiException.badRequest("Missing score.");
        }
        String id = Ids.accept(body.get("id"));
        Map<String, Object> data = Body.without(body, "id", "quizId", "studentId", "percentage");
        data.put("studentName", me.name());
        data.putIfAbsent("attemptedAt", Instant.now().toString());
        results.insert(id, quizId, me.id(), Math.max(0, Math.min(100, percentage)), data);
        return Map.of("ok", true, "id", id);
    }
}
