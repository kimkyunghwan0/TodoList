package com.todo.demo.repository;

import com.todo.demo.model.Task;
import com.todo.demo.model.Task.TaskId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// 기본키가 복합키(user_id + id)이므로 JpaRepository<Task, TaskId>
public interface TaskRepository extends JpaRepository<Task, TaskId> {

    // 특정 사용자의 할 일 목록: WHERE user_id = ?
    List<Task> findByUserId(String userId);

    // 특정 사용자의 할 일 1건: WHERE id = ? AND user_id = ?  (남의 할 일은 id를 알아도 조회되지 않음)
    Optional<Task> findByIdAndUserId(int id, String userId);

    // 사용자별 다음 번호를 만들기 위해 그 사용자의 가장 큰 id를 조회 (할 일이 없으면 0)
    @Query("select coalesce(max(t.id), 0) from Task t where t.userId = :userId")
    int findMaxIdByUserId(@Param("userId") String userId);
}
