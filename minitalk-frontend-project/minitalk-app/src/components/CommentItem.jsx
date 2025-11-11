import React, { useState } from "react";

import { toast, Toaster } from "sonner";
import api from "../api/axiosClient";
import {timeAgo} from "../utils/timeAgo.js"
import {getAvatarUrl} from "../utils/avatarHelper.js";
import { Link } from "react-router-dom";

// --- TÍCH HỢP HÀM timeAgo ---
// function timeAgo(dateInput) {
//     if (!dateInput) return "";
//     const d = new Date(dateInput);
//     const now = new Date();
//     const diff = Math.floor((now - d) / 1000);
//     const MINUTE = 60,
//         HOUR = 3600,
//         DAY = 86400;
//     if (diff < MINUTE) return `${diff} giây trước`;
//     const mins = Math.floor(diff / MINUTE);
//     if (mins < 60) return `${mins} phút trước`;
//     const hours = Math.floor(diff / HOUR);
//     if (hours < 24) return `${hours} giờ trước`;
//     const days = Math.floor(diff / DAY);
//     if (days === 1) return `Hôm qua`;
//     if (days < 7) return `${days} ngày trước`;
//     return d.toLocaleDateString();
// }



export default function CommentItem({
                                        comment,
                                        currentUser,
                                        onReplyAdded,
                                        onToggleLikeLocal,
                                        replies = [],
                                        isReply = false,
                                        post,
                                        onCommentDeleted,
                                        onCommentUpdated,
                                    }) {
    const [localLikes, setLocalLikes] = useState(comment?.likesCount || 0);
    const [liked, setLiked] = useState(!!comment?.liked);
    const [showReplyBox, setShowReplyBox] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [showAllReplies, setShowAllReplies] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false); // 🔥 modal xác nhận xóa
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment?.content || "");

    if (!comment) return null;

    const postId = post?.id;
    const visibleReplies = showAllReplies ? replies : [];

    // 🟦 Toggle like
    const toggleLike = async () => {
        try {
            const res = await api.post(`/comments/${comment.id}/like`);
            const likedNow = res.data?.liked ?? !liked;
            const likesCount =
                res.data?.likesCount ??
                (likedNow ? localLikes + 1 : Math.max(localLikes - 1, 0));
            setLiked(likedNow);
            setLocalLikes(likesCount);
            onToggleLikeLocal?.(comment.id, likedNow);
        } catch (err) {
            console.error("toggle comment like", err);
        }
    };

    // 🟧 Thêm phản hồi
    const submitReply = async () => {
        const text = replyText.trim();
        if (!text) return;
        try {
            const payload = { content: text, parentId: comment.id };
            await onReplyAdded?.(postId, comment.id, payload);
            setReplyText("");
            setShowReplyBox(false);
        } catch (err) {
            console.error("Reply failed", err);
        }
    };

    // 🟥 Modal xoá
    const handleDelete = async () => {
        setIsDeleting(false);
        try {
            await api.delete(`/comments/${comment.id}`);
            onCommentDeleted?.(comment.id);
            toast.success("Đã xoá bình luận thành công!");
        } catch (err) {
            toast.error("Lỗi khi xoá bình luận!");
            console.error("Delete failed", err);
        }
    };

    const isOwner = currentUser?.id === comment?.userId;

    return (
        <div className={`py-2 ${isReply ? "pl-10" : ""}`}>
            <div className="flex gap-3">
                <Link to={`/profile/${comment.username}`}>
                    <img src={getAvatarUrl(comment)} className="w-8 h-8 rounded-full" />
                </Link>


                <div className="flex-1">
                    {/* Nội dung */}
                    <div className="bg-gray-100 rounded-xl p-2 max-w-fit inline-block">
                        <div className="font-medium text-sm">
                            {comment.displayName || comment.username}
                        </div>
                        {isEditing ? (
                            <div className="mt-1">
                <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="border rounded-md w-full p-1 text-sm"
                />
                                <div className="flex gap-2 mt-1">
                                    <button
                                        onClick={async () => {
                                            const newText = editText.trim();
                                            if (!newText) return;
                                            try {
                                                const res = await api.put(`/comments/${comment.id}`, {
                                                    content: newText,
                                                });
                                                onCommentUpdated?.(res.data);
                                                setIsEditing(false);
                                                toast.success("Đã cập nhật bình luận!");
                                            } catch (err) {
                                                toast.error("Lỗi khi cập nhật!");
                                                console.error(err);
                                            }
                                        }}
                                        className="px-2 py-1 text-xs bg-blue-500 text-white rounded"
                                    >
                                        Lưu
                                    </button>
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="px-2 py-1 text-xs bg-gray-300 rounded"
                                    >
                                        Hủy
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-sm text-gray-800 whitespace-pre-wrap">
                                {comment.content}
                            </div>
                        )}
                    </div>

                    {/* Hành động */}
                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-3">
                        <span>{timeAgo(comment.createdAt)}</span>
                        <button
                            onClick={toggleLike}
                            className={`text-xs ${
                                liked ? "text-red-500 font-semibold" : "text-gray-500"
                            }`}
                        >
                            Thích {localLikes > 0 ? `· ${localLikes}` : ""}
                        </button>
                        <button
                            onClick={() => setShowReplyBox((s) => !s)}
                            className="text-xs text-gray-500 hover:underline"
                        >
                            Trả lời
                        </button>
                        {isOwner && !isEditing && (
                            <>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="text-xs text-gray-500 hover:underline"
                                >
                                    Sửa
                                </button>
                                <button
                                    onClick={() => setIsDeleting(true)}
                                    className="text-xs text-red-500 hover:underline"
                                >
                                    Xóa
                                </button>
                            </>
                        )}
                    </div>

                    {/* Ô nhập trả lời */}
                    {showReplyBox && (
                        <div className="mt-2 flex gap-2">
                            <input
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={`Trả lời ${comment.displayName || comment.username}...`}
                                className="flex-1 rounded-full border px-4 py-2 text-sm outline-none"
                            />
                            <button
                                onClick={submitReply}
                                className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm"
                            >
                                Gửi
                            </button>
                        </div>
                    )}

                    {/* Replies */}
                    {replies.length > 0 && (
                        <div className="mt-2 space-y-2">
                            {visibleReplies.map((r) => (
                                <CommentItem
                                    key={r.id}
                                    comment={r}
                                    currentUser={currentUser}
                                    onReplyAdded={onReplyAdded}
                                    onToggleLikeLocal={onToggleLikeLocal}
                                    replies={r.replies || []}
                                    onCommentDeleted={onCommentDeleted}
                                    onCommentUpdated={onCommentUpdated}
                                    isReply={true}
                                    post={post}
                                />
                            ))}
                            {replies.length > 0 && !showAllReplies && (
                                <button
                                    onClick={() => setShowAllReplies(true)}
                                    className="text-sm text-gray-500 ml-10 hover:underline"
                                >
                                    Xem tất cả phản hồi ({replies.length})
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* 🔥 MODAL XÁC NHẬN XOÁ */}
            {isDeleting && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full text-center">
                        <h3 className="text-lg font-semibold mb-4">
                            Xóa bình luận này?
                        </h3>
                        <p className="text-gray-500 mb-6 text-sm">
                            Hành động này không thể hoàn tác.
                        </p>
                        <div className="flex justify-center gap-3">
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-red-500 text-white rounded-md"
                            >
                                Xóa
                            </button>
                            <button
                                onClick={() => setIsDeleting(false)}
                                className="px-4 py-2 bg-gray-200 rounded-md"
                            >
                                Hủy
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
