package com.studymate.config;

import java.io.IOException;
import java.io.InputStream;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reads settings with plain java.util.Properties.
 * 1. src/main/resources/application.properties (defaults, committed to Git)
 * 2. config/application.properties next to the project (your password, kept off Git)
 * A value like ${DB_PASSWORD:} means: use the environment variable DB_PASSWORD, or the text after ":" if it is not set.
 */
public final class Config {
    private static final Pattern PLACEHOLDER = Pattern.compile("\\$\\{([A-Za-z0-9_]+)(?::([^}]*))?}");
    private final Properties props = new Properties();

    public Config() {
        try (InputStream in = Config.class.getResourceAsStream("/application.properties")) {
            if (in != null) props.load(new java.io.InputStreamReader(in, StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new IllegalStateException("Could not read application.properties", e);
        }
        for (Path local : new Path[] {Path.of("config", "application.properties"), Path.of("backend", "config", "application.properties")}) {
            if (Files.isRegularFile(local)) {
                try (Reader r = Files.newBufferedReader(local, StandardCharsets.UTF_8)) {
                    props.load(r);
                } catch (IOException e) {
                    throw new IllegalStateException("Could not read " + local, e);
                }
                break;
            }
        }
    }

    public String get(String key, String fallback) {
        String raw = props.getProperty(key);
        if (raw == null) return fallback;
        Matcher m = PLACEHOLDER.matcher(raw.trim());
        StringBuilder out = new StringBuilder();
        while (m.find()) {
            String env = System.getenv(m.group(1));
            String value = env != null ? env : (m.group(2) == null ? "" : m.group(2));
            m.appendReplacement(out, Matcher.quoteReplacement(value));
        }
        m.appendTail(out);
        return out.toString();
    }

    public String get(String key) {
        return get(key, "");
    }

    public int getInt(String key, int fallback) {
        String v = get(key, "");
        try {
            return v.isBlank() ? fallback : Integer.parseInt(v.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
