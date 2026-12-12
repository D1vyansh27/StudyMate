package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Live classes on Google Meet. Only one active live per class. */
@Repository
public class LiveDao extends BaseDao {

    public record LiveRef(String id, String teacherId, String classId) {}

    public LiveDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void start(String id, String teacherId, String classId, String subjectId, Map<String, Object> data) throws SQLException {
        // A class can only have one live session at a time: end the old one first
        if (classId != null) {
            execute("UPDATE live_classes SET active = FALSE WHERE teacher_id = ? AND class_id = ? AND active = TRUE", teacherId, classId);
        } else if (subjectId != null) {
            execute("UPDATE live_classes SET active = FALSE WHERE teacher_id = ? AND subject_id = ? AND active = TRUE", teacherId, subjectId);
        }
        execute("INSERT INTO live_classes (id, teacher_id, class_id, subject_id, active, data) VALUES (?, ?, ?, ?, TRUE, ?)",
                id, teacherId, classId, subjectId, json.write(data));
    }

    public LiveRef find(String id) throws SQLException {
        List<Map<String, Object>> rows = query("SELECT id, teacher_id, class_id FROM live_classes WHERE id = ?", List.of(id), rs -> {
            Map<String, Object> m = new java.util.HashMap<>();
            m.put("id", rs.getString("id"));
            m.put("teacherId", rs.getString("teacher_id"));
            m.put("classId", rs.getString("class_id"));
            return m;
        });
        if (rows.isEmpty()) return null;
        Map<String, Object> r = rows.get(0);
        return new LiveRef((String) r.get("id"), (String) r.get("teacherId"), (String) r.get("classId"));
    }

    public void end(String id) throws SQLException {
        execute("UPDATE live_classes SET active = FALSE WHERE id = ?", id);
    }

    public List<Map<String, Object>> listForTeacher(String teacherId) throws SQLException {
        return query("SELECT * FROM live_classes WHERE teacher_id = ? ORDER BY started_at", List.of(teacherId), this::read);
    }

    public List<Map<String, Object>> listForClasses(Collection<String> classIds) throws SQLException {
        if (isEmpty(classIds)) return none();
        return query("SELECT * FROM live_classes WHERE class_id IN (" + placeholders(classIds.size()) + ") ORDER BY started_at",
                     classIds, this::read);
    }

    private Map<String, Object> read(ResultSet rs) throws SQLException {
        Map<String, Object> l = json.readMap(rs.getString("data"));
        l.put("id", rs.getString("id"));
        l.put("teacherId", rs.getString("teacher_id"));
        l.put("classId", rs.getString("class_id"));
        l.put("subjectId", rs.getString("subject_id"));
        l.put("active", rs.getBoolean("active"));
        if (!l.containsKey("startedAt")) l.put("startedAt", iso(rs.getTimestamp("started_at")));
        return l;
    }
}
