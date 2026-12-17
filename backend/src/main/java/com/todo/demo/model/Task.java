package com.todo.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

// 기본키가 두 개: (user_id, task_no)  (자바 필드 이름은 userId, taskNo)
// taskNo는 AUTO_INCREMENT가 아니라 "사용자별 일련번호"라서, 서비스에서 사용자마다 1, 2, 3...으로 직접 부여함
@Entity
@IdClass(Task.TaskId.class)
@Getter
@Setter
public class Task {

    // 이 할 일의 주인 (기본키의 첫 번째 부분). JSON에는 포함하지 않음 (로그인 세션에서 알 수 있으므로)
    @Id
    @Column(name = "user_id", length = 50)
    @JsonIgnore
    private String userId;

    // 사용자별 일련번호 (기본키의 두 번째 부분)
    // 전체에서 유일한 ID가 아니라 사용자별 번호라서 id가 아니라 taskNo로 이름 지음 (DB 컬럼은 task_no)
    @Id
    @Column(name = "task_no")
    private int taskNo;

    private String title;

    // 완료 여부: 문자 '1'(완료) / '0'(진행 중). 새 할 일은 항상 '0'
    // DB의 varchar(1)에 그대로 저장되고 API(JSON)에서도 같은 문자로 주고받음
    @Column(length = 1, nullable = false)
    private String done = "0";

    // 마감일 (없어도 됨). 화면에서 지난 항목을 빨갛게 표시
    @Column(name = "due_date")
    private LocalDate dueDate;

    // 등록 시각 (서버가 새 할 일을 만들 때 한 번만 넣음, 수정해도 바뀌지 않음)
    // 기존 행이 있는 테이블에 컬럼이 추가돼도 오류가 나지 않도록 NULL을 허용
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // 우선순위: '1' 높음 / '2' 보통 / '3' 낮음 (완료 여부처럼 문자 한 글자로 저장)
    @Column(length = 1)
    private String priority;

    // 메모 (상세 내용, 없어도 됨)
    @Column(length = 1000)
    private String content;

    // users 테이블과의 외래키 연결 (읽기 전용: 값은 위의 userId로 저장됨)
    // JSON 응답에는 포함하지 않음 (사용자 정보, 비밀번호 해시가 노출되지 않도록)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    @JsonIgnore
    private User user;

    public Task() {}

    // 복합 기본키 (user_id + task_no)
    // JPA 규칙: static, Serializable, 기본 생성자, equals/hashCode 필요하고,
    //           필드 이름과 타입이 위의 @Id 필드와 같아야 함
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @EqualsAndHashCode
    public static class TaskId implements Serializable {
        private String userId;
        private int taskNo;
    }
}
