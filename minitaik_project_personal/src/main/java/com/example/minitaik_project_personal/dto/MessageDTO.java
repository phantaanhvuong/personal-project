package com.example.minitaik_project_personal.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MessageDTO {
    private Long id;
    private Long senderId;
    private String senderName;
    private Long receiverId;
    private String receiverName;
    private String content;
    private boolean recalled;
    private LocalDateTime timestamp;
    private Long replyToId;
    private MessageDTO replyTo;


    private String fileUrl;
    private String fileName;
    private String fileType;


}
