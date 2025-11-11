import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axiosClient.js";
import CommentItem from "./CommentItem.jsx";
import {getAvatarUrl} from "../utils/avatarHelper.js";
import { Link } from "react-router-dom";


export default function PostCommentModal({ post, currentUser, onClose }) {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const containerRef = useRef(null);

    useEffect(() => {
        fetchComments();
    }, [post.id]);

    // Load tất cả bình luận của post
    const fetchComments = async () => {
        try {
            const res = await api.get(`/comments/${post.id}`);
            console.log("👉 API trả về (ĐÃ NESTED):", res.data); // <--- Dữ liệu này đã là Tree

            // ✅ SỬA 1: Lưu trực tiếp kết quả (TREE) vào state
            setComments(res.data || []);
        } catch (err) {
            console.error("Lỗi tải bình luận:", err);
            setComments([]);
        }
    };

    const handleCommentDeleted = (commentId) => {
        const removeFromTree = (list) =>
            list
                .filter((c) => c.id !== commentId)
                .map((c) => ({ ...c, replies: removeFromTree(c.replies || []) }));
        setComments((prev) => removeFromTree(prev));
    };

// 🧩 Cập nhật nội dung bình luận
    const handleCommentUpdated = (updated) => {
        const updateTree = (list) =>
            list.map((c) => {
                if (c.id === updated.id) return { ...c, ...updated };
                return { ...c, replies: updateTree(c.replies || []) };
            });
        setComments((prev) => updateTree(prev));
    };

    const addComment = async () => {
        if (!newComment.trim()) return;

        console.log("🟢 Gửi bình luận gốc:", newComment);

        try {
            const payload = { content: newComment.trim() };
            const res = await api.post(`/comments/${post.id}`, payload);
            console.log("✅ Server trả về:", res.data);

            setComments((c) => [...c, res.data]);
            setNewComment("");
            setTimeout(() => {
                containerRef.current?.scrollTo({
                    top: containerRef.current.scrollHeight,
                    behavior: "smooth",
                });
            }, 100);
        } catch (err) {
            console.error("Thêm bình luận:", err);
        }
    };

    // PostCommentModal.jsx

// ...

// Thêm phản hồi
// ✅ Thêm phản hồi (reply)
    // Thêm phản hồi
    const handleReplyAdded = async (postId, parentId, payload) => {
        console.log("🟡 handleReplyAdded chạy với:", { postId, parentId, payload });
        try {
            const res = await api.post(`/comments/${postId}`, {
                ...payload,
                parentId,
            });
            console.log("✅ Server trả về reply (FLAT DTO):", res.data)
            const newReply = res.data; // Đây là CommentDTO flat

            // ✅ HÀM ĐỆ QUY TÌM VÀ CHÈN VÀO TREE
            // NewReply là CommentDTO (FLAT), nhưng nó cần được chèn vào mảng replies của parent
            const addReplyToTree = (list, parentId, reply) => {
                // Duyệt qua danh sách (list) hiện tại (có thể là danh sách gốc hoặc replies)
                return list.map((c) => {
                    // 1. Nếu tìm thấy comment cha
                    if (c.id === parentId) {
                        // Thêm reply mới vào replies của comment cha
                        const updatedReplies = [...(c.replies || []), reply];
                        return { ...c, replies: updatedReplies };
                    }

                    // 2. Nếu không phải cha, duyệt sâu hơn vào replies của nó (nếu có)
                    if (c.replies && c.replies.length > 0) {
                        const updatedReplies = addReplyToTree(c.replies, parentId, reply);
                        // Chỉ trả về object mới nếu có thay đổi bên trong
                        if (updatedReplies !== c.replies) {
                            return { ...c, replies: updatedReplies };
                        }
                    }

                    // 3. Không trùng thì trả về nguyên
                    return c;
                });
            };

            // ✅ SỬA 3: Cập nhật state bằng cách gọi hàm đệ quy trên state hiện tại (TREE)
            setComments((prev) => addReplyToTree(prev, parentId, newReply));

            // ✅ Sau khi thêm, scroll xuống cuối cùng
            setTimeout(() => {
                containerRef.current?.scrollTo({
                    top: containerRef.current.scrollHeight,
                    behavior: "smooth",
                });
            }, 200);
        } catch (error) {
            console.error("❌ Lỗi khi thêm phản hồi:", error);
        }
    };

// ...





    return (
        <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-sm z-50 flex justify-center items-center">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <Link
                        to={`/profile/${post.username}`}
                        className="flex items-center gap-3 hover:bg-gray-50 p-1 rounded-md transition"
                    >
                        <img
                            src={getAvatarUrl(post)}
                            alt="avatar"
                            className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                            <div className="font-semibold text-gray-800 hover:underline">
                                {post.displayName || post.username}
                            </div>
                            <div className="text-xs text-gray-500">
                                {new Date(post.createdAt).toLocaleString()}
                            </div>
                        </div>
                    </Link>

                    <button
                        onClick={onClose}
                        className="text-gray-600 hover:text-gray-900 p-2 rounded-full"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content + comments */}
                <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* post content */}
                    <div>
                        <p className="text-gray-800 mb-3">{post.content}</p>
                        {post.imageUrls?.length > 0 && (
                            <div className="grid grid-cols-2 gap-2">
                                {post.imageUrls.map((url, i) => (
                                    <img
                                        key={i}
                                        src={url}
                                        className="rounded-lg w-full h-48 object-cover"
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* comment list */}
                    <div>
                        {comments.length === 0 ? (
                            <p className="text-gray-500 text-sm">Chưa có bình luận nào</p>
                        ) : (
                            comments.map((c) => (
                                <CommentItem
                                    key={c.id}
                                    comment={c}
                                    currentUser={currentUser}
                                    replies={c.replies || []}
                                    onReplyAdded={handleReplyAdded}
                                    onCommentDeleted={handleCommentDeleted}  // ✅ thêm
                                    onCommentUpdated={handleCommentUpdated}
                                    isReply={false}
                                    post={post}
                                />
                            ))
                        )}
                    </div>

                </div>

                {/* Sticky input */}
                <div className="border-t bg-white p-3 sticky bottom-0">
                    <div className="flex gap-2 items-center max-w-full">
                        <input
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Viết bình luận..."
                            className="flex-1 border rounded-full px-4 py-2 text-sm outline-none"
                        />
                        <button
                            onClick={addComment}
                            className="px-4 py-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition"
                        >
                            Gửi
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
