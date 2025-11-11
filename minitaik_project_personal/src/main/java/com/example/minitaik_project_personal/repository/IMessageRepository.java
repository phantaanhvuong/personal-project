package com.example.minitaik_project_personal.repository;

import com.example.minitaik_project_personal.entity.Message;
import com.example.minitaik_project_personal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface IMessageRepository extends JpaRepository<Message,Long> {
    @Query("SELECT m FROM Message m WHERE " +
            "(m.sender = :user1 AND m.receiver = :user2) OR " +
            "(m.sender = :user2 AND m.receiver = :user1) " +
            "ORDER BY m.createdAt ASC")
    List<Message> findConversation(User user1, User user2);

    @Query("SELECT m FROM Message m WHERE m.receiver = :receiver AND m.readFlag = false")
    List<Message> findUnreadMessages(User receiver);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.receiver = :receiver AND m.sender = :sender AND m.readFlag = false")
    Long countUnreadBetween(User receiver, User sender);

    @Query("SELECT DISTINCT CASE WHEN m.sender = :user THEN m.receiver ELSE m.sender END " +
            "FROM Message m WHERE m.sender = :user OR m.receiver = :user")
    List<User> findChatPartners(User user);


}
