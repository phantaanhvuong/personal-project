package com.example.minitaik_project_personal.security.service;

import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.security.jwt.JwtService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final IUserRepository userRepository;
    private final JwtService jwtService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication)
            throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name"); // Lấy tên

        if (email == null) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Email not found from OAuth2 provider");
            return;
        }

        // ✅ FIX CHÍNH: TÌM HOẶC TẠO USER TRỰC TIẾP Ở ĐÂY
        User user = userRepository.findByUsername(email).orElseGet(() -> {
            // Nếu người dùng không tồn tại, tạo mới
            User newUser = User.builder()
                    .username(email)
                    .displayName(name != null ? name : email)
                    .password("") // không cần mật khẩu cho OAuth2
                    // Đặt các thuộc tính mặc định/vai trò khác
                    .build();
            return userRepository.save(newUser);
        });


        // ✅ Tạo JWT với các claims bổ sung
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("displayName", user.getDisplayName());
        claims.put("email", user.getUsername());

        String token = jwtService.generateToken(claims, user.getUsername());

        // ✅ Redirect về frontend (React + Vite)
        String redirectUri = "http://localhost:5173/oauth2/redirect?token=" +
                URLEncoder.encode(token, StandardCharsets.UTF_8.toString());

        response.sendRedirect(redirectUri);
    }
}