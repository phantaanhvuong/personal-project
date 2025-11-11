// File: com.example.minitaik_project_personal.security.config.JwtAuthenticationEntryPoint.java - FIX LỖI

package com.example.minitaik_project_personal.security.config;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request,
                         HttpServletResponse response,
                         AuthenticationException authException)
            throws IOException, ServletException {

        // ✅ THÊM LOGIC LOẠI TRỪ: Nếu request là tới các đường dẫn OAuth2 hoặc Auth công khai,
        // TRÁNH gửi 401 vì nó có thể là lỗi giả (false-positive).
        String requestURI = request.getRequestURI();
        if (requestURI.startsWith("/oauth2/") || requestURI.startsWith("/api/auth/")) {
            // Có thể chỉ chuyển qua (pass through) hoặc trả về 403 nếu muốn chặn truy cập trực tiếp
            // Ở đây ta sẽ trả về 403 (Forbidden) thay vì 401 nếu đường dẫn được cho phép nhưng vẫn bị chặn.
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Forbidden: Access Denied to Public Path");
            return;
        }

        // Trả về mã lỗi 401 (Unauthorized) cho các yêu cầu cần xác thực nhưng thất bại.
        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized: " + authException.getMessage());
    }
}