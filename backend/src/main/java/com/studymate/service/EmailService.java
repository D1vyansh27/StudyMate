package com.studymate.service;

import com.studymate.config.Json;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Sends the one-time code through EmailJS's REST API, from the server.
 * EmailJS must allow non-browser requests: EmailJS dashboard > Account > Security.
 */
@Service
public class EmailService {
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final String URL = "https://api.emailjs.com/api/v1.0/email/send";

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private final Json json;
    private final String serviceId;
    private final String templateId;
    private final String publicKey;
    private final String privateKey;

    public EmailService(Json json,
                        @Value("${studymate.emailjs.service-id:}") String serviceId,
                        @Value("${studymate.emailjs.template-id:}") String templateId,
                        @Value("${studymate.emailjs.public-key:}") String publicKey,
                        @Value("${studymate.emailjs.private-key:}") String privateKey) {
        this.json = json;
        this.serviceId = serviceId;
        this.templateId = templateId;
        this.publicKey = publicKey;
        this.privateKey = privateKey;
    }

    public boolean isConfigured() {
        return !serviceId.isBlank() && !templateId.isBlank() && !publicKey.isBlank();
    }

    /** Returns true when EmailJS accepted the email. */
    public boolean sendCode(String toEmail, String toName, String code, String collegeName) {
        Map<String, Object> params = new LinkedHashMap<>();
        // Same names the browser version used, so the existing EmailJS template keeps working
        params.put("to_email", toEmail);
        params.put("to_name", toName == null || toName.isBlank() ? "there" : toName);
        params.put("otp_code", code);
        params.put("college", collegeName);
        params.put("expires_in", "10 minutes");
        params.put("email", toEmail);
        params.put("passcode", code);
        params.put("time", "10 minutes");

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("service_id", serviceId);
        body.put("template_id", templateId);
        body.put("user_id", publicKey);
        if (!privateKey.isBlank()) body.put("accessToken", privateKey);
        body.put("template_params", params);

        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(URL))
                .timeout(Duration.ofSeconds(15))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.write(body)))
                .build();
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) return true;
            log.warn("EmailJS refused the email: {} {}", response.statusCode(), response.body());
            return false;
        } catch (Exception e) {
            log.warn("EmailJS could not be reached", e);
            return false;
        }
    }
}
