package com.example.minitaik_project_personal.service;

import com.example.minitaik_project_personal.dto.CommentDTO;
import com.example.minitaik_project_personal.dto.CommentTreeDTO;
import com.example.minitaik_project_personal.entity.Comment;
import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.ICommentRepository;
import com.example.minitaik_project_personal.repository.IPostRepository;
import com.example.minitaik_project_personal.repository.IUserRepository;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {
    private final ICommentRepository commentRepo;
    private final IPostRepository postRepo;
    private final IUserRepository userRepo;
    public List<CommentTreeDTO> getCommentsByPost(Long postId, Long currentUserId) {
        List<Comment> roots = commentRepo.findAllWithRepliesByPostId(postId);
        return roots.stream()
                .map(this::convertToTree)
                .collect(Collectors.toList());
    }

    private CommentTreeDTO convertToTree(Comment comment) {
        CommentTreeDTO dto = new CommentTreeDTO();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setLikesCount(comment.getLikeCount());

        if (comment.getUser() != null) {
            dto.setUserId(comment.getUser().getId());
            dto.setUsername(comment.getUser().getUsername());
            dto.setDisplayName(comment.getUser().getDisplayName());
            dto.setAvatarUrl(comment.getUser().getAvatarUrl());
        }

        if (comment.getReplies() != null && !comment.getReplies().isEmpty()) {
            dto.setReplies(comment.getReplies()
                    .stream()
                    .map(this::convertToTree) // ✅ đệ quy chuyển toàn bộ reply tree
                    .collect(Collectors.toList()));
        }

        return dto;
    }



    // CommentService.java
// ...
    public CommentDTO addComment(User user, Post post, String content, Long parentId) {
        Comment parent = null;
        if (parentId != null) {
            parent = commentRepo.findById(parentId)
                    .orElseThrow(() -> new RuntimeException("Parent comment not found"));
        }

        Comment comment = Comment.builder()
                .user(user)
                .post(post)
                .content(content)
                .parent(parent)
                .build();

        Comment saved = commentRepo.save(comment);

        // ✅ THAY ĐỔI: Chuyển sang DTO và giả định chưa "liked"
        return CommentDTO.fromEntity(saved, false);
    }

    public CommentDTO likeComment(Long commentId) {
        Comment c = commentRepo.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        c.setLikeCount(c.getLikeCount() + 1);
        Comment saved = commentRepo.save(c);
        return CommentDTO.fromEntity(saved, true);
    }
    public CommentDTO toggleCommentLike(Long commentId, Long userId) {
        Comment c = commentRepo.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // **LOGIC LIKE THỰC TẾ:**
        // 1. Tìm trong CommentLikeRepo xem User đã like Comment này chưa
        // 2. Nếu đã like, xóa CommentLike, giảm likeCount, trả về false (Unliked)
        // 3. Nếu chưa like, tạo CommentLike, tăng likeCount, trả về true (Liked)

        // **TẠM THỜI (để chức năng không bị lỗi):** Chỉ tăng giảm count (nhưng sẽ bị lỗi nếu bấm nhiều lần)
        // Để làm đúng: BẠN PHẢI CÓ LOGIC LƯU TRỮ LƯỢT LIKE CỦA COMMENT

        // Nếu bạn giữ cách chỉ tăng/giảm count, bạn cần thay đổi Controller

        // Ví dụ tạm thời (sai logic):
        c.setLikeCount(c.getLikeCount() + 1);
        Comment saved = commentRepo.save(c);
        return CommentDTO.fromEntity(saved, true); // Giả định là liked
    }

//    public CommentDTO unlikeComment(Long commentId) {
//        Comment c = commentRepo.findById(commentId)
//                .orElseThrow(() -> new RuntimeException("Comment not found"));
//        if (c.getLikeCount() > 0) c.setLikeCount(c.getLikeCount() - 1);
//        Comment saved = commentRepo.save(c);
//        return CommentDTO.fromEntity(saved, false);
//    }
    public Comment updateComment(Long id, String newContent) {
        Comment comment = commentRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        comment.setContent(newContent);
        return commentRepo.save(comment);
    }

    // ✅ Xóa bình luận
    public void deleteComment(Long id) {
        if (!commentRepo.existsById(id)) {
            throw new RuntimeException("Comment not found");
        }
        commentRepo.deleteById(id);
    }


}
