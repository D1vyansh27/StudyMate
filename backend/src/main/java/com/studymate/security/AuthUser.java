package com.studymate.security;

/** The logged-in person for the current request (loaded fresh from the database on every request). */
public record AuthUser(String id, String name, String email, String role, String status, String college) {
    public boolean isTeacher() { return "teacher".equals(role); }
    public boolean isStudent() { return "student".equals(role); }
    public boolean isAdmin() { return "admin".equals(role); }
}
