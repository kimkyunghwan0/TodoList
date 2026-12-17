package com.todo.demo.exception;

import org.springframework.http.HttpStatus;

// 컨트롤러에서 던지는 오류 예외. 상태 코드를 함께 들고 있어서 한 클래스로 404, 400 등을 구분한다.
//   throw ApiException.notFound("할 일을 찾을 수 없습니다.")                → 404
//   throw ApiException.invalid("dueDate", "마감일은 ... 이전일 수 없습니다.")  → 400 (+ errors.dueDate)
// GlobalExceptionHandler가 받아서 { message, errors } 모양으로 응답한다.
public class ApiException extends RuntimeException {
    private final HttpStatus status;
    private final String field;   // 어느 입력칸의 문제인지 (없으면 null)

    private ApiException(HttpStatus status, String field, String message) {
        super(message);
        this.status = status;
        this.field = field;
    }

    // 찾는 데이터가 없거나 내 것이 아닐 때 → 404
    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, null, message);
    }

    // 형식은 맞지만 업무 규칙에 어긋난 입력일 때 (예: 마감일이 등록일보다 이전) → 400
    public static ApiException invalid(String field, String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, field, message);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getField() {
        return field;
    }
}
