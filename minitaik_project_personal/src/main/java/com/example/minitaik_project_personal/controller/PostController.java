package com.example.minitaik_project_personal.controller;

import com.example.minitaik_project_personal.dto.PostRequest;
import com.example.minitaik_project_personal.dto.PostResponse;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final IUserRepository userRepository;

    // GET tất cả post → trả về List<PostResponse> thay vì List<Post>
    @GetMapping
    public List<PostResponse> getAllPosts() {
        return postService.getAllPosts();
    }

    // POST tạo post mới → trả về PostResponse
    @PostMapping

    public PostResponse createPost(@RequestBody PostRequest postRequest) {
        // THAY THẾ MOCK USER BẰNG USER THẬT
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        Post saved = postService.createPost(user, postRequest.getContent(), postRequest.getImageUrls());
        return postService.toDto(saved);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(
            @PathVariable("id") Long id
            // XÓA @RequestHeader(value = "X-User-Id", required = false) Long requesterId
    ) {
        // LẤY ID TỪ USER THẬT
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        Long requesterId = user.getId();

        postService.deletePost(id, requesterId);
        return ResponseEntity.noContent().build(); // 204
    }
    @GetMapping("/user/{userId}")
    public List<PostResponse> getPostsByUserId(@PathVariable("userId") Long userId) {
        return postService.getPostsByUserId(userId);
    }
    @GetMapping("/user/by-username/{username}")
    public List<PostResponse> getPostsByUsername(@PathVariable String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return postService.getPostsByUserId(user.getId());
    }




}

