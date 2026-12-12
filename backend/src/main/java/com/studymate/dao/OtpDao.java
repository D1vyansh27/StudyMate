package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import javax.sql.DataSource;
import org.springframework.stereotype.Repository;

/** One-time email codes. Only a SHA-256 hash of the code is stored, never the code itself. */
@Repository
public class OtpDao extends BaseDao {

    public record OtpRow(String email, String purpose, String codeHash, long expiresAt, int attempts) {}

    public OtpDao(DataSource dataSource, Json json) {
        super(dataSource, json);
    }

    /** Insert, or replace the previous code for the same email and purpose. */
    public void save(String email, String purpose, String codeHash, long expiresAt) throws SQLException {
        String sql = "INSERT INTO otp_codes (email, purpose, code_hash, expires_at, attempts) VALUES (?, ?, ?, ?, 0) "
                   + "ON DUPLICATE KEY UPDATE code_hash = VALUES(code_hash), expires_at = VALUES(expires_at), attempts = 0";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, purpose);
            ps.setString(3, codeHash);
            ps.setLong(4, expiresAt);
            ps.executeUpdate();
        }
    }

    public OtpRow find(String email, String purpose) throws SQLException {
        String sql = "SELECT * FROM otp_codes WHERE email = ? AND purpose = ?";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, purpose);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                return new OtpRow(rs.getString("email"), rs.getString("purpose"), rs.getString("code_hash"),
                                  rs.getLong("expires_at"), rs.getInt("attempts"));
            }
        }
    }

    public void addAttempt(String email, String purpose) throws SQLException {
        String sql = "UPDATE otp_codes SET attempts = attempts + 1 WHERE email = ? AND purpose = ?";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, purpose);
            ps.executeUpdate();
        }
    }

    public void delete(String email, String purpose) throws SQLException {
        String sql = "DELETE FROM otp_codes WHERE email = ? AND purpose = ?";
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, purpose);
            ps.executeUpdate();
        }
    }
}
