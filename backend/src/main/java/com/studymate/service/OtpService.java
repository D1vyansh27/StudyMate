package com.studymate.service;

import com.studymate.dao.OtpDao;
import com.studymate.web.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.sql.SQLException;
import java.util.HexFormat;
import org.springframework.stereotype.Service;

/** Creates and checks 6-digit email codes: 10 minutes to use, 5 tries, 30 seconds between resends. */
@Service
public class OtpService {
    private static final long LIFETIME_MS = 10 * 60 * 1000L;
    private static final long RESEND_WAIT_MS = 30 * 1000L;
    private static final int MAX_ATTEMPTS = 5;

    private final SecureRandom random = new SecureRandom();
    private final OtpDao otps;

    public OtpService(OtpDao otps) {
        this.otps = otps;
    }

    /** Makes a new code, stores its hash and returns the plain code so it can be emailed. */
    public String issue(String email, String purpose) throws SQLException {
        OtpDao.OtpRow previous = otps.find(email, purpose);
        long now = System.currentTimeMillis();
        if (previous != null && previous.expiresAt() - LIFETIME_MS + RESEND_WAIT_MS > now) {
            throw new ApiException(429, "Please wait a few seconds before asking for another code.");
        }
        String code = String.valueOf(100000 + random.nextInt(900000));
        otps.save(email, purpose, hash(email, code), now + LIFETIME_MS);
        return code;
    }

    /** Throws a clear error unless the code is right. A correct code can only be used once. */
    public void check(String email, String purpose, String code) throws SQLException {
        OtpDao.OtpRow row = otps.find(email, purpose);
        if (row == null) throw ApiException.badRequest("Please request a code first.");
        if (System.currentTimeMillis() > row.expiresAt()) throw ApiException.badRequest("This code has expired. Please request a new one.");
        if (row.attempts() >= MAX_ATTEMPTS) throw ApiException.badRequest("Too many wrong attempts. Please request a new code.");
        String given = code == null ? "" : code.trim();
        if (!MessageDigest.isEqual(hash(email, given).getBytes(StandardCharsets.UTF_8), row.codeHash().getBytes(StandardCharsets.UTF_8))) {
            otps.addAttempt(email, purpose);
            throw ApiException.badRequest("That code is not correct. Please try again.");
        }
        otps.delete(email, purpose);
    }

    private static String hash(String email, String code) {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(sha.digest((email + ":" + code).getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
