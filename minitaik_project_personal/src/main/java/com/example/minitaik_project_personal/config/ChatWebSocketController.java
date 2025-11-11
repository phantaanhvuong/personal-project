//package com.example.minitaik_project_personal.config;
//
//import com.example.minitaik_project_personal.entity.Message;
//import com.example.minitaik_project_personal.service.MessageService;
//import lombok.RequiredArgsConstructor;
//import org.springframework.messaging.handler.annotation.MessageMapping;
//import org.springframework.messaging.simp.SimpMessagingTemplate;
//import org.springframework.stereotype.Controller;
//
//@Controller
//@RequiredArgsConstructor
//public class ChatWebSocketController {
//
//    private final SimpMessagingTemplate messagingTemplate;
//    private final MessageService messageService;
//
//    @MessageMapping("/chat")
//    public void processMessage(Message message) {
//        // ✅ gửi tin nhắn đến người nhận
//        messagingTemplate.convertAndSendToUser(
//                message.getReceiver().getUsername(),
//                "/queue/messages",
//                message
//        );
//    }
//}