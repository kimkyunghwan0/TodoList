package com.todo.demo.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

// JWT 토큰을 만들고(로그인/재발급 때), 검사하는(요청마다) 도구
// 토큰은 두 종류: 짧은 수명의 액세스 토큰(API 호출용), 긴 수명의 리프레시 토큰(액세스 토큰 재발급용)
@Component
public class JwtProvider {

    private static final String TYPE = "type";
    private static final String ACCESS = "access";
    private static final String REFRESH = "refresh";

    private final SecretKey key;
    private final long accessMillis;
    private final long refreshMillis;

    public JwtProvider(@Value("${jwt.secret}") String secret,
                       @Value("${jwt.access-expiration-minutes:15}") long accessMinutes,
                       @Value("${jwt.refresh-expiration-days:7}") long refreshDays) {
        // HS256 서명 키는 32바이트(영문 32자) 이상이어야 함
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessMillis = accessMinutes * 60 * 1000;
        this.refreshMillis = refreshDays * 24 * 60 * 60 * 1000;
    }

    public String createAccessToken(String userId) {
        return create(userId, ACCESS, accessMillis);
    }

    public String createRefreshToken(String userId) {
        return create(userId, REFRESH, refreshMillis);
    }

    // 액세스 토큰이 유효하면 userId, 아니면 null (리프레시 토큰을 API 호출에 쓰는 것도 거부)
    public String getUserIdFromAccessToken(String token) {
        return getUserId(token, ACCESS);
    }

    // 리프레시 토큰이 유효하면 userId, 아니면 null
    public String getUserIdFromRefreshToken(String token) {
        return getUserId(token, REFRESH);
    }

    private String create(String userId, String type, long millis) {
        Date now = new Date();
        return Jwts.builder()
                .subject(userId)                                 // 누구의 토큰인지
                .claim(TYPE, type)                               // 액세스/리프레시 구분
                .id(UUID.randomUUID().toString())                // 매번 다른 토큰이 되도록 고유값 추가
                .issuedAt(now)                                   // 발급 시각
                .expiration(new Date(now.getTime() + millis))    // 만료 시각
                .signWith(key)                                   // 서버의 비밀키로 서명 (위조 방지)
                .compact();
    }

    private String getUserId(String token, String expectedType) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)   // 서명과 만료 시간을 함께 검사
                    .getPayload();
            return expectedType.equals(claims.get(TYPE, String.class)) ? claims.getSubject() : null;
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }
}
