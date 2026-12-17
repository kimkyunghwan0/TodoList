package com.todo.demo.service;

import com.todo.demo.model.Task;
import com.todo.demo.model.Task.TaskId;
import com.todo.demo.repository.TaskRepository;
import com.todo.demo.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    public Task saveTask(Task task, String userId) {
        // 사용자 행을 잠가서, 같은 사용자의 동시 추가 요청이 같은 번호를 받지 않게 함
        userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다."));

        task.setUserId(userId);
        if (task.getId() == 0) {
            // 새 할 일: 이 사용자의 가장 큰 번호 + 1  (사용자마다 1, 2, 3... 으로 따로 올라감)
            task.setId(taskRepository.findMaxIdByUserId(userId) + 1);
        }
        return taskRepository.save(task);
    }

    @Override
    public List<Task> getAllTasks(String userId) {
        return taskRepository.findByUserId(userId);
    }

    @Override
    public Task getTaskById(int id, String userId) {
        return taskRepository.findByIdAndUserId(id, userId).orElse(null);
    }

    @Override
    public void deleteTask(int id, String userId) {
        taskRepository.deleteById(new TaskId(userId, id));
    }
}
