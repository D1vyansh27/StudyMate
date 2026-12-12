package com.studymate.security;

import com.studymate.dao.UserDao;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Runs before every /api request except sign-up/login. It checks the "Authorization: Bearer <token>" header,
 * loads the user from MySQL and stores them on the request as "authUser" for the controllers.
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {
    public static final String ATTR = "authUser";

    private final TokenService tokens;
    private final UserDao users;

    public AuthInterceptor(TokenService tokens, UserDao users) {
        this.tokens = tokens;
        this.users = users;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) return true; // browser CORS pre-check

        String header = request.getHeader("Authorization");
        String token = header != null && header.startsWith("Bearer ") ? header.substring(7) : null;
        String userId = tokens.verify(token);
        AuthUser user = userId == null ? null : users.findAuthUser(userId);

        if (user == null || !"active".equals(user.status())) {
            response.setStatus(401);
            response.setContentType("application/json");
            response.getOutputStream().write("{\"error\":\"Please log in again.\"}".getBytes(StandardCharsets.UTF_8));
            return false;
        }
        request.setAttribute(ATTR, user);
        return true;
    }
}
