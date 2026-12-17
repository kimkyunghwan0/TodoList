package com.todo.demo.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// 요청마다 실행: "Authorization: Bearer <토큰>" 헤더를 검사해서 로그인 상태로 만들어 줌
// (@Component를 붙이지 않음: SecurityConfig에서 보안 필터 체인에만 직접 등록)
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtProvider jwtProvider;

    public JwtAuthenticationFilter(JwtProvider jwtProvider) {
        this.jwtProvider = jwtProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String userId = jwtProvider.getUserIdFromAccessToken(header.substring(7));
            if (userId != null) {
                // 유효한 토큰: 이 요청 동안만 로그인된 사용자로 취급 (세션에는 저장하지 않음)
                var auth = new UsernamePasswordAuthenticationToken(
                        userId, null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
            // 유효하지 않으면 아무것도 하지 않음 → 뒤의 보안 규칙이 401로 막음
        }
        chain.doFilter(request, response);
    }
}
