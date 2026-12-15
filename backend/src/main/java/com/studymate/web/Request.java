package com.studymate.web;

import com.studymate.security.AuthUser;
import java.util.Map;

/** One API call: the logged-in user (null on open routes), the {values} from the path and the JSON body. */
public record Request(String method, String path, AuthUser user, Map<String, String> params, Map<String, Object> body) {
    public String param(String name) {
        return params.get(name);
    }
}
