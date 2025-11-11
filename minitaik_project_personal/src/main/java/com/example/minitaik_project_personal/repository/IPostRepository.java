package com.example.minitaik_project_personal.repository;

import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface IPostRepository extends JpaRepository<Post,Long> {
    @Query("SELECT p FROM Post p JOIN FETCH p.user ORDER BY p.createdAt DESC")
    List<Post> findAllWithUser();
    List<Post> findByUserOrderByCreatedAtDesc(User user);

    List<Post> findByUserId(Long userId);
}
