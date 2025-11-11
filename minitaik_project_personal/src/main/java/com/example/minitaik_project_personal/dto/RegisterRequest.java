package com.example.minitaik_project_personal.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String username;
    private String password;
    private String displayName;
}
