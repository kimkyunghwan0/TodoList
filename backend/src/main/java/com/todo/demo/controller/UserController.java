package com.todo.demo.controller;

import com.todo.demo.dto.UserDto;
import com.todo.demo.model.User;
import com.todo.demo.security.JwtProvider;
import com.todo.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// 회원가입, 로그인, 토큰 재발급, 로그아웃, 내 정보 (주소는 모두 /user/... 로 시작)
@RestController
@RequestMapping("/user")
public class UserController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtProvider jwtProvider;

    public UserController(UserService userService,
                          AuthenticationManager authenticationManager,
                          JwtProvider jwtProvider) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtProvider = jwtProvider;
    }

    // 회원가입: POST /user/signup
    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody UserDto.SignupRequest req) {
        try {
            User user = userService.signup(req.userId(), req.password(), req.userName());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new UserDto.Response(user.getUserId(), user.getUserName()));
        } catch (IllegalArgumentException e) {
            return message(HttpStatus.BAD_REQUEST, e.getMessage());   // 입력값 오류
        } catch (IllegalStateException e) {
            return message(HttpStatus.CONFLICT, e.getMessage());      // 아이디 중복
        }
    }

    // 로그인: POST /user/login  (성공하면 JWT 토큰을 응답 본문에 담아 줌)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserDto.LoginRequest req) {
        if (req.userId() == null || req.password() == null) {
            return message(HttpStatus.BAD_REQUEST, "아이디와 비밀번호를 입력하세요.");
        }
        try {
            // 아이디/비밀번호 검사 (틀리면 AuthenticationException)
            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.userId().trim(), req.password())
            );

            return ResponseEntity.ok(issueTokens(userService.getUser(auth.getName())));
        } catch (AuthenticationException e) {
            // 아이디가 없는지 비밀번호가 틀린지 구분하지 않고 같은 메시지로 응답 (보안상 권장)
            return message(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다.");
        }
    }

    // 액세스 토큰 재발급: POST /user/refresh  (액세스 토큰이 만료됐을 때 리프레시 토큰으로 새로 받음)
    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody UserDto.RefreshRequest req) {
        String presented = req.refreshToken();
        String userId = presented == null ? null : jwtProvider.getUserIdFromRefreshToken(presented);
        if (userId == null) {
            return message(HttpStatus.UNAUTHORIZED, "다시 로그인해 주세요.");
        }
        User user = userService.getUser(userId);
        // 서버에 저장된 리프레시 토큰과 같아야 함 (로그아웃했거나 이미 교체된 토큰은 거부)
        if (!presented.equals(user.getRefreshToken())) {
            return message(HttpStatus.UNAUTHORIZED, "다시 로그인해 주세요.");
        }
        return ResponseEntity.ok(issueTokens(user));   // 리프레시 토큰도 새로 교체 (재사용 방지)
    }

    // 로그아웃: POST /user/logout  (서버에 저장된 리프레시 토큰을 지워 더 이상 재발급이 안 되게 함)
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(Authentication authentication) {
        userService.saveRefreshToken(authentication.getName(), null);
        return ResponseEntity.noContent().build();
    }

    // 새 액세스/리프레시 토큰을 만들고, 리프레시 토큰은 DB에 저장
    private UserDto.LoginResponse issueTokens(User user) {
        String accessToken = jwtProvider.createAccessToken(user.getUserId());
        String refreshToken = jwtProvider.createRefreshToken(user.getUserId());
        userService.saveRefreshToken(user.getUserId(), refreshToken);
        return new UserDto.LoginResponse(accessToken, refreshToken, user.getUserId(), user.getUserName());
    }

    // 현재 로그인한 사용자: GET /user/me  (토큰이 없거나 유효하지 않으면 보안 설정에 의해 401)
    @GetMapping("/me")
    public UserDto.Response me(Authentication authentication) {
        User user = userService.getUser(authentication.getName());
        return new UserDto.Response(user.getUserId(), user.getUserName());
    }

    private ResponseEntity<Map<String, String>> message(HttpStatus status, String text) {
        return ResponseEntity.status(status).body(Map.of("message", text));
    }
}
