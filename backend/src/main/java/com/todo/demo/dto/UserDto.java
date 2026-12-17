package com.todo.demo.dto;

// 사용자 관련 요청/응답 DTO를 한 파일에 모아 둠 (중첩 record)
// 사용할 때: UserDto.LoginRequest, UserDto.SignupRequest, UserDto.Response
public class UserDto {

    private UserDto() {}   // 묶음용 클래스라서 객체를 만들 일이 없음

    // 로그인 요청 본문: {"userId": "...", "password": "..."}
    public record LoginRequest(String userId, String password) {
    }

    // 회원가입 요청 본문: {"userId": "...", "password": "...", "userName": "..."}
    public record SignupRequest(String userId, String password, String userName) {
    }

    // 액세스 토큰 재발급 요청 본문: {"refreshToken": "..."}
    public record RefreshRequest(String refreshToken) {
    }

    // 로그인/재발급 성공 응답: 액세스 토큰 + 리프레시 토큰 + 사용자 정보
    public record LoginResponse(String accessToken, String refreshToken, String userId, String userName) {
    }

    // 사용자 정보 응답. 비밀번호(해시 포함)는 절대 내보내지 않음
    public record Response(String userId, String userName) {
    }
}
