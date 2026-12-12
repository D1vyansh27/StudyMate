package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Quizzes made by teachers. The questions list is kept inside the JSON data column. */
@Repository
public class QuizDao extends BaseDao {

    public QuizDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void insert(String id, String teacherId, Map<String, Object> data) throws SQLException {
        execute("INSERT INTO quizzes (id, teacher_id, data) VALUES (?, ?, ?)", id, teacherId, json.write(data));
    }

    public boolean exists(String id) throws SQLException {
        return !query("SELECT id FROM quizzes WHERE id = ?", List.of(id), rs -> Map.of("id", rs.getString("id"))).isEmpty();
    }

    public List<Map<String, Object>> listByTeachers(Collection<String> teacherIds) throws SQLException {
        if (isEmpty(teacherIds)) return none();
        return query("SELECT * FROM quizzes WHERE teacher_id IN (" + placeholders(teacherIds.size()) + ") ORDER BY created_at",
                     teacherIds, this::read);
    }

    public List<String> idsByTeacher(String teacherId) throws SQLException {
        return query("SELECT id FROM quizzes WHERE teacher_id = ?", List.of(teacherId), rs -> Map.of("id", rs.getString("id")))
            .stream().map(m -> (String) m.get("id")).toList();
    }

    private Map<String, Object> read(ResultSet rs) throws SQLException {
        Map<String, Object> q = json.readMap(rs.getString("data"));
        q.put("id", rs.getString("id"));
        q.put("teacherId", rs.getString("teacher_id"));
        return q;
    }
}
