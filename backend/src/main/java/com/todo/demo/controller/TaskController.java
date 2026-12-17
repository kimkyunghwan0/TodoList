package com.todo.demo.controller;

import com.todo.demo.dto.TaskDto;
import com.todo.demo.model.Task;
import com.todo.demo.service.TaskService;
import jakarta.validation.Valid;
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

    // 추가: POST /task/add  (입력 검증은 @Valid, 오류 응답은 GlobalExceptionHandler가 담당)
    @PostMapping("/add")
    public Task add(@Valid @RequestBody TaskDto.Request req, Authentication auth) {
        Task task = new Task();   // 요청 값 중 허용한 필드만 사용 (번호 등을 실어 보내 남의 할 일을 덮어쓰는 것을 방지)
        applyFields(task, req);
        return taskService.addTask(task, auth.getName());
    }

    // 내 할 일 전체 조회: GET /task/getAll
    @GetMapping("/getAll")
    public List<Task> getAll(Authentication auth) {
        return taskService.getAllTasks(auth.getName());
    }

    // 1건 조회: GET /task/get/{taskNo}  (없거나 내 것이 아니면 404)
    @GetMapping("/get/{taskNo}")
    public Task getById(@PathVariable int taskNo, Authentication auth) {
        return taskService.getTaskByTaskNo(taskNo, auth.getName());
    }

    // 수정: PUT /task/update/{taskNo}  (없거나 내 것이 아니면 404)
    @PutMapping("/update/{taskNo}")
    public Task update(@PathVariable int taskNo, @Valid @RequestBody TaskDto.Request req, Authentication auth) {
        Task changes = new Task();
        applyFields(changes, req);
        // 완료 여부를 보내지 않으면 null → 서비스가 기존 값을 유지
        changes.setDone(req.done() == null || req.done().isEmpty() ? null : req.done());
        return taskService.updateTask(taskNo, auth.getName(), changes);
    }

    // 삭제: DELETE /task/delete/{taskNo}  (없거나 내 것이 아니면 404)
    @DeleteMapping("/delete/{taskNo}")
    public ResponseEntity<Void> delete(@PathVariable int taskNo, Authentication auth) {
        taskService.getTaskByTaskNo(taskNo, auth.getName());   // 없거나 내 것이 아니면 404
        taskService.deleteTask(taskNo, auth.getName());
        return ResponseEntity.noContent().build();
    }

    // 요청 값을 엔티티에 옮김 (추가와 수정에서 공통). 우선순위를 안 보내면 보통('2')으로 둠
    private void applyFields(Task task, TaskDto.Request req) {
        task.setTitle(req.title().trim());
        task.setDueDate(req.dueDate());
        task.setPriority(req.priority() == null || req.priority().isEmpty() ? "2" : req.priority());
        task.setContent(req.content());
    }
}
