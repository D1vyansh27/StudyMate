package com.studymate.config;

import java.security.SecureRandom;
import java.util.UUID;
import java.util.regex.Pattern;

/** Id helpers. The React app creates ids itself (so it can show new items instantly); we accept them if they look safe. */
public final class Ids {
    private static final Pattern SAFE = Pattern.compile("[A-Za-z0-9_-]{1,40}");
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private Ids() {}

    public static String newId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 20);
    }

    /** Uses the id sent by the page when it is safe, otherwise makes a new one. */
    public static String accept(Object fromClient) {
        if (fromClient instanceof String s && SAFE.matcher(s).matches()) return s;
        if (fromClient instanceof Number n) return String.valueOf(n.longValue());
        return newId();
    }

    /** Six-character class join code, without look-alike letters such as O/0 and I/1. */
    public static String classCode() {
        StringBuilder sb = new StringBuilder(6);
        for (int i = 0; i < 6; i++) sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        return sb.toString();
    }
}
