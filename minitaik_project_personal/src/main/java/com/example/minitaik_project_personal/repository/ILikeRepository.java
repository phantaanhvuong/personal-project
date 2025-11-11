package com.example.minitaik_project_personal.repository;

import com.example.minitaik_project_personal.entity.Like;
import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ILikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByUserAndPost(User user, Post post);
    Long countByPostId(Long postId);
    int countByPost(Post post);
    void deleteByPost(Post post);
}
