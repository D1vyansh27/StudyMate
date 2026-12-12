package com.studymate.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Login tokens, built the same way as a JWT: "payload.signature".
 * The payload says who the user is and when the token expires; the signature is an
 * HMAC-SHA256 of the payload made with a secret only the server knows, so nobody can fake or edit a token.
 */
@Service
public class TokenService {
    private static final Base64.Encoder ENC = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder DEC = Base64.getUrlDecoder();

    private final byte[] secret;
    private final long lifetimeSeconds;

    public TokenService(@Value("${studymate.token-secret}") String secret,
                        @Value("${studymate.token-days:7}") int days) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.lifetimeSeconds = days * 24L * 3600L;
    }

    public String create(String userId) {
        long expires = Instant.now().getEpochSecond() + lifetimeSeconds;
        String payload = ENC.encodeToString((userId + "|" + expires).getBytes(StandardCharsets.UTF_8));
        return payload + "." + sign(payload);
    }

    /** Returns the user id inside a valid, unexpired token, or null. */
    public String verify(String token) {
        if (token == null) return null;
        int dot = token.indexOf('.');
        if (dot <= 0) return null;
        String payload = token.substring(0, dot);
        String signature = token.substring(dot + 1);
        // Constant-time comparison, so the time taken does not leak how much of the signature was right
        if (!MessageDigest.isEqual(sign(payload).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8))) {
            return null;
        }
        try {
            String[] parts = new String(DEC.decode(payload), StandardCharsets.UTF_8).split("\\|");
            if (parts.length != 2) return null;
            if (Long.parseLong(parts[1]) < Instant.now().getEpochSecond()) return null;
            return parts[0];
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private String sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return ENC.encodeToString(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Could not sign token", e);
        }
    }
}
