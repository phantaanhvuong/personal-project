package com.example.minitaik_project_personal.security.jwt;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.util.function.Function;
import io.jsonwebtoken.security.Keys;


@Service
public class JwtService {
    private static final String SECRET_KEY = "NDI1ODQ3MTY0ZGNkMTg0NjkwZDBkNjA1OWE5MjQ5NGU=";
    public String generateToken(Map<String, Object> extraClaims, String username) {
        return Jwts.builder()
                .setClaims(extraClaims)
                .setSubject(username)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 24)) // 1 day
                .signWith(getSignKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String generateToken(String username) {
        return generateToken(Map.of(), username);
    }

    public boolean isTokenValid(String token, String username) {
        try {
            final String extracted = extractUsername(token);
            return (extracted.equals(username)) && !isTokenExpired(token);
        } catch (Exception e) {
            // Bắt bất kỳ lỗi nào xảy ra trong quá trình trích xuất/kiểm tra
            // và trả về false, đảm bảo Filter không thiết lập Auth.
            return false;
        }
    }
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> resolver) {
        final Claims claims = extractAllClaims(token);
        return resolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getSignKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (ExpiredJwtException e) {
            // Log lỗi token hết hạn, nhưng cho phép luồng tiếp tục
            // để JwtAuthenticationFilter có thể xử lý việc không thiết lập Authentication.
            // Tuy nhiên, đối với phương thức này, ta cần ném lại để đảm bảo luồng tiếp tục
            throw e;
        } catch (JwtException e) {
            // Lỗi chung (token bị sửa, sai key)
            // Log: "Invalid JWT signature or format: " + e.getMessage()
            throw new RuntimeException("Invalid JWT token: " + e.getMessage());
        }
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Key getSignKey() {
        byte[] keyBytes = Base64.getDecoder().decode(SECRET_KEY);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
