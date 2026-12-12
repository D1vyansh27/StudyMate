package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Personal lists only their owner uses (subjects, notes, flashcard material, timer sessions, gems ...), one JSON value per key. */
@Repository
public class UserDataDao extends BaseDao {

    public UserDataDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void put(String userId, String key, Object value) throws SQLException {
        execute("INSERT INTO user_data (user_id, data_key, data_value) VALUES (?, ?, ?) "
              + "ON DUPLICATE KEY UPDATE data_value = VALUES(data_value)", userId, key, json.write(value));
    }

    public Map<String, Object> getAll(String userId) throws SQLException {
        Map<String, Object> out = new LinkedHashMap<>();
        List<Map<String, Object>> rows = query("SELECT data_key, data_value FROM user_data WHERE user_id = ?", List.of(userId), rs -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("key", rs.getString("data_key"));
            m.put("value", json.readAny(rs.getString("data_value")));
            return m;
        });
        for (Map<String, Object> r : rows) out.put((String) r.get("key"), r.get("value"));
        return out;
    }
}
