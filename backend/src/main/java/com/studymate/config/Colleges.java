package com.studymate.config;

import java.util.Map;

/** The colleges StudyMate knows about and the key needed to register as each college's admin (same list as src/data/colleges.js). */
public final class Colleges {
    private static final Map<String, String> ADMIN_KEYS = Map.ofEntries(
        Map.entry("lpu", "ADM-8001"),
        Map.entry("chitkara", "ADM-8002"),
        Map.entry("chandigarh", "ADM-8003"),
        Map.entry("thapar", "ADM-8004"),
        Map.entry("panjab", "ADM-8005"),
        Map.entry("punjabi", "ADM-8006"),
        Map.entry("gndu", "ADM-8007"),
        Map.entry("amity", "ADM-8008"),
        Map.entry("iitrpr", "ADM-8009"),
        Map.entry("manipal", "ADM-8010"),
        Map.entry("vit", "ADM-8011"),
        Map.entry("bits", "ADM-8012")
    );

    private Colleges() {}

    public static boolean exists(String id) {
        return id != null && ADMIN_KEYS.containsKey(id);
    }

    public static boolean adminKeyMatches(String collegeId, String key) {
        String expected = ADMIN_KEYS.get(collegeId);
        return expected != null && key != null && expected.equalsIgnoreCase(key.trim());
    }
}
