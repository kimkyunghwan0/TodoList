package com.todo.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users")   // "user"는 여러 DB에서 예약어/시스템 이름과 겹쳐서 복수형 사용
@Getter
@Setter
public class User {

    // 로그인 아이디 (고유값). 별도의 번호 컬럼 없이 이 값을 기본키로 사용
    @Id
    @Column(name = "user_id", length = 50)
    private String userId;

    // 평문이 아니라 BCrypt로 암호화한 값을 저장 (길이 60)
    @Column(name = "user_password", nullable = false)
    private String userPassword;

    // 화면에 표시할 이름
    @Column(name = "user_name", nullable = false, length = 50)
    private String userName;

    // 현재 유효한 리프레시 토큰 (로그아웃하면 null). 서버가 보관하므로 필요하면 바로 무효화할 수 있음
    @Column(name = "refresh_token", length = 512)
    private String refreshToken;

    public User() {}
}
