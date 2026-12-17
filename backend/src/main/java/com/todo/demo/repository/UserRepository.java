package com.todo.demo.repository;

import com.todo.demo.model.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

// 기본키가 user_id(String)이므로 JpaRepository<User, String>
// 기본 제공 메서드를 사용:
//   findById(userId)   → 로그인할 때 아이디로 사용자 찾기
//   existsById(userId) → 회원가입할 때 아이디 중복 검사
public interface UserRepository extends JpaRepository<User, String> {

    // 사용자 행을 잠그고 조회 (SELECT ... FOR UPDATE)
    // 같은 사용자가 동시에 할 일을 추가해도 번호가 겹치지 않게 순서를 세우는 용도
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.userId = :userId")
    Optional<User> findByIdForUpdate(@Param("userId") String userId);
}
