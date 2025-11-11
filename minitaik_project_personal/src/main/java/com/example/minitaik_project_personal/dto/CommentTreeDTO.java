package com.example.minitaik_project_personal.dto;

import com.example.minitaik_project_personal.entity.Comment;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class CommentTreeDTO {
    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private int likesCount;
    private boolean liked;

    private Long userId;
    private String username;
    private String displayName;
    private String avatarUrl;
    private Long parentId; // ✅ thêm dòng này


    private List<CommentTreeDTO> replies = new ArrayList<>();

    public static CommentTreeDTO fromEntity(Comment comment, boolean liked) {
        CommentTreeDTO dto = new CommentTreeDTO();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setLikesCount(comment.getLikeCount());
        dto.setLiked(liked);

        if (comment.getUser() != null) {
            dto.setUserId(comment.getUser().getId());
            dto.setUsername(comment.getUser().getUsername());
            dto.setDisplayName(comment.getUser().getDisplayName());
            dto.setAvatarUrl(comment.getUser().getAvatarUrl());
        }
        if (comment.getParent() != null) {
            dto.setParentId(comment.getParent().getId());
        }


        // ✅ đệ quy map replies
        if (comment.getReplies() != null) {
            dto.setReplies(
                    comment.getReplies().stream()
                            .map(reply -> fromEntity(reply, false))
                            .collect(Collectors.toCollection(ArrayList::new))
            );
        }

        return dto;
    }
}
