package com.studymate.config;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Opens JDBC connections to MySQL with DriverManager, the standard JDBC way.
 * Every DAO asks for a connection, runs its PreparedStatement and closes it with try-with-resources.
 */
public final class Database {
    private final String url;
    private final String user;
    private final String password;

    public Database(String url, String user, String password) {
        this.url = url;
        this.user = user;
        this.password = password;
        try {
            Class.forName("com.mysql.cj.jdbc.Driver"); // load the MySQL JDBC driver
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("MySQL JDBC driver (mysql-connector-j) is missing. Reload the Maven project.", e);
        }
    }

    public Connection getConnection() throws SQLException {
        return DriverManager.getConnection(url, user, password);
    }

    /** Runs schema.sql once at start-up. Every CREATE TABLE uses IF NOT EXISTS, so running it again is safe. */
    public void runSchema() throws SQLException {
        String sql;
        try (InputStream in = Database.class.getResourceAsStream("/schema.sql")) {
            if (in == null) return;
            sql = new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("Could not read schema.sql", e);
        }
        StringBuilder clean = new StringBuilder();
        for (String line : sql.split("\n")) {
            if (!line.trim().startsWith("--")) clean.append(line).append('\n');
        }
        try (Connection con = getConnection(); Statement st = con.createStatement()) {
            for (String part : clean.toString().split(";")) {
                if (!part.isBlank()) st.execute(part);
            }
        }
    }
}
