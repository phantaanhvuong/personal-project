package com.example.minitaik_project_personal.security.controller;

import com.example.minitaik_project_personal.dto.*;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.security.jwt.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final IUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;


    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

        String defaultAvatarPath = "/uploads/default-avatar.png";

        User user = User.builder()
                .username(request.getUsername())
                .displayName(request.getDisplayName())
                .password(passwordEncoder.encode(request.getPassword()))
                .avatarUrl(defaultAvatarPath)
                .coverUrl(null)
                .build();

        User savedUser = userRepository.save(user); // Lấy user đã được lưu

        // Tạo claims bổ sung
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("userId", savedUser.getId()); // Thêm ID
        extraClaims.put("displayName", savedUser.getDisplayName()); // Thêm Display Name

        // Tạo token với claims bổ sung
        String token = jwtService.generateToken(extraClaims, savedUser.getUsername());
        return new AuthResponse(token);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody AuthRequest request) {
        // 1. Xác thực
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        // 2. Lấy UserDetails để lấy thông tin user
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());

        // 3. Lấy lại entity User để lấy ID và DisplayName (do UserDetails không có ID)
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found after successful login"));

        // 4. Tạo claims bổ sung
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("userId", user.getId()); // Thêm ID
        extraClaims.put("displayName", user.getDisplayName()); // Thêm Display Name

        // 5. Tạo token với claims bổ sung
        String token = jwtService.generateToken(extraClaims, user.getUsername());
        return new AuthResponse(token);
    }
}
