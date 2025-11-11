package com.example.minitaik_project_personal.repository;

import com.example.minitaik_project_personal.entity.Comment;
import com.example.minitaik_project_personal.entity.Post;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ICommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findAllByPostIdOrderByCreatedAtAsc(Long postId);
    int countByPost(Post post);
    void deleteByPost(Post post);
    List<Comment> findAllByPostIdAndParentIsNullOrderByCreatedAtAsc(Long postId);
    List<Comment> findAllByParentIdOrderByCreatedAtAsc(Long parentId);
    List<Comment> findByPostOrderByCreatedAtAsc(Post post);
    @EntityGraph(attributePaths = {
            "user",
            "replies",
            "replies.user",
            "replies.replies",
            "replies.replies.user"
    })
    @Query("SELECT c FROM Comment c WHERE c.post.id = :postId AND c.parent IS NULL ORDER BY c.createdAt ASC")
    List<Comment> findAllWithRepliesByPostId(@Param("postId") Long postId);

}
