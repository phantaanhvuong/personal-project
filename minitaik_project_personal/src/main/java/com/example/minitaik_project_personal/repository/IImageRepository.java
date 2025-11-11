package com.example.minitaik_project_personal.repository;

import com.example.minitaik_project_personal.entity.Image;
import com.example.minitaik_project_personal.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IImageRepository extends JpaRepository<Image, Long> {
    List<Image> findByPost(Post post);
    void deleteByPost(Post post);
}
