package com.example.minitaik_project_personal.dto;

import lombok.Data;

import java.util.List;

@Data
public class PostRequest {
    private String content;
    private List<String> imageUrls;
}