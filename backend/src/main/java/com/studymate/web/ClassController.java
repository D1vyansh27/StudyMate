package com.studymate.web;

import com.studymate.config.Ids;
import com.studymate.dao.ClassDao;
import com.studymate.security.AuthInterceptor;
import com.studymate.security.AuthUser;
import java.sql.SQLException;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Creating and joining classes, and the class stream: posts, comments and notes. */
@RestController
@RequestMapping("/api/classes")
public class ClassController {
    private static final Set<String> POST_TYPES = Set.of("announce", "material", "assignment", "quiz");

    private final ClassDao classes;
    private final Access access;

    public ClassController(ClassDao classes, Access access) {
        this.classes = classes;
        this.access = access;
    }

    /** Teacher creates a class. One class per subject: asking again returns the existing one. */
    @PostMapping
    public Map<String, Object> create(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @RequestBody Map<String, Object> body) throws SQLException {
        access.requireRole(me, "teacher");
        Body.required(body);
        String name = Body.text(body, "name");
        if (name.isEmpty()) throw ApiException.badRequest("Please enter a class name.");
        String subjectId = Body.textOrNull(body, "subjectId");

        if (subjectId != null) {
            ClassDao.ClassRef existing = classes.findByTeacherAndSubject(me.id(), subjectId);
            if (existing != null) return classes.loadOne(existing.id());
        }

        String id = Ids.accept(body.get("id"));
        if (classes.idExists(id)) id = Ids.newId();
        String code = Body.text(body, "code").toUpperCase();
        if (!code.matches("[A-Z0-9]{4,10}") || classes.codeExists(code)) {
            do { code = Ids.classCode(); } while (classes.codeExists(code));
        }

        Map<String, Object> data = Body.without(body, "id", "code", "teacherId", "members", "posts", "notes", "subjectId", "college");
        data.put("name", name);
        data.put("teacherName", me.name());
        data.put("teacherEmail", me.email());
        data.putIfAbsent("createdAt", Instant.now().toString());
        classes.insert(id, me.id(), subjectId, code, me.college(), data);
        return classes.loadOne(id);
    }

    /** Student joins with the 6-character code. */
    @PostMapping("/join")
    public Map<String, Object> join(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @RequestBody Map<String, Object> body) throws SQLException {
        String code = Body.text(body, "code").toUpperCase();
        ClassDao.ClassRef c = code.isEmpty() ? null : classes.findByCode(code);
        if (c == null) throw ApiException.notFound("No class found with that code.");
        if (c.teacherId().equals(me.id())) throw ApiException.conflict("You teach this class.");
        if (classes.isMember(c.id(), me.id())) throw ApiException.conflict("You have already joined this class.");
        classes.addMember(c.id(), me.id());
        return classes.loadOne(c.id());
    }

    /** Teacher posts an announcement, material, assignment or quiz. */
    @PostMapping("/{classId}/posts")
    public Map<String, Object> addPost(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String classId,
                                       @RequestBody Map<String, Object> body) throws SQLException {
        access.requireTeacherOf(me, classId);
        String type = Body.text(Body.required(body), "type");
        if (!POST_TYPES.contains(type)) throw ApiException.badRequest("Unknown post type.");
        String id = Ids.accept(body.get("id"));
        Map<String, Object> data = Body.without(body, "id", "comments");
        data.putIfAbsent("createdAt", Instant.now().toString());
        classes.insertPost(id, classId, me.id(), type, data);
        return Map.of("ok", true, "id", id);
    }

    /** Teacher or student comments on a post. */
    @PostMapping("/{classId}/posts/{postId}/comments")
    public Map<String, Object> addComment(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String classId,
                                          @PathVariable String postId, @RequestBody Map<String, Object> body) throws SQLException {
        access.requireInClass(me, classId);
        if (!classId.equals(classes.classIdOfPost(postId))) throw ApiException.notFound("That post no longer exists.");
        String id = Ids.accept(Body.required(body).get("id"));
        Map<String, Object> data = Body.without(body, "id");
        data.put("authorId", me.id());
        data.putIfAbsent("authorName", me.name());
        data.putIfAbsent("createdAt", Instant.now().toString());
        classes.insertComment(id, postId, me.id(), data);
        return Map.of("ok", true, "id", id);
    }

    @PostMapping("/{classId}/notes")
    public Map<String, Object> addNote(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String classId,
                                       @RequestBody Map<String, Object> body) throws SQLException {
        access.requireInClass(me, classId);
        String id = Ids.accept(Body.required(body).get("id"));
        Map<String, Object> data = Body.without(body, "id");
        data.putIfAbsent("createdAt", Instant.now().toString());
        classes.insertNote(id, classId, me.id(), data);
        return Map.of("ok", true, "id", id);
    }

    /** The teacher can remove any note; others only their own. */
    @DeleteMapping("/{classId}/notes/{noteId}")
    public Map<String, Object> deleteNote(@RequestAttribute(AuthInterceptor.ATTR) AuthUser me, @PathVariable String classId,
                                          @PathVariable String noteId) throws SQLException {
        ClassDao.ClassRef c = access.requireInClass(me, classId);
        ClassDao.NoteRef note = classes.findNote(noteId);
        if (note == null || !note.classId().equals(classId)) return Map.of("ok", true);
        if (!c.teacherId().equals(me.id()) && !note.authorId().equals(me.id())) {
            throw ApiException.forbidden("You can only delete your own notes.");
        }
        classes.deleteNote(noteId);
        return Map.of("ok", true);
    }
}
