package com.studymate.dao;

import com.studymate.config.Json;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Work students turn in for assignments, and the teacher's grade. */
@Repository
public class SubmissionDao extends BaseDao {

    public record SubmissionRef(String id, String classId, String postId, String studentId) {}

    /** What classmates may see of each other's work (enough for the leaderboard, not the answers). */
    private static final Set<String> PUBLIC_FIELDS = Set.of("id", "classId", "postId", "studentId", "studentName", "score", "submittedAt", "late", "lateDays");

    public SubmissionDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void insert(String id, String classId, String postId, String studentId, Map<String, Object> data) throws SQLException {
        execute("INSERT INTO submissions (id, class_id, post_id, student_id, score, data) VALUES (?, ?, ?, ?, NULL, ?)",
                id, classId, postId, studentId, json.write(data));
    }

    public SubmissionRef find(String id) throws SQLException {
        List<Map<String, Object>> rows = query("SELECT id, class_id, post_id, student_id FROM submissions WHERE id = ?", List.of(id), rs -> Map.of(
            "id", rs.getString("id"), "classId", rs.getString("class_id"),
            "postId", rs.getString("post_id"), "studentId", rs.getString("student_id")));
        if (rows.isEmpty()) return null;
        Map<String, Object> r = rows.get(0);
        return new SubmissionRef((String) r.get("id"), (String) r.get("classId"), (String) r.get("postId"), (String) r.get("studentId"));
    }

    public Map<String, Object> loadData(String id) throws SQLException {
        List<Map<String, Object>> rows = query("SELECT data FROM submissions WHERE id = ?", List.of(id), rs -> json.readMap(rs.getString("data")));
        return rows.isEmpty() ? null : rows.get(0);
    }

    public void grade(String id, Double score, Map<String, Object> data) throws SQLException {
        execute("UPDATE submissions SET score = ?, data = ? WHERE id = ?", score, json.write(data), id);
    }

    /** All submissions in these classes. Other students' work is cut down to public fields unless "fullFor" is null (teacher view). */
    public List<Map<String, Object>> listForClasses(Collection<String> classIds, String fullFor) throws SQLException {
        if (isEmpty(classIds)) return none();
        List<Map<String, Object>> rows = query(
            "SELECT * FROM submissions WHERE class_id IN (" + placeholders(classIds.size()) + ") ORDER BY submitted_at", classIds, this::read);
        if (fullFor != null) {
            rows.replaceAll(r -> fullFor.equals(r.get("studentId")) ? r : trim(r));
        }
        return rows;
    }

    private Map<String, Object> read(ResultSet rs) throws SQLException {
        Map<String, Object> s = json.readMap(rs.getString("data"));
        s.put("id", rs.getString("id"));
        s.put("classId", rs.getString("class_id"));
        s.put("postId", rs.getString("post_id"));
        s.put("studentId", rs.getString("student_id"));
        BigDecimal score = rs.getBigDecimal("score");
        s.put("score", score == null ? null : score.doubleValue());
        if (!s.containsKey("submittedAt")) s.put("submittedAt", iso(rs.getTimestamp("submitted_at")));
        return s;
    }

    private static Map<String, Object> trim(Map<String, Object> full) {
        Map<String, Object> out = new java.util.LinkedHashMap<>();
        full.forEach((k, v) -> { if (PUBLIC_FIELDS.contains(k)) out.put(k, v); });
        return out;
    }
}
