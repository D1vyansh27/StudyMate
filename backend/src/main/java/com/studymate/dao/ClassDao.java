package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** Classes, their members, posts, comments and class notes. */
@Repository
public class ClassDao extends BaseDao {

    public record ClassRef(String id, String teacherId, String subjectId, String code, String college) {}
    public record NoteRef(String id, String classId, String authorId) {}

    public ClassDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    // ---------- single class lookups ----------

    public ClassRef find(String id) throws SQLException {
        return findRef("SELECT id, teacher_id, subject_id, code, college FROM classes WHERE id = ?", id);
    }

    public ClassRef findByCode(String code) throws SQLException {
        return findRef("SELECT id, teacher_id, subject_id, code, college FROM classes WHERE code = ?", code);
    }

    public ClassRef findByTeacherAndSubject(String teacherId, String subjectId) throws SQLException {
        String sql = "SELECT id, teacher_id, subject_id, code, college FROM classes WHERE teacher_id = ? AND subject_id = ? LIMIT 1";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, teacherId);
            ps.setString(2, subjectId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? readRef(rs) : null;
            }
        }
    }

    public boolean idExists(String id) throws SQLException {
        return find(id) != null;
    }

    public boolean codeExists(String code) throws SQLException {
        return findByCode(code) != null;
    }

    public void insert(String id, String teacherId, String subjectId, String code, String college, Map<String, Object> data) throws SQLException {
        String sql = "INSERT INTO classes (id, teacher_id, subject_id, code, college, data) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, teacherId);
            ps.setString(3, subjectId);
            ps.setString(4, code);
            ps.setString(5, college);
            ps.setString(6, json.write(data));
            ps.executeUpdate();
        }
    }

    // ---------- which classes can someone see ----------

    public List<String> idsForTeacher(String teacherId) throws SQLException {
        return strings("SELECT id FROM classes WHERE teacher_id = ? ORDER BY created_at", List.of(teacherId));
    }

    public List<String> idsForMember(String userId) throws SQLException {
        return strings("SELECT class_id FROM class_members WHERE user_id = ? ORDER BY joined_at", List.of(userId));
    }

    public List<String> idsForCollege(String college) throws SQLException {
        return strings("SELECT c.id FROM classes c JOIN users u ON u.id = c.teacher_id WHERE u.college = ?", List.of(college));
    }

    public boolean isMember(String classId, String userId) throws SQLException {
        String sql = "SELECT 1 FROM class_members WHERE class_id = ? AND user_id = ?";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, classId);
            ps.setString(2, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public void addMember(String classId, String userId) throws SQLException {
        String sql = "INSERT INTO class_members (class_id, user_id) VALUES (?, ?)";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, classId);
            ps.setString(2, userId);
            ps.executeUpdate();
        }
    }

    /** Everyone who studies in any of these classes. */
    public List<String> memberIds(Collection<String> classIds) throws SQLException {
        if (isEmpty(classIds)) return none();
        return strings("SELECT DISTINCT user_id FROM class_members WHERE class_id IN (" + placeholders(classIds.size()) + ")", classIds);
    }

    /** The teachers of these classes. */
    public List<String> teacherIds(Collection<String> classIds) throws SQLException {
        if (isEmpty(classIds)) return none();
        return strings("SELECT DISTINCT teacher_id FROM classes WHERE id IN (" + placeholders(classIds.size()) + ")", classIds);
    }

    // ---------- posts, comments, notes ----------

    public String classIdOfPost(String postId) throws SQLException {
        List<String> found = strings("SELECT class_id FROM posts WHERE id = ?", List.of(postId));
        return found.isEmpty() ? null : found.get(0);
    }

    public void insertPost(String id, String classId, String authorId, String type, Map<String, Object> data) throws SQLException {
        String sql = "INSERT INTO posts (id, class_id, author_id, type, data) VALUES (?, ?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, classId);
            ps.setString(3, authorId);
            ps.setString(4, type);
            ps.setString(5, json.write(data));
            ps.executeUpdate();
        }
    }

    public void insertComment(String id, String postId, String authorId, Map<String, Object> data) throws SQLException {
        String sql = "INSERT INTO post_comments (id, post_id, author_id, data) VALUES (?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, postId);
            ps.setString(3, authorId);
            ps.setString(4, json.write(data));
            ps.executeUpdate();
        }
    }

    public void insertNote(String id, String classId, String authorId, Map<String, Object> data) throws SQLException {
        String sql = "INSERT INTO class_notes (id, class_id, author_id, data) VALUES (?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, classId);
            ps.setString(3, authorId);
            ps.setString(4, json.write(data));
            ps.executeUpdate();
        }
    }

    public NoteRef findNote(String id) throws SQLException {
        String sql = "SELECT id, class_id, author_id FROM class_notes WHERE id = ?";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? new NoteRef(rs.getString("id"), rs.getString("class_id"), rs.getString("author_id")) : null;
            }
        }
    }

    public void deleteNote(String id) throws SQLException {
        String sql = "DELETE FROM class_notes WHERE id = ?";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.executeUpdate();
        }
    }

    // ---------- build the nested class objects the React app expects ----------

    public Map<String, Object> loadOne(String id) throws SQLException {
        List<Map<String, Object>> list = loadFull(List.of(id));
        return list.isEmpty() ? null : list.get(0);
    }

    /**
     * Returns classes shaped exactly like the app's "classes" list:
     * { id, name, code, teacherId, ..., members: [...], posts: [{..., comments: [...]}], notes: [...] }
     * Five queries in total, whatever the number of classes.
     */
    public List<Map<String, Object>> loadFull(Collection<String> classIds) throws SQLException {
        List<Map<String, Object>> result = new ArrayList<>();
        if (isEmpty(classIds)) return result;
        String in = placeholders(classIds.size());
        Map<String, Map<String, Object>> byId = new LinkedHashMap<>();
        Map<String, Map<String, Object>> postsById = new LinkedHashMap<>();

        try (Connection con = dataSource.getConnection()) {
            // 1. the classes
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT id, teacher_id, subject_id, code, college, data FROM classes WHERE id IN (" + in + ") ORDER BY created_at")) {
                bindAll(ps, 1, classIds);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> c = json.readMap(rs.getString("data"));
                        c.put("id", rs.getString("id"));
                        c.put("teacherId", rs.getString("teacher_id"));
                        c.put("subjectId", rs.getString("subject_id"));
                        c.put("code", rs.getString("code"));
                        c.put("college", rs.getString("college"));
                        c.put("members", new ArrayList<Map<String, Object>>());
                        c.put("posts", new ArrayList<Map<String, Object>>());
                        c.put("notes", new ArrayList<Map<String, Object>>());
                        byId.put(rs.getString("id"), c);
                    }
                }
            }

            // 2. members, with their current name and email from the users table
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT m.class_id, u.id, u.name, u.email FROM class_members m JOIN users u ON u.id = m.user_id "
                  + "WHERE m.class_id IN (" + in + ") ORDER BY m.joined_at")) {
                bindAll(ps, 1, classIds);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> member = new LinkedHashMap<>();
                        member.put("id", rs.getString("id"));
                        member.put("name", rs.getString("name"));
                        member.put("email", rs.getString("email"));
                        list(byId.get(rs.getString("class_id")), "members").add(member);
                    }
                }
            }

            // 3. posts, newest first
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT id, class_id, data FROM posts WHERE class_id IN (" + in + ") ORDER BY created_at DESC")) {
                bindAll(ps, 1, classIds);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> post = json.readMap(rs.getString("data"));
                        post.put("id", rs.getString("id"));
                        post.put("comments", new ArrayList<Map<String, Object>>());
                        postsById.put(rs.getString("id"), post);
                        list(byId.get(rs.getString("class_id")), "posts").add(post);
                    }
                }
            }

            // 4. comments, oldest first
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT pc.id, pc.post_id, pc.data FROM post_comments pc JOIN posts p ON p.id = pc.post_id "
                  + "WHERE p.class_id IN (" + in + ") ORDER BY pc.created_at")) {
                bindAll(ps, 1, classIds);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> comment = json.readMap(rs.getString("data"));
                        comment.put("id", rs.getString("id"));
                        list(postsById.get(rs.getString("post_id")), "comments").add(comment);
                    }
                }
            }

            // 5. class notes, newest first
            try (PreparedStatement ps = con.prepareStatement(
                    "SELECT id, class_id, data FROM class_notes WHERE class_id IN (" + in + ") ORDER BY created_at DESC")) {
                bindAll(ps, 1, classIds);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> note = json.readMap(rs.getString("data"));
                        note.put("id", rs.getString("id"));
                        list(byId.get(rs.getString("class_id")), "notes").add(note);
                    }
                }
            }
        }
        result.addAll(byId.values());
        return result;
    }

    // ---------- helpers ----------

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> list(Map<String, Object> owner, String key) {
        if (owner == null) return new ArrayList<>(); // row whose parent was not loaded; ignore it
        return (List<Map<String, Object>>) owner.get(key);
    }

    private List<String> strings(String sql, Collection<String> params) throws SQLException {
        List<String> out = new ArrayList<>();
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            bindAll(ps, 1, params);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) out.add(rs.getString(1));
            }
        }
        return out;
    }

    private ClassRef findRef(String sql, String value) throws SQLException {
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, value);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? readRef(rs) : null;
            }
        }
    }

    private static ClassRef readRef(ResultSet rs) throws SQLException {
        return new ClassRef(rs.getString("id"), rs.getString("teacher_id"), rs.getString("subject_id"),
                            rs.getString("code"), rs.getString("college"));
    }
}
