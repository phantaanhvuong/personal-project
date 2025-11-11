package com.example.minitaik_project_personal.security.jwt;

import com.example.minitaik_project_personal.security.service.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    // ✅ THÊM DANH SÁCH CÁC ĐƯỜNG DẪN CÔNG KHAI
    private static final List<String> PUBLIC_PATHS = Arrays.asList(
            "/api/auth",
            "/oauth2",
            "/login/oauth2",
            "/ws"
    );

    /**
     * ✅ Phương thức này quyết định liệu filter có nên chạy cho request hiện tại hay không.
     * Chúng ta sẽ trả về true cho các đường dẫn public để BỎ QUA filter.
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {


        final String requestURI = request.getRequestURI();
        return PUBLIC_PATHS.stream().anyMatch(requestURI::startsWith);

    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // ⚠️ Lưu ý: Vì đã dùng shouldNotFilter, luồng public sẽ không bao giờ đến đây.

        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String username;

        // Nếu không có header, hoặc không phải Bearer token, CHUYỂN QUA filter tiếp theo
        // (Nếu request là public, nó đã được loại trừ ở shouldNotFilter)
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        jwt = authHeader.substring(7);
        username = jwtService.extractUsername(jwt);

        // Nếu có username và chưa có xác thực trong Security Context (đã được xác thực JWT)
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            var userDetails = userDetailsService.loadUserByUsername(username);

            if (jwtService.isTokenValid(jwt, userDetails.getUsername())) {
                var authToken = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        filterChain.doFilter(request, response);
    }
}