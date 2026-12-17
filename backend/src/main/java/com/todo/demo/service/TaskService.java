package com.todo.demo.service;

import com.todo.demo.model.Task;

import java.util.List;

public interface TaskService {

    // 저장 (추가/수정). task의 id가 0이면 새 할 일로 보고 그 사용자의 다음 번호를 부여
    Task saveTask(Task task, String userId);

    // 해당 사용자의 할 일 전체
    List<Task> getAllTasks(String userId);

    // 해당 사용자의 할 일 1건 (없거나 남의 것이면 null)
    Task getTaskById(int id, String userId);

    // 해당 사용자의 할 일 삭제 (기본키가 (userId, id)이므로 둘 다 필요)
    void deleteTask(int id, String userId);
}
