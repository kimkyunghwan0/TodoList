package com.todo.demo.service;

import com.todo.demo.model.User;
import com.todo.demo.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // 회원가입: 입력 검사 → 아이디 중복 검사 → 비밀번호 암호화 → 저장
    public User signup(String userId, String rawPassword, String userName) {
        String id = userId == null ? "" : userId.trim();
        String name = userName == null ? "" : userName.trim();

        if (id.length() < 3 || id.length() > 50) {
            throw new IllegalArgumentException("아이디는 3자 이상 50자 이하여야 합니다.");
        }
        if (rawPassword == null || rawPassword.length() < 6) {
            throw new IllegalArgumentException("비밀번호는 6자 이상이어야 합니다.");
        }
        if (name.isEmpty() || name.length() > 50) {
            throw new IllegalArgumentException("이름은 1자 이상 50자 이하여야 합니다.");
        }
        if (userRepository.existsById(id)) {
            throw new IllegalStateException("이미 사용 중인 아이디입니다.");
        }

        User user = new User();
        user.setUserId(id);
        user.setUserPassword(passwordEncoder.encode(rawPassword));   // 평문 저장 금지
        user.setUserName(name);
        return userRepository.save(user);
    }

    // 리프레시 토큰 저장 (로그인/재발급 때 새 값으로 교체, 로그아웃 때 null)
    @Transactional
    public void saveRefreshToken(String userId, String refreshToken) {
        getUser(userId).setRefreshToken(refreshToken);   // 변경 감지로 UPDATE 실행
    }

    // 아이디로 사용자 조회 (로그인 직후, /user/me에서 이름을 내려줄 때 사용)
    public User getUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다."));
    }
}
