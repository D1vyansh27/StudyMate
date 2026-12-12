package com.studymate.web;

import com.studymate.config.Colleges;
import com.studymate.config.Ids;
import com.studymate.dao.UserDao;
import com.studymate.security.TokenService;
import com.studymate.service.EmailService;
import com.studymate.service.OtpService;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sign-up with an email code, login, and password reset. These are the only routes that work without a token. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Set<String> ROLES = Set.of("student", "teacher", "admin");
    private static final String WRONG_LOGIN = "Email or password is incorrect. Please check your details or create a new account.";

    private final UserDao users;
    private final OtpService otp;
    private final EmailService email;
    private final TokenService tokens;
    private final BCryptPasswordEncoder passwords;

    public AuthController(UserDao users, OtpService otp, EmailService email, TokenService tokens, BCryptPasswordEncoder passwords) {
        this.users = users;
        this.otp = otp;
        this.email = email;
        this.tokens = tokens;
        this.passwords = passwords;
    }

    /** Step 1 of sign-up or reset: email a 6-digit code. In demo mode (no EmailJS keys) the code is returned instead. */
    @PostMapping("/otp")
    public Map<String, Object> sendCode(@RequestBody Map<String, Object> body) throws SQLException {
        String address = Body.email(Body.required(body));
        String purpose = "reset".equals(Body.text(body, "purpose")) ? "reset" : "signup";
        String college = Body.text(body, "college");
        String name = Body.text(body, "name");

        if (purpose.equals("signup") && users.emailExists(address)) {
            throw ApiException.conflict("An account with this email already exists. Please login.");
        }
        if (purpose.equals("reset")) {
            UserDao.UserRow u = users.findByEmail(address);
            if (u == null || !u.college().equals(college)) throw ApiException.notFound("No account with this email was found for this college.");
            name = u.name();
        }

        String code = otp.issue(address, purpose);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("ok", true);
        if (!email.isConfigured()) {
            out.put("demo", true);
            out.put("demoCode", code);
            return out;
        }
        String collegeName = Body.text(body, "collegeName");
        if (!email.sendCode(address, name, code, collegeName.isEmpty() ? college : collegeName)) {
            throw new ApiException(502, "We could not send the code. Check the email address and try again.");
        }
        out.put("demo", false);
        return out;
    }

    /** Step 2 of sign-up: check the code and create the account with a BCrypt password hash. */
    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody Map<String, Object> body) throws SQLException {
        Body.required(body);
        String name = Body.text(body, "name");
        String address = Body.email(body);
        String password = Body.text(body, "password");
        String role = Body.text(body, "role");
        String college = Body.text(body, "college");

        if (name.length() < 2 || name.length() > 100) throw ApiException.badRequest("Name must contain at least 2 characters.");
        if (password.length() < 6) throw ApiException.badRequest("Password must contain at least 6 characters.");
        if (!ROLES.contains(role)) throw ApiException.badRequest("Please choose student, teacher or admin.");
        if (!Colleges.exists(college)) throw ApiException.badRequest("Please choose your college again.");
        if (role.equals("admin") && !Colleges.adminKeyMatches(college, Body.text(body, "adminKey"))) {
            throw ApiException.badRequest("That admin key is not correct for this college.");
        }

        otp.check(address, "signup", Body.text(body, "otp"));
        if (users.emailExists(address)) throw ApiException.conflict("An account with this email already exists. Please login.");

        boolean needsApproval = role.equals("teacher") && users.collegeHasAdmin(college);
        String status = needsApproval ? "pending" : "active";
        users.insert(Ids.newId(), name, address, passwords.encode(password), role, status, college);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("ok", true);
        out.put("status", status);
        out.put("needsApproval", needsApproval);
        return out;
    }

    /** Checks email + password and returns a signed token the page sends with every later request. */
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body) throws SQLException {
        Body.required(body);
        String address = Body.text(body, "email").toLowerCase();
        String password = Body.text(body, "password");
        String role = Body.text(body, "role");
        String college = Body.text(body, "college");

        UserDao.UserRow u = users.findByEmail(address);
        if (u == null || !u.college().equals(college) || !passwords.matches(password, u.passwordHash())) {
            throw ApiException.unauthorized(WRONG_LOGIN);
        }
        if (!u.role().equals(role)) {
            throw ApiException.forbidden("This is a " + u.role() + " account. Please switch to the " + u.role() + " tab to log in.");
        }
        if (u.status().equals("pending")) throw ApiException.forbidden("Your teacher account is waiting for approval from your college admin.");
        if (u.status().equals("suspended")) throw ApiException.forbidden("This account has been suspended. Please contact your college admin.");

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("token", tokens.create(u.id()));
        out.put("user", UserDao.toPublic(u));
        return out;
    }

    /** Forgot password: check the emailed code, then save the new password hash. */
    @PostMapping("/reset")
    public Map<String, Object> reset(@RequestBody Map<String, Object> body) throws SQLException {
        String address = Body.email(Body.required(body));
        String password = Body.text(body, "password");
        if (password.length() < 6) throw ApiException.badRequest("Password must contain at least 6 characters.");

        UserDao.UserRow u = users.findByEmail(address);
        if (u == null || !u.college().equals(Body.text(body, "college"))) {
            throw ApiException.notFound("No account with this email was found for this college.");
        }
        otp.check(address, "reset", Body.text(body, "otp"));
        users.updatePassword(u.id(), passwords.encode(password));
        return Map.of("ok", true);
    }
}
