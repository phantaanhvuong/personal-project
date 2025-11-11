package com.example.minitaik_project_personal.controller;

import com.example.minitaik_project_personal.dto.UserResponse;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.security.jwt.JwtService;
import com.example.minitaik_project_personal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final IUserRepository userRepository;
    private final UserService userService;
    private final JwtService jwtService;

    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable("id") Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return userService.toDto(user);
    }
    @GetMapping("/by-username/{username}")
    public UserResponse getUserByUsername(@PathVariable("username") String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return userService.toDto(user);
    }



    // POST upload ảnh bìa mới
    @PostMapping("/{username}/cover")
    public UserResponse uploadCover(@PathVariable("username") String username,
                                    @RequestParam("file") MultipartFile file) throws IOException {
        return userService.uploadCover(username, file);
    }

    // PUT cập nhật URL ảnh bìa
    // PUT cập nhật ảnh bìa (có thể upload mới hoặc xóa nếu không gửi file)
    @PutMapping("/me/cover")
    public UserResponse updateCover(
            @RequestParam(value = "file", required = false) MultipartFile file) throws IOException {

        // Lấy username từ SecurityContext
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        if (username == null || "anonymousUser".equals(username)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated");
        }

        if (file == null || file.isEmpty()) {
            // Nếu không gửi file -> xóa ảnh bìa
            return userService.deleteCover(username);
        } else {
            // Nếu có file -> upload ảnh bìa mới
            return userService.uploadCover(username, file);
        }
    }



    // DELETE ảnh bìa
    @DeleteMapping("/me/cover")
    public UserResponse deleteCover(@RequestParam(value = "username", required = false) String username) {
        // fallback lấy username từ security nếu có
        try {
            String authName = SecurityContextHolder.getContext().getAuthentication().getName();
            if (authName != null && !"anonymousUser".equals(authName)) {
                username = authName;
            }
        } catch (Exception ignored) {}

        if (username == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username is required");
        }

        return userService.deleteCover(username);
    }

    // POST /api/users/{username}/avatar  -> upload file và lưu đường dẫn (file system)
    @PostMapping("/{username}/avatar")
    public UserResponse uploadAvatar(@PathVariable("username") String username,
                                     @RequestParam("file") MultipartFile file) throws IOException {
        return userService.uploadAvatar(username, file);
    }

    // PUT cập nhật URL avatar (ví dụ backend nhận data từ frontend)
    @PutMapping("/me/avatar")
    public UserResponse updateAvatar(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String avatarUrl = body.get("avatarUrl");

        try {
            String authName = SecurityContextHolder.getContext().getAuthentication().getName();
            if (authName != null && !"anonymousUser".equals(authName)) {
                username = authName;
            }
        } catch (Exception ex) { }

        if (username == null || avatarUrl == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username and avatarUrl are required");
        }

        return userService.updateAvatarUrl(username, avatarUrl);
    }

    // DELETE avatar
    @DeleteMapping("/me/avatar")
    public UserResponse deleteAvatar(@RequestParam(value = "username", required = false) String username) {
        try {
            String authName = SecurityContextHolder.getContext().getAuthentication().getName();
            if (authName != null && !"anonymousUser".equals(authName)) {
                username = authName;
            }
        } catch (Exception ignored) {}

        if (username == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username is required");
        }

        return userService.deleteAvatar(username);
    }
    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@RequestHeader("Authorization") String token) {
        String username = jwtService.extractUsername(token.substring(7));
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(user);
    }


    @GetMapping("/search")
    public List<UserResponse> searchUsers(@RequestParam("q") String keyword) {
        return userService.searchUsers(keyword);
    }







}
