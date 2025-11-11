package com.example.minitaik_project_personal.dto;

import com.example.minitaik_project_personal.entity.Comment;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentDTO {
    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private Long parentId;
    private int likesCount;
    private boolean liked;
    private Long userId;
    private String username;
    private String displayName;
    private String avatarUrl;

    public static CommentDTO fromEntity(Comment c, boolean liked) {
        CommentDTO dto = new CommentDTO();
        dto.setId(c.getId());
        dto.setContent(c.getContent());
        dto.setCreatedAt(c.getCreatedAt());
        dto.setParentId(c.getParent() != null ? c.getParent().getId() : null);
        dto.setLikesCount(c.getLikeCount());
        dto.setLiked(liked);
        if (c.getUser() != null) {
            dto.setUserId(c.getUser().getId());
            dto.setUsername(c.getUser().getUsername());
            dto.setDisplayName(c.getUser().getDisplayName());
            dto.setAvatarUrl(c.getUser().getAvatarUrl());
        }
        return dto;
    }
}