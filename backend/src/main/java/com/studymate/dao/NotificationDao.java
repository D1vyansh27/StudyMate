package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Bell notifications, sent to one person (to_user) or to everyone in a class (class_id). */
@Repository
public class NotificationDao extends BaseDao {

    public NotificationDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void insert(String id, String byUser, String toUser, String classId, Map<String, Object> data) throws SQLException {
        execute("INSERT INTO notifications (id, by_user, to_user, class_id, data) VALUES (?, ?, ?, ?, ?)",
                id, byUser, toUser, classId, json.write(data));
    }

    /** The newest 200 notifications for this person or their classes. */
    public List<Map<String, Object>> listFor(String userId, Collection<String> classIds) throws SQLException {
        List<String> params = new ArrayList<>();
        params.add(userId);
        String sql = "SELECT * FROM notifications WHERE to_user = ?";
        if (!isEmpty(classIds)) {
            sql += " OR class_id IN (" + placeholders(classIds.size()) + ")";
            params.addAll(classIds);
        }
        sql += " ORDER BY created_at DESC LIMIT 200";
        return query(sql, params, this::read);
    }

    private Map<String, Object> read(ResultSet rs) throws SQLException {
        Map<String, Object> n = json.readMap(rs.getString("data"));
        n.put("id", rs.getString("id"));
        n.put("by", rs.getString("by_user"));
        if (rs.getString("to_user") != null) n.put("toUserId", rs.getString("to_user"));
        if (rs.getString("class_id") != null) n.put("classId", rs.getString("class_id"));
        if (!n.containsKey("createdAt")) n.put("createdAt", iso(rs.getTimestamp("created_at")));
        return n;
    }
}
