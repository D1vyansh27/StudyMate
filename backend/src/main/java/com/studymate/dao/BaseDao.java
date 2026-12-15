package com.studymate.dao;

import com.studymate.config.Json;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.sql.Timestamp;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import com.studymate.config.Database;

/**
 * Shared helpers for every DAO. Each DAO opens a JDBC Connection (DriverManager), runs one PreparedStatement and
 * closes everything with try-with-resources. "?" placeholders are always used, so input can never change the SQL.
 */
abstract class BaseDao {
    protected final Database dataSource;
    protected final Json json;

    protected BaseDao(Database dataSource, Json json) {
        this.dataSource = dataSource;
        this.json = json;
    }

    /** "?, ?, ?" for an IN (...) list of the given size. */
    protected static String placeholders(int count) {
        return String.join(", ", Collections.nCopies(count, "?"));
    }

    /** Binds each value of the list starting at parameter position "start". Returns the next free position. */
    protected static int bindAll(PreparedStatement ps, int start, Collection<String> values) throws SQLException {
        int i = start;
        for (String v : values) ps.setString(i++, v);
        return i;
    }

    protected static String iso(Timestamp ts) {
        return ts == null ? null : ts.toInstant().toString();
    }

    protected static boolean isEmpty(Collection<?> values) {
        return values == null || values.isEmpty();
    }

    protected static <T> List<T> none() {
        return new java.util.ArrayList<>();
    }

    /** Turns one result row into a map. */
    @FunctionalInterface
    protected interface RowMapper {
        Map<String, Object> map(ResultSet rs) throws SQLException;
    }

    /** Runs a SELECT whose parameters are all text and maps every row. */
    protected List<Map<String, Object>> query(String sql, Collection<String> params, RowMapper mapper) throws SQLException {
        List<Map<String, Object>> out = new java.util.ArrayList<>();
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            bindAll(ps, 1, params);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) out.add(mapper.map(rs));
            }
        }
        return out;
    }

    /** Runs an INSERT, UPDATE or DELETE. Values are bound in order; Java types decide the JDBC setter. */
    protected int execute(String sql, Object... values) throws SQLException {
        try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) {
                Object v = values[i];
                int pos = i + 1;
                if (v == null) ps.setNull(pos, Types.VARCHAR);
                else if (v instanceof String s) ps.setString(pos, s);
                else if (v instanceof Integer n) ps.setInt(pos, n);
                else if (v instanceof Long n) ps.setLong(pos, n);
                else if (v instanceof Double n) ps.setDouble(pos, n);
                else if (v instanceof Boolean b) ps.setBoolean(pos, b);
                else ps.setString(pos, String.valueOf(v));
            }
            return ps.executeUpdate();
        }
    }
}
