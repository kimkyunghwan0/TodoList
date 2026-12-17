package com.todo.demo.repository;

import com.todo.demo.model.Task;
import com.todo.demo.model.Task.TaskId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// 기본키가 복합키(user_id + task_no)이므로 JpaRepository<Task, TaskId>
public interface TaskRepository extends JpaRepository<Task, TaskId> {

    // 특정 사용자의 할 일 목록: WHERE user_id = ?
    List<Task> findByUserId(String userId);

    // 특정 사용자의 할 일 1건: WHERE task_no = ? AND user_id = ?  (남의 할 일은 번호를 알아도 조회되지 않음)
    Optional<Task> findByTaskNoAndUserId(int taskNo, String userId);

    // 사용자별 다음 번호를 만들기 위해 그 사용자의 가장 큰 번호를 조회 (할 일이 없으면 0)
    @Query("select coalesce(max(t.taskNo), 0) from Task t where t.userId = :userId")
    int findMaxTaskNoByUserId(@Param("userId") String userId);
}
