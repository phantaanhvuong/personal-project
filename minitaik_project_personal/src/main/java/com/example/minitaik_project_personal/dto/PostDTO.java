package com.example.minitaik_project_personal.dto;

import com.example.minitaik_project_personal.entity.Post;

import java.time.LocalDateTime;

public class PostDTO {
    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private String username;
    private String avatarUrl;

    public PostDTO(Post post) {
        this.id = post.getId();
        this.content = post.getContent();
        this.createdAt = post.getCreatedAt();
        this.username = post.getUser().getUsername();
        this.avatarUrl = post.getUser().getAvatarUrl();
    }
}

