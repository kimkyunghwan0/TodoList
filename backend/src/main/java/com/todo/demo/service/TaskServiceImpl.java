package com.todo.demo.service;

import com.todo.demo.exception.ApiException;
import com.todo.demo.model.Task;
import com.todo.demo.model.Task.TaskId;
import com.todo.demo.repository.TaskRepository;
import com.todo.demo.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    // 생성자 주입: Spring이 필요한 객체를 자동으로 넣어 줌
    public TaskServiceImpl(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional   // 아래 "잠금 → 번호 계산 → 저장"이 하나의 트랜잭션으로 묶여야 함
    public Task addTask(Task task, String userId) {
        // 사용자 행을 잠가서, 같은 사용자의 동시 추가 요청이 같은 번호를 받지 않게 함
        userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다."));

        checkDueDate(task.getDueDate(), null, LocalDate.now());   // 새 할 일의 등록일은 오늘
        task.setUserId(userId);
        // 이 사용자의 가장 큰 번호 + 1  (사용자마다 1, 2, 3... 으로 따로 올라감)
        task.setTaskNo(taskRepository.findMaxTaskNoByUserId(userId) + 1);
        task.setCreatedAt(LocalDateTime.now());   // 등록 시각은 새로 만들 때만 넣음
        return taskRepository.save(task);
    }

    @Override
    @Transactional
    public Task updateTask(int taskNo, String userId, Task changes) {
        Task saved = getTaskByTaskNo(taskNo, userId);
        // 저장돼 있는 값(등록일, 기존 마감일)을 기준으로 검사한 뒤에 값을 덮어씀
        LocalDate created = saved.getCreatedAt() == null ? null : saved.getCreatedAt().toLocalDate();
        checkDueDate(changes.getDueDate(), saved.getDueDate(), created);

        saved.setTitle(changes.getTitle());
        saved.setDueDate(changes.getDueDate());
        saved.setPriority(changes.getPriority());
        saved.setContent(changes.getContent());
        if (changes.getDone() != null) {
            saved.setDone(changes.getDone());   // 체크박스를 눌렀을 때 완료 여부 변경
        }
        return taskRepository.save(saved);
    }

    @Override
    public List<Task> getAllTasks(String userId) {
        return taskRepository.findByUserId(userId);
    }

    @Override
    public Task getTaskByTaskNo(int taskNo, String userId) {
        return taskRepository.findByTaskNoAndUserId(taskNo, userId)
                .orElseThrow(() -> ApiException.notFound("할 일을 찾을 수 없습니다."));
    }

    // 마감일은 등록일보다 이전일 수 없음 (등록일을 모르는 옛 데이터는 검사할 기준이 없어 통과)
    // 마감일을 바꾸지 않는 수정(예: 완료 체크)은 검사하지 않음
    private void checkDueDate(LocalDate dueDate, LocalDate savedDueDate, LocalDate created) {
        if (dueDate == null || dueDate.equals(savedDueDate) || created == null) {
            return;
        }
        if (dueDate.isBefore(created)) {
            throw ApiException.invalid("dueDate", "마감일은 등록일(" + created + ")보다 이전일 수 없습니다.");
        }
    }

    @Override
    public void deleteTask(int taskNo, String userId) {
        taskRepository.deleteById(new TaskId(userId, taskNo));
    }
}
