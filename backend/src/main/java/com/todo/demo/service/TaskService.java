package com.todo.demo.service;

import com.todo.demo.model.Task;

import java.util.List;

public interface TaskService {

    // 추가: 그 사용자의 다음 번호를 부여하고 등록 시각을 넣음. 마감일이 오늘보다 이전이면 ApiException → 400
    Task addTask(Task task, String userId);

    // 수정: changes에 담긴 값(제목, 마감일, 우선순위, 메모, 완료 여부)으로 저장된 할 일을 고침
    // 완료 여부가 null이면 기존 값 유지. 없으면 404, 마감일이 등록일보다 이전이면 400
    Task updateTask(int taskNo, String userId, Task changes);

    // 해당 사용자의 할 일 전체
    List<Task> getAllTasks(String userId);

    // 해당 사용자의 할 일 1건 (없거나 남의 것이면 ApiException → 404)
    Task getTaskByTaskNo(int taskNo, String userId);

    // 해당 사용자의 할 일 삭제 (기본키가 (userId, taskNo)이므로 둘 다 필요)
    void deleteTask(int taskNo, String userId);
}
