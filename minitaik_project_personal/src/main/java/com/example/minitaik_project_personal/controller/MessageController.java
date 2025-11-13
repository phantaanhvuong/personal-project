package com.example.minitaik_project_personal.controller;

import com.example.minitaik_project_personal.dto.MessageDTO;
import com.example.minitaik_project_personal.entity.Message;
import com.example.minitaik_project_personal.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    private MessageDTO toDTO(Message msg) {
        MessageDTO dto = new MessageDTO();
        dto.setId(msg.getId());
        dto.setSenderId(msg.getSender().getId());
        dto.setSenderName(msg.getSender().getUsername());
        dto.setReceiverId(msg.getReceiver().getId());
        dto.setReceiverName(msg.getReceiver().getUsername());
        dto.setContent(msg.getContent());
        dto.setRecalled(msg.isRecalled());
        dto.setTimestamp(msg.getCreatedAt());
        if (msg.getReplyTo() != null) {
            MessageDTO replyDto = new MessageDTO();
            replyDto.setId(msg.getReplyTo().getId());
            replyDto.setContent(msg.getReplyTo().getContent());
            dto.setReplyTo(replyDto);
        }
        dto.setFileUrl(msg.getFileUrl());
        dto.setFileName(msg.getFileName());
        dto.setFileType(msg.getFileType());
        return dto;
    }

    // Gửi tin nhắn
    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody MessageDTO dto) {
        try {
            // ✅ Kiểm tra id người gửi & người nhận
            if (dto.getSenderId() == null || dto.getReceiverId() == null) {
                return ResponseEntity.badRequest().body("senderId hoặc receiverId không được null");
            }

            Message saved = messageService.saveMessageById(
                    dto.getSenderId(),
                    dto.getReceiverId(),
                    dto.getContent(),
                    dto.getReplyToId()
            );

            MessageDTO response = toDTO(saved);

            // Gửi realtime qua WebSocket
            messagingTemplate.convertAndSendToUser(saved.getReceiver().getUsername(), "/queue/messages", response);
            messagingTemplate.convertAndSendToUser(saved.getSender().getUsername(), "/queue/messages", response);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
    @PostMapping(value = "/send", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> sendMessageWithFile(
            @RequestParam("senderId") Long senderId,
            @RequestParam("receiverId") Long receiverId,
            @RequestParam(value = "content", required = false) String content,
            @RequestParam(value = "replyToId", required = false) Long replyToId,
            @RequestParam(value = "files", required = false) MultipartFile[] files
    ) {
        try {
            List<MessageDTO> result = new ArrayList<>();

            // ✅ Nếu có nội dung text -> lưu tin nhắn text
            if (content != null && !content.isBlank()) {
                Message textMsg = messageService.saveMessageById(senderId, receiverId, content, replyToId);
                MessageDTO textDto = toDTO(textMsg);

                messagingTemplate.convertAndSendToUser(textMsg.getReceiver().getUsername(), "/queue/messages", textDto);
                messagingTemplate.convertAndSendToUser(textMsg.getSender().getUsername(), "/queue/messages", textDto);

                result.add(textDto);
            }

            // ✅ Nếu có nhiều file -> gửi từng file như tin riêng
            if (files != null && files.length > 0) {
                for (MultipartFile file : files) {
                    Message fileMsg = messageService.saveMessageByIdWithFile(senderId, receiverId, null, replyToId, file);
                    MessageDTO fileDto = toDTO(fileMsg);

                    messagingTemplate.convertAndSendToUser(fileMsg.getReceiver().getUsername(), "/queue/messages", fileDto);
                    messagingTemplate.convertAndSendToUser(fileMsg.getSender().getUsername(), "/queue/messages", fileDto);

                    result.add(fileDto);
                }
            }

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }



    // Lấy hội thoại
    @GetMapping("/{username}")
    public List<MessageDTO> getConversation(@PathVariable String username, Principal principal) {
        List<Message> list = messageService.getConversation(principal.getName(), username);
        return list.stream().map(this::toDTO).toList();
    }

    // Thu hồi tin nhắn
    @PostMapping("/{id}/recall")
    public ResponseEntity<MessageDTO> recallMessage(@PathVariable Long id, Principal principal) {
        try {
            Message recalled = messageService.recallMessage(id, principal.getName());
            MessageDTO dto = toDTO(recalled);

            messagingTemplate.convertAndSendToUser(recalled.getReceiver().getUsername(), "/queue/messages", dto);
            messagingTemplate.convertAndSendToUser(recalled.getSender().getUsername(), "/queue/messages", dto);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(null);
        }
    }

    // Hoàn tác thu hồi
    @PostMapping("/{id}/undoRecall")
    public ResponseEntity<MessageDTO> undoRecall(@PathVariable Long id, Principal principal) {
        Message restored = messageService.undoRecall(id, principal.getName());
        MessageDTO dto = toDTO(restored);

        messagingTemplate.convertAndSendToUser(restored.getReceiver().getUsername(), "/queue/messages", dto);
        messagingTemplate.convertAndSendToUser(restored.getSender().getUsername(), "/queue/messages", dto);
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/{username}/markAsRead")
    public ResponseEntity<Void> markAsRead(@PathVariable String username, Principal principal) {
        messageService.markConversationAsRead(principal.getName(), username);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{username}/unreadCount")
    public ResponseEntity<Long> getUnreadCount(@PathVariable String username, Principal principal) {
        Long count = messageService.countUnread(principal.getName(), username);
        return ResponseEntity.ok(count);
    }

}
