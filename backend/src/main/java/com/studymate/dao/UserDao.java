package com.studymate.dao;

import com.studymate.config.Json;
import com.studymate.security.AuthUser;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** All SQL for the users table. */
@Repository
public class UserDao extends BaseDao {

    /** A full row, including the password hash. Never sent to the browser. */
    public record UserRow(String id, String name, String email, String passwordHash, String role,
                          String status, String college, String avatar, String createdAt) {}

    public UserDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    public void insert(String id, String name, String email, String passwordHash, String role, String status, String college) throws SQLException {
        String sql = "INSERT INTO users (id, name, email, password_hash, role, status, college) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, name);
            ps.setString(3, email);
            ps.setString(4, passwordHash);
            ps.setString(5, role);
            ps.setString(6, status);
            ps.setString(7, college);
            ps.executeUpdate();
        }
    }

    public UserRow findByEmail(String email) throws SQLException {
        return findOne("SELECT * FROM users WHERE email = ?", email);
    }

    public UserRow findById(String id) throws SQLException {
        return findOne("SELECT * FROM users WHERE id = ?", id);
    }

    /** Used on every request by the login check. Returns null for unknown ids or database problems. */
    public AuthUser findAuthUser(String id) {
        try {
            UserRow u = findById(id);
            return u == null ? null : new AuthUser(u.id(), u.name(), u.email(), u.role(), u.status(), u.college());
        } catch (SQLException e) {
            return null;
        }
    }

    public boolean emailExists(String email) throws SQLException {
        return findByEmail(email) != null;
    }

    public boolean collegeHasAdmin(String college) throws SQLException {
        String sql = "SELECT 1 FROM users WHERE college = ? AND role = 'admin' LIMIT 1";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, college);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public List<Map<String, Object>> listByCollege(String college) throws SQLException {
        String sql = "SELECT * FROM users WHERE college = ? ORDER BY created_at";
        List<Map<String, Object>> out = new ArrayList<>();
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, college);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) out.add(toPublic(read(rs)));
            }
        }
        return out;
    }

    public void updatePassword(String id, String passwordHash) throws SQLException {
        update("UPDATE users SET password_hash = ? WHERE id = ?", passwordHash, id);
    }

    public void updateProfile(String id, String name, String avatar) throws SQLException {
        update("UPDATE users SET name = ?, avatar = ? WHERE id = ?", name, avatar, id);
    }

    public void updateStatus(String id, String status) throws SQLException {
        update("UPDATE users SET status = ? WHERE id = ?", status, id);
    }

    public void delete(String id) throws SQLException {
        update("DELETE FROM users WHERE id = ?", id);
    }

    /** The safe version of a user that the React app stores as "currentUser". */
    public static Map<String, Object> toPublic(UserRow u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.id());
        m.put("name", u.name());
        m.put("email", u.email());
        m.put("role", u.role());
        m.put("status", u.status());
        m.put("college", u.college());
        m.put("avatar", u.avatar() == null ? "" : u.avatar());
        m.put("emailVerified", true);
        m.put("createdAt", u.createdAt());
        return m;
    }

    private UserRow findOne(String sql, String value) throws SQLException {
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, value);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? read(rs) : null;
            }
        }
    }

    private void update(String sql, String... values) throws SQLException {
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) ps.setString(i + 1, values[i]);
            ps.executeUpdate();
        }
    }

    private static UserRow read(ResultSet rs) throws SQLException {
        return new UserRow(
            rs.getString("id"), rs.getString("name"), rs.getString("email"), rs.getString("password_hash"),
            rs.getString("role"), rs.getString("status"), rs.getString("college"), rs.getString("avatar"),
            iso(rs.getTimestamp("created_at")));
    }
}
