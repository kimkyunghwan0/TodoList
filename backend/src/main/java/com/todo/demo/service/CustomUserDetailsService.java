package com.todo.demo.service;

import com.todo.demo.model.User;
import com.todo.demo.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

// 로그인할 때 Spring Security가 DB에서 사용자를 찾는 데 사용하는 서비스
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Spring Security 용어로는 "username"이지만, 우리 프로젝트에서는 user_id(로그인 아이디)를 의미
    @Override
    public UserDetails loadUserByUsername(String userId) throws UsernameNotFoundException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("사용자를 찾을 수 없습니다."));

        // 우리 User 엔티티와 이름이 같아서 Spring Security의 User는 전체 이름으로 사용
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getUserId())
                .password(user.getUserPassword())   // DB에 저장된 BCrypt 해시
                .roles("USER")
                .build();
    }
}
