package com.todo.demo.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

// 컨트롤러에서 발생한 예외를 한곳에서 받아 항상 같은 모양으로 응답한다.
//   { "message": "사용자에게 보여줄 문장", "errors": { "필드명": "그 필드의 오류" } }   (errors는 입력 검증 실패일 때만)
// 프론트엔드는 message만 읽으면 되고, 입력칸별 오류가 필요하면 errors를 쓴다.
@RestControllerAdvice
public class GlobalExceptionHandler {

    // @Valid 검증 실패 (빈 값, 길이 초과 등) → 400
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException e) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fe : e.getBindingResult().getFieldErrors()) {
            // 한 필드에 오류가 여러 개면 "입력하세요(NotBlank)"를 우선해서 항상 같은 메시지가 나오게 함
            if (!errors.containsKey(fe.getField()) || "NotBlank".equals(fe.getCode())) {
                errors.put(fe.getField(), fe.getDefaultMessage());
            }
        }
        String message = errors.values().stream().findFirst().orElse("입력값이 올바르지 않습니다.");
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", message);
        body.put("errors", errors);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    // 컨트롤러가 던진 ApiException → 예외가 가진 상태 코드(404, 400 등)로 응답
    // 어느 입력칸 문제인지(field)가 있으면 errors에 함께 담음
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, Object>> handleApi(ApiException e) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", e.getMessage());
        if (e.getField() != null) {
            body.put("errors", Map.of(e.getField(), e.getMessage()));
        }
        return ResponseEntity.status(e.getStatus()).body(body);
    }

    // JSON 형식이 깨졌거나 본문이 없는 요청 → 400
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadable(HttpMessageNotReadableException e) {
        return message(HttpStatus.BAD_REQUEST, "요청 형식이 올바르지 않습니다.");
    }

    private ResponseEntity<Map<String, Object>> message(HttpStatus status, String text) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", text);
        return ResponseEntity.status(status).body(body);
    }
}
