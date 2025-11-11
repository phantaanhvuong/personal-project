package com.example.minitaik_project_personal.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PostResponse {
    private Long id;
    private String content;
    private String username;
    private String displayName;
    private String avatarUrl;
    private LocalDateTime createdAt;
    private List<String> imageUrls; // danh sách URL ảnh
    private int likesCount;
    private int commentsCount;
}
