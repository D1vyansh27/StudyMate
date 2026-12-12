package com.studymate.web;

import java.util.LinkedHashMap;
import java.util.Map;

/** Small helpers for reading values out of a JSON request body. */
final class Body {
    private Body() {}

    static String text(Map<String, Object> body, String key) {
        Object v = body == null ? null : body.get(key);
        return v == null ? "" : String.valueOf(v).trim();
    }

    static String textOrNull(Map<String, Object> body, String key) {
        String v = text(body, key);
        return v.isEmpty() ? null : v;
    }

    static String email(Map<String, Object> body) {
        String email = text(body, "email").toLowerCase();
        if (!email.contains("@") || email.length() > 190) throw ApiException.badRequest("Please enter a valid email address.");
        return email;
    }

    /** A copy of the body without the given keys (for storing in a JSON column). */
    static Map<String, Object> without(Map<String, Object> body, String... keys) {
        Map<String, Object> copy = new LinkedHashMap<>(body == null ? Map.of() : body);
        for (String k : keys) copy.remove(k);
        return copy;
    }

    static Map<String, Object> required(Map<String, Object> body) {
        if (body == null) throw ApiException.badRequest("Request body is missing.");
        return body;
    }
}
