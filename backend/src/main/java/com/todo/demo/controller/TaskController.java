package com.todo.demo.controller;

import com.todo.demo.model.Task;
import com.todo.demo.service.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// 모든 API는 로그인이 필요하고(SecurityConfig), 로그인한 사용자 자신의 할 일만 다룸
// Authentication 파라미터: 세션에서 꺼낸 현재 로그인 사용자 정보 (getName() = 아이디)
// CORS 설정은 SecurityConfig에서 한 번에 관리
@RestController
@RequestMapping("/task")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // 추가: POST /task/add
    @PostMapping("/add")
    public Task add(@RequestBody Task task, Authentication auth) {
        task.setId(0);   // 요청에 id를 실어 보내 남의 할 일을 덮어쓰는 것을 방지 (항상 새로 추가)
        return taskService.saveTask(task, auth.getName());
    }

    // 내 할 일 전체 조회: GET /task/getAll
    @GetMapping("/getAll")
    public List<Task> getAll(Authentication auth) {
        return taskService.getAllTasks(auth.getName());
    }

    // 1건 조회: GET /task/get/{id}  (없거나 내 것이 아니면 404)
    @GetMapping("/get/{id}")
    public ResponseEntity<Task> getById(@PathVariable int id, Authentication auth) {
        Task task = taskService.getTaskById(id, auth.getName());
        if (task == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(task);
    }

    // 수정: PUT /task/update/{id}  (없거나 내 것이 아니면 404)
    @PutMapping("/update/{id}")
    public ResponseEntity<Task> update(@PathVariable int id, @RequestBody Task task, Authentication auth) {
        Task existing = taskService.getTaskById(id, auth.getName());
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }
        existing.setTitle(task.getTitle());
        existing.setUrl(task.getUrl());
        return ResponseEntity.ok(taskService.saveTask(existing, auth.getName()));
    }

    // 삭제: DELETE /task/delete/{id}  (없거나 내 것이 아니면 404)
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id, Authentication auth) {
        if (taskService.getTaskById(id, auth.getName()) == null) {
            return ResponseEntity.notFound().build();
        }
        taskService.deleteTask(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
