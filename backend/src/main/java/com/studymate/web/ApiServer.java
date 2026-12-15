package com.studymate.web;

import com.studymate.config.Json;
import com.studymate.dao.UserDao;
import com.studymate.security.AuthUser;
import com.studymate.security.TokenService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.regex.Pattern;

/**
 * The web server, built on com.sun.net.httpserver.HttpServer which comes with the JDK.
 * For every request it: answers the browser's CORS check, finds the matching route, checks the login token,
 * reads the JSON body, calls the controller method and writes its result back as JSON.
 */
public final class ApiServer {
    private static final Logger log = Logger.getLogger(ApiServer.class.getName());
    private static final int MAX_BODY_BYTES = 5 * 1024 * 1024;

    /** A controller method: takes the request, returns something that can be turned into JSON. */
    @FunctionalInterface
    public interface Handler {
        Object handle(Request request) throws Exception;
    }

    private record Route(String method, String[] parts, boolean needsLogin, Handler handler) {}

    private final List<Route> routes = new ArrayList<>();
    private final Json json;
    private final TokenService tokens;
    private final UserDao users;
    private final List<Pattern> allowedOrigins = new ArrayList<>();

    public ApiServer(Json json, TokenService tokens, UserDao users, String corsOrigins) {
        this.json = json;
        this.tokens = tokens;
        this.users = users;
        for (String o : corsOrigins.split(",")) {
            String origin = o.trim();
            if (origin.isEmpty()) continue;
            // "https://*.vercel.app" -> any subdomain of vercel.app
            String regex = Pattern.quote(origin).replace("*", "\\E[A-Za-z0-9-]+\\Q");
            allowedOrigins.add(Pattern.compile(regex));
        }
    }

    // ---------- route registration ----------

    /** A route anyone can call (sign-up, login, health). */
    public void open(String method, String path, Handler handler) {
        routes.add(new Route(method, split(path), false, handler));
    }

    /** A route that needs "Authorization: Bearer <token>". */
    public void secured(String method, String path, Handler handler) {
        routes.add(new Route(method, split(path), true, handler));
    }

    private static String[] split(String path) {
        String p = path.startsWith("/") ? path.substring(1) : path;
        if (p.endsWith("/")) p = p.substring(0, p.length() - 1);
        return p.isEmpty() ? new String[0] : p.split("/");
    }

    // ---------- start ----------

    public void start(int port) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/", this::handle);
        server.setExecutor(Executors.newFixedThreadPool(16));
        server.start();
    }

    // ---------- one request ----------

    private void handle(HttpExchange ex) throws IOException {
        try {
            String method = ex.getRequestMethod().toUpperCase();
            String path = ex.getRequestURI().getPath();
            addCorsHeaders(ex);

            if (method.equals("OPTIONS")) { // browser CORS pre-check
                ex.sendResponseHeaders(204, -1);
                return;
            }

            Map<String, String> params = new LinkedHashMap<>();
            Route route = find(method, split(path), params);
            if (route == null) {
                send(ex, 404, Map.of("error", "Not found."));
                return;
            }

            AuthUser me = null;
            if (route.needsLogin()) {
                String header = ex.getRequestHeaders().getFirst("Authorization");
                String token = header != null && header.startsWith("Bearer ") ? header.substring(7) : null;
                String userId = tokens.verify(token);
                me = userId == null ? null : users.findAuthUser(userId);
                if (me == null || !"active".equals(me.status())) {
                    send(ex, 401, Map.of("error", "Please log in again."));
                    return;
                }
            }

            Map<String, Object> body = readBody(ex);
            Object result = route.handler().handle(new Request(method, path, me, params, body));
            send(ex, 200, result);
        } catch (ApiException e) {
            send(ex, e.getStatus(), Map.of("error", e.getMessage()));
        } catch (BadBody e) {
            send(ex, e.status, Map.of("error", e.getMessage()));
        } catch (SQLException e) {
            log.log(Level.SEVERE, "Database error", e);
            send(ex, 500, Map.of("error", "The database could not complete this request. Please try again."));
        } catch (Exception e) {
            log.log(Level.SEVERE, "Unexpected error", e);
            send(ex, 500, Map.of("error", "Something went wrong on the server. Please try again."));
        } finally {
            ex.close();
        }
    }

    /** Finds the route whose path matches; "{name}" parts are copied into params. */
    private Route find(String method, String[] parts, Map<String, String> params) {
        for (Route r : routes) {
            if (!r.method().equals(method) || r.parts().length != parts.length) continue;
            Map<String, String> found = new LinkedHashMap<>();
            boolean ok = true;
            for (int i = 0; i < parts.length && ok; i++) {
                String want = r.parts()[i];
                String got = URLDecoder.decode(parts[i], StandardCharsets.UTF_8);
                if (want.startsWith("{") && want.endsWith("}")) found.put(want.substring(1, want.length() - 1), got);
                else ok = want.equals(got);
            }
            if (ok) {
                params.putAll(found);
                return r;
            }
        }
        return null;
    }

    private Map<String, Object> readBody(HttpExchange ex) throws IOException {
        byte[] bytes;
        try (InputStream in = ex.getRequestBody()) {
            bytes = in.readNBytes(MAX_BODY_BYTES + 1);
        }
        if (bytes.length > MAX_BODY_BYTES) throw new BadBody(413, "The request is too large.");
        String text = new String(bytes, StandardCharsets.UTF_8);
        if (text.isBlank()) return null;
        try {
            Object parsed = json.readAny(text);
            if (parsed == null) return null;
            if (!(parsed instanceof Map<?, ?>)) throw new BadBody(400, "The request body must be a JSON object.");
            @SuppressWarnings("unchecked")
            Map<String, Object> map = (Map<String, Object>) parsed;
            return map;
        } catch (IllegalArgumentException e) {
            throw new BadBody(400, "The request body is not valid JSON.");
        }
    }

    private void addCorsHeaders(HttpExchange ex) {
        String origin = ex.getRequestHeaders().getFirst("Origin");
        if (origin == null || allowedOrigins.stream().noneMatch(p -> p.matcher(origin).matches())) return;
        var h = ex.getResponseHeaders();
        h.set("Access-Control-Allow-Origin", origin);
        h.set("Vary", "Origin");
        h.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        String asked = ex.getRequestHeaders().getFirst("Access-Control-Request-Headers");
        h.set("Access-Control-Allow-Headers", asked != null ? asked : "Authorization, Content-Type");
        h.set("Access-Control-Max-Age", "3600");
    }

    private void send(HttpExchange ex, int status, Object value) throws IOException {
        byte[] out = json.write(value).getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, out.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(out);
        }
    }

    /** A request body that is too big or not JSON. */
    private static final class BadBody extends RuntimeException {
        final int status;

        BadBody(int status, String message) {
            super(message);
            this.status = status;
        }
    }
}
