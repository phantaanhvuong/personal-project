package com.example.minitaik_project_personal.service;

import com.example.minitaik_project_personal.entity.Like;
import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.ILikeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LikeService {
    private final ILikeRepository likeRepository;

    public boolean toggleLike(User user, Post post) {
        return likeRepository.findByUserAndPost(user, post)
                .map(like -> {
                    likeRepository.delete(like);
                    return false;
                })
                .orElseGet(() -> {
                    Like newLike = Like.builder().user(user).post(post).build();
                    likeRepository.save(newLike);
                    return true;
                });
    }
}
