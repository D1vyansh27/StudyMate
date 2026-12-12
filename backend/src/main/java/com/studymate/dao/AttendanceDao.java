package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** A row is added when a student clicks "Join live class". One row per student per live session. */
@Repository
public class AttendanceDao extends BaseDao {

    public AttendanceDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    /** INSERT IGNORE: joining twice does not create a second row (unique key on live_id + student_id). */
    public void mark(String id, String liveId, String classId, String studentId, Map<String, Object> data) throws SQLException {
        execute("INSERT IGNORE INTO attendance (id, live_id, class_id, student_id, data) VALUES (?, ?, ?, ?, ?)",
                id, liveId, classId, studentId, json.write(data));
    }

    public List<Map<String, Object>> listForStudent(String studentId) throws SQLException {
        return query("SELECT * FROM attendance WHERE student_id = ? ORDER BY joined_at", List.of(studentId), this::read);
    }

    public List<Map<String, Object>> listForClasses(Collection<String> classIds) throws SQLException {
        if (isEmpty(classIds)) return none();
        return query("SELECT * FROM attendance WHERE class_id IN (" + placeholders(classIds.size()) + ") ORDER BY joined_at",
                     classIds, this::read);
    }

    private Map<String, Object> read(ResultSet rs) throws SQLException {
        Map<String, Object> a = json.readMap(rs.getString("data"));
        a.put("id", rs.getString("id"));
        a.put("liveId", rs.getString("live_id"));
        a.put("classId", rs.getString("class_id"));
        a.put("studentId", rs.getString("student_id"));
        if (!a.containsKey("joinedAt")) a.put("joinedAt", iso(rs.getTimestamp("joined_at")));
        return a;
    }
}
