package com.studymate.web;

import java.util.Map;

/** Open this in a browser to check the server is running: /api/health */
public class HealthController {
    public Map<String, Object> health() {
        return Map.of("ok", true, "service", "studymate-backend");
    }
}
