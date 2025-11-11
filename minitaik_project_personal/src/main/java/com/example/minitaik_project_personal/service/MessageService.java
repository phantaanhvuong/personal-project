package com.example.minitaik_project_personal.service;

import com.example.minitaik_project_personal.entity.Message;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.IUserRepository;
import com.example.minitaik_project_personal.repository.IMessageRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final IMessageRepository messageRepository;
    private final IUserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final FileStorageService fileStorageService;


    public List<Message> getConversation(String username1, String username2) {
        User user1 = userRepository.findByUsername(username1)
                .orElseThrow(() -> new RuntimeException("User not found: " + username1));
        User user2 = userRepository.findByUsername(username2)
                .orElseThrow(() -> new RuntimeException("User not found: " + username2));
        return messageRepository.findConversation(user1, user2);
    }

    @Transactional
    public Message saveMessage(String senderUsername, String receiverUsername, String content, Long replyToId) {
        User sender = userRepository.findByUsername(senderUsername)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findByUsername(receiverUsername)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        Message msg = new Message();
        msg.setSender(sender);
        msg.setReceiver(receiver);
        msg.setContent(content);

        if (replyToId != null) {
            messageRepository.findById(replyToId).ifPresent(msg::setReplyTo);
        }

        return messageRepository.save(msg);
    }

    @Transactional
    public Message recallMessage(Long id, String username) {
        Message msg = messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        if (!msg.getSender().getUsername().equals(username)) {
            throw new RuntimeException("Không thể thu hồi tin nhắn của người khác!");
        }
        msg.setRecalled(true);
        msg.setContent("Tin nhắn đã được thu hồi"); // để frontend dễ hiển thị
        return msg;
    }
    @Transactional
    public Message undoRecall(Long id, String username) {
        Message msg = messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        if (!msg.getSender().getUsername().equals(username)) {
            throw new RuntimeException("Không thể hoàn tác tin nhắn của người khác!");
        }
        msg.setRecalled(false);
        msg.setContent("(Đã hoàn tác) " + msg.getContent());
        return msg;
    }


    @Transactional
    public void markConversationAsRead(String currentUsername, String otherUsername) {
        User current = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + currentUsername));
        User other = userRepository.findByUsername(otherUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + otherUsername));

        List<Message> messages = messageRepository.findConversation(other, current);
        boolean updated = false;

        for (Message m : messages) {
            if (!m.isReadFlag() && m.getReceiver().equals(current)) {
                m.setReadFlag(true);
                updated = true;
            }
        }

        if (updated) {
            messageRepository.saveAll(messages);
            // 🟢 Gửi WebSocket cho người gửi để hiển thị “Đã xem”
            messagingTemplate.convertAndSendToUser(
                    other.getUsername(),
                    "/queue/readReceipts",
                    current.getUsername()
            );
        }
    }

    public Long countUnread(String currentUsername, String otherUsername) {
        User current = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + currentUsername));
        User other = userRepository.findByUsername(otherUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + otherUsername));
        return messageRepository.countUnreadBetween(current, other);
    }


    @Transactional
    public Message saveMessageById(Long senderId, Long receiverId, String content, Long replyToId) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found: " + senderId));

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found: " + receiverId));

        Message msg = new Message();
        msg.setReadFlag(false);
        msg.setSender(sender);
        msg.setReceiver(receiver);
        msg.setContent(content);

        if (replyToId != null) {
            messageRepository.findById(replyToId).ifPresent(msg::setReplyTo);
        }

        return messageRepository.save(msg);
    }


    @Transactional
    public Message saveMessageByIdWithFile(Long senderId, Long receiverId, String content, Long replyToId, MultipartFile file) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found: " + senderId));

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found: " + receiverId));

        Message msg = new Message();
        msg.setReadFlag(false);
        msg.setSender(sender);
        msg.setReceiver(receiver);
        msg.setContent(content);

        if (replyToId != null) {
            messageRepository.findById(replyToId).ifPresent(msg::setReplyTo);
        }

        if (file != null && !file.isEmpty()) {
            String fileUrl = fileStorageService.storeFile(file, "messages");
            msg.setFileUrl(fileUrl);
            msg.setFileName(file.getOriginalFilename());
            msg.setFileType(file.getContentType());
        }

        return messageRepository.save(msg);
    }

}
