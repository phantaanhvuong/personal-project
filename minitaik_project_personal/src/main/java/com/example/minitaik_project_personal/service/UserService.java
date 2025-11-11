package com.example.minitaik_project_personal.service;

import com.example.minitaik_project_personal.dto.UserResponse;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final IUserRepository userRepository;

    public UserResponse toDto(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .avatarUrl(user.getAvatarUrl())
                .coverUrl(user.getCoverUrl())
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();
    }

    // Upload file và cập nhật cover
    public UserResponse uploadCover(String username, MultipartFile file) throws IOException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Path uploadDir = Paths.get("uploads");
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }

        String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // 🔥 FIX: thêm domain localhost vào URL
        user.setCoverUrl("http://localhost:8080/uploads/" + filename);
        userRepository.save(user);

        return toDto(user);
    }


    // Cập nhật URL ảnh bìa (PUT)
    public UserResponse updateCoverUrl(String username, String newUrl) {
        if (username == null) {
            throw new IllegalArgumentException("username is null");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setCoverUrl(newUrl);
        userRepository.save(user);
        return toDto(user);
    }

    // Xóa ảnh bìa
    public UserResponse deleteCover(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setCoverUrl(null);
        userRepository.save(user);
        return toDto(user);
    }

    // trong UserService.java
    public UserResponse uploadAvatar(String username, MultipartFile file) throws IOException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Path uploadDir = Paths.get("uploads");
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }

        String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        user.setAvatarUrl("http://localhost:8080/uploads/" + filename);

        userRepository.save(user);
        return toDto(user);
    }

    public UserResponse updateAvatarUrl(String username, String newUrl) {
        if (username == null) throw new IllegalArgumentException("username is null");
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setAvatarUrl(newUrl);
        userRepository.save(user);
        return toDto(user);
    }

    public UserResponse deleteAvatar(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setAvatarUrl(null);
        userRepository.save(user);
        return toDto(user);
    }


    public List<UserResponse> searchUsers(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return userRepository.findAll().stream()
                    .map(this::toDto)
                    .collect(Collectors.toList());
        }

        return userRepository
                .findByDisplayNameContainingIgnoreCaseOrUsernameContainingIgnoreCase(keyword, keyword)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }
}
