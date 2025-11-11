export function getAvatarUrl(user) {
    if (!user) return "/uploads/default-avatar.png";

    // Nếu backend trả về đường dẫn tuyệt đối
    if (user.avatarUrl && user.avatarUrl.startsWith("http")) {
        return user.avatarUrl;
    }

    // Nếu backend trả về đường dẫn tương đối (VD: /uploads/default-avatar.png)
    if (user.avatarUrl) {
        return `http://localhost:8080${user.avatarUrl}`;
    }

    // Nếu không có avatar thì dùng mặc định
    return "http://localhost:8080/uploads/default-avatar.png";
}
