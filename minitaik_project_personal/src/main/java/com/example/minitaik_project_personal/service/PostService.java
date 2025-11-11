package com.example.minitaik_project_personal.service;

import com.example.minitaik_project_personal.dto.PostResponse;
import com.example.minitaik_project_personal.entity.Image;
import com.example.minitaik_project_personal.entity.Post;
import com.example.minitaik_project_personal.entity.User;
import com.example.minitaik_project_personal.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {
    private final IPostRepository postRepository;
    private final IImageRepository imageRepository;
    private final ILikeRepository likeRepository;
    private final ICommentRepository commentRepository;
    private final IUserRepository userRepository;

    public List<PostResponse> getAllPosts() {
        List<Post> posts = postRepository.findAllWithUser(); // hoặc findAllWithUser nếu bạn thêm fetch join
        return posts.stream()
                .map(this::toDto)
                .toList();
    }


    /**
     * Tạo bài viết mới kèm danh sách ảnh
     * @param user người đăng
     * @param content nội dung bài viết
     * @param imageUrls danh sách URL ảnh
     * @return bài viết đã lưu
     */
    public Post createPost(User user, String content, List<String> imageUrls) {
        // 1️⃣ Tạo post
        Post post = Post.builder()
                .user(user)
                .content(content)
                .build();
        Post savedPost = postRepository.save(post);

        // 2️⃣ Tạo các ảnh liên quan
        if (imageUrls != null && !imageUrls.isEmpty()) {
            for (String url : imageUrls) {
                Image image = Image.builder()
                        .post(savedPost)
                        .imageUrl(url)
                        .build();
                imageRepository.save(image);
            }
        }

        return savedPost;
    }
    public PostResponse toDto(Post post) {
        List<String> images = imageRepository.findByPost(post)
                .stream()
                .map(Image::getImageUrl)
                .toList();

        int likesCount = likeRepository.countByPost(post);
        int commentsCount = commentRepository.countByPost(post);

        return PostResponse.builder()
                .id(post.getId())
                .content(post.getContent())
                .username(post.getUser().getUsername())
                .displayName(post.getUser().getDisplayName())
                .avatarUrl(post.getUser().getAvatarUrl())
                .createdAt(post.getCreatedAt())
                .imageUrls(images)
                .likesCount(likesCount)
                .commentsCount(commentsCount)
                .build();
    }
    @Transactional
    public void deletePost(Long postId, Long requesterId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));

        // post.getUser() có thể là LAZY — trong transaction này sẽ được fetch
        Long ownerId = post.getUser() != null ? post.getUser().getId() : null;
        if (ownerId == null || !ownerId.equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xóa bài viết này");
        }

        // Xóa phụ thuộc: images, likes, comments (nếu cần). Nếu bạn có cascade thì có thể không cần,
        // nhưng xóa thủ công giúp tránh rác DB khi chưa thiết lập cascade.
        imageRepository.deleteByPost(post);
        likeRepository.deleteByPost(post);
        commentRepository.deleteByPost(post);

        postRepository.delete(post);
    }
    public List<PostResponse> getPostsByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        List<Post> posts = postRepository.findByUserOrderByCreatedAtDesc(user);
        return posts.stream()
                .map(this::toDto) // Giả sử bạn có hàm toDto để chuyển từ Entity sang Response DTO
                .collect(Collectors.toList());
    }


    public List<PostResponse> getPostsByUserId(Long userId) {
        List<Post> posts = postRepository.findByUserId(userId);
        return posts.stream().map(this::toDto).toList();
    }
}

