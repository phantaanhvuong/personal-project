package com.example.minitaik_project_personal.controller;

import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IPostRepository;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.service.LikeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/likes")
@RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;
    private final IPostRepository postRepository;
    private final IUserRepository userRepository;

    @PostMapping("/{postId}")
    public String toggleLike(@PathVariable Long postId) {
        // LẤY USER THẬT TỪ SECURITY CONTEXT
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName(); // Lấy username từ Principal

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found or unauthenticated"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));

        // DÙNG USER THẬT
        boolean liked = likeService.toggleLike(user, post);
        return liked ? "Liked" : "Unliked";
    }
}
