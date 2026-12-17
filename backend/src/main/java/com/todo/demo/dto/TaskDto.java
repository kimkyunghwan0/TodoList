package com.todo.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

// 할 일 추가/수정 요청 DTO. 엔티티(Task)를 요청 본문으로 직접 받지 않고, 받을 값만 골라서 받는다.
public class TaskDto {

    private TaskDto() {}

    // 요청 본문: {"title": "...", "done": "1", "dueDate": "2026-12-31", "priority": "1", "content": "..."}
    // done은 '1'(완료) / '0'(진행 중). 보내지 않으면(null) 수정할 때 기존 값을 그대로 둔다 (추가할 때는 항상 '0')
    public record Request(
            @NotBlank(message = "제목을 입력하세요.")
            @Size(max = 255, message = "제목은 255자 이하여야 합니다.")
            String title,

            @Pattern(regexp = "^[01]?$", message = "완료 여부는 0 또는 1이어야 합니다.")
            String done,

            LocalDate dueDate,   // "2026-12-31" 형식, 없으면 null

            @Pattern(regexp = "^[123]?$", message = "우선순위는 1(높음), 2(보통), 3(낮음) 중 하나여야 합니다.")
            String priority,

            @Size(max = 1000, message = "메모는 1000자 이하여야 합니다.")
            String content) {
    }
}
