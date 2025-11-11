package com.example.minitaik_project_personal.controller;

import com.example.minitaik_project_personal.dto.CommentDTO;
import com.example.minitaik_project_personal.dto.CommentTreeDTO;
import com.example.minitaik_project_personal.entity.Comment;
import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IPostRepository;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.service.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class CommentController {

    private final CommentService commentService;
    private final IPostRepository postRepository;
    private final IUserRepository userRepository;

    // 🧠 Lấy tất cả bình luận theo post
    @GetMapping("/{postId}")
    public List<CommentTreeDTO> getComments(@PathVariable Long postId) {
        // Cố gắng lấy userId nếu đã đăng nhập (không cần thiết phải đăng nhập để xem comment)
        Long currentUserId = null;
        if (SecurityContextHolder.getContext().getAuthentication().isAuthenticated() &&
                !"anonymousUser".equals(SecurityContextHolder.getContext().getAuthentication().getName())) {

            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            currentUserId = userRepository.findByUsername(username).map(User::getId).orElse(null);
        }

        return commentService.getCommentsByPost(postId, currentUserId);
    }


    // 📝 Tạo bình luận hoặc trả lời
    @PostMapping("/{postId}")
    public CommentDTO addComment(@PathVariable Long postId, @RequestBody Map<String, Object> payload) {
        String content = (String) payload.get("content");
        Long parentId = payload.get("parentId") != null ? ((Number) payload.get("parentId")).longValue() : null;

        // LẤY USER THẬT TỪ SECURITY CONTEXT
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found or unauthenticated"));

        Post post = postRepository.findById(postId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));

        return commentService.addComment(user, post, content, parentId);
    }




    // ❤️ Like bình luận
//    @PostMapping("/{commentId}/like")
//    public CommentDTO like(@PathVariable Long commentId) {
//        return commentService.likeComment(commentId);
//    }
    @PostMapping("/{commentId}/like")
    public CommentDTO toggleLikeComment(@PathVariable Long commentId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        // SỬA HÀM SERVICE TẠI ĐÂY
        return commentService.toggleCommentLike(commentId, user.getId());
    }


//    // 💔 Bỏ like bình luận
//    @PostMapping("/{commentId}/unlike")
//    public CommentDTO unlike(@PathVariable Long commentId) {
//        return commentService.unlikeComment(commentId);
//    }

    @PutMapping("/{id}")
    public ResponseEntity<Comment> updateComment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String content = body.get("content");
        Comment updated = commentService.updateComment(id, content);
        return ResponseEntity.ok(updated);
    }

    // ✅ Xóa bình luận
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteComment(@PathVariable Long id) {
        commentService.deleteComment(id);
        return ResponseEntity.noContent().build();
    }
}
