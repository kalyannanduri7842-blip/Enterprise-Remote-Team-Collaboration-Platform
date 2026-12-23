package com.worksync.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

public final class WorkSyncExceptions {
    private WorkSyncExceptions() {}

    public static class BadRequestException extends RuntimeException { public BadRequestException(String m) { super(m); } }
    public static class UnauthorizedException extends RuntimeException { public UnauthorizedException(String m) { super(m); } }
    public static class ForbiddenException extends RuntimeException { public ForbiddenException(String m) { super(m); } }
    public static class NotFoundException extends RuntimeException { public NotFoundException(String m) { super(m); } }
    public static class ConflictException extends RuntimeException { public ConflictException(String m) { super(m); } }

    @RestControllerAdvice
    public static class GlobalExceptionHandler {
        private ResponseEntity<Map<String, Object>> build(HttpStatus status, String err, String msg) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("success", false);
            body.put("timestamp", Instant.now().toString());
            body.put("status", status.value());
            body.put("error", err);
            body.put("message", msg);
            return ResponseEntity.status(status).body(body);
        }

        @ExceptionHandler(BadRequestException.class)
        public ResponseEntity<Map<String, Object>> bad(BadRequestException e) { return build(HttpStatus.BAD_REQUEST, "BAD_REQUEST", e.getMessage()); }

        @ExceptionHandler(UnauthorizedException.class)
        public ResponseEntity<Map<String, Object>> unauth(UnauthorizedException e) { return build(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", e.getMessage()); }

        @ExceptionHandler({ForbiddenException.class, AccessDeniedException.class})
        public ResponseEntity<Map<String, Object>> forbid(RuntimeException e) { return build(HttpStatus.FORBIDDEN, "FORBIDDEN", e.getMessage()); }

        @ExceptionHandler(NotFoundException.class)
        public ResponseEntity<Map<String, Object>> notFound(NotFoundException e) { return build(HttpStatus.NOT_FOUND, "NOT_FOUND", e.getMessage()); }

        @ExceptionHandler(ConflictException.class)
        public ResponseEntity<Map<String, Object>> conflict(ConflictException e) { return build(HttpStatus.CONFLICT, "CONFLICT", e.getMessage()); }

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<Map<String, Object>> valid(MethodArgumentNotValidException e) {
            StringBuilder sb = new StringBuilder();
            for (FieldError fe : e.getBindingResult().getFieldErrors()) {
                sb.append(fe.getField()).append(": ").append(fe.getDefaultMessage()).append("; ");
            }
            return build(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", sb.toString().trim());
        }

        @ExceptionHandler(Exception.class)
        public ResponseEntity<Map<String, Object>> unexpected(Exception e) {
            return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Unexpected WorkSync server error.");
        }
    }
}
