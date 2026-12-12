package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Every quiz attempt with its score. */
@Repository
public class QuizResultDao extends BaseDao {

    /** Classmates and admins see the score, not the answers. */
    private static final Set<String> PUBLIC_FIELDS = Set.of(
        "id", "quizId", "studentId", "studentName", "quizTitle", "subjectName", "topicName",
        "percentage", "correctAnswers", "totalQuestions", "attemptedAt", "timeTakenSec", "tabWarnings");

    public QuizResultDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void insert(String id, String quizId, String studentId, int percentage, Map<String, Object> data) throws SQLException {
        execute("INSERT INTO quiz_results (id, quiz_id, student_id, percentage, data) VALUES (?, ?, ?, ?, ?)",
                id, quizId, studentId, percentage, json.write(data));
    }

    public List<Map<String, Object>> listForStudent(String studentId) throws SQLException {
        return query("SELECT * FROM quiz_results WHERE student_id = ? ORDER BY attempted_at", List.of(studentId), this::read);
    }

    /** Attempts at these quizzes by these students. "fullFor" keeps one person's answers; everyone else is trimmed. null = keep all. */
    public List<Map<String, Object>> listFor(Collection<String> quizIds, Collection<String> studentIds, String fullFor) throws SQLException {
        if (isEmpty(quizIds) || isEmpty(studentIds)) return none();
        List<String> params = new java.util.ArrayList<>(quizIds);
        params.addAll(studentIds);
        List<Map<String, Object>> rows = query(
            "SELECT * FROM quiz_results WHERE quiz_id IN (" + placeholders(quizIds.size()) + ") AND student_id IN ("
          + placeholders(studentIds.size()) + ") ORDER BY attempted_at", params, this::read);
        if (fullFor != null) rows.replaceAll(r -> fullFor.equals(r.get("studentId")) ? r : trim(r));
        return rows;
    }

    public List<Map<String, Object>> listForStudents(Collection<String> studentIds) throws SQLException {
        if (isEmpty(studentIds)) return none();
        List<Map<String, Object>> rows = query(
            "SELECT * FROM quiz_results WHERE student_id IN (" + placeholders(studentIds.size()) + ") ORDER BY attempted_at", studentIds, this::read);
        rows.replaceAll(QuizResultDao::trim);
        return rows;
    }

    private Map<String, Object> read(ResultSet rs) throws SQLException {
        Map<String, Object> r = json.readMap(rs.getString("data"));
        r.put("id", rs.getString("id"));
        r.put("quizId", rs.getString("quiz_id"));
        r.put("studentId", rs.getString("student_id"));
        r.put("percentage", rs.getInt("percentage"));
        if (!r.containsKey("attemptedAt")) r.put("attemptedAt", iso(rs.getTimestamp("attempted_at")));
        return r;
    }

    private static Map<String, Object> trim(Map<String, Object> full) {
        Map<String, Object> out = new LinkedHashMap<>();
        full.forEach((k, v) -> { if (PUBLIC_FIELDS.contains(k)) out.put(k, v); });
        return out;
    }
}
