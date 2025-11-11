import React, { useState, useEffect, useRef } from "react";
import PostCommentModal from "./PostCommentModal.jsx";
import ImageLightbox from "../components/ImageLightbox.jsx";
import api from "../api/axiosClient.js";
import { toast, Toaster } from "sonner";
import {timeAgo} from "../utils/timeAgo.js";
import {getAvatarUrl} from "../utils/avatarHelper.js";
import {useNavigate} from "react-router-dom";


export default function PostCard({ post, currentUser, onUpdate }) {
    const [likesCount, setLikesCount] = useState(post.likesCount || 0);
    const [liked, setLiked] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const menuRef = useRef(null);
    const [showCommentModal, setShowCommentModal] = useState(false);
    const navigate = useNavigate();
    const [user, setUser] = useState();

    // ✅ Kiểm tra like ban đầu
    useEffect(() => {
        const isLiked = post.likes?.some((l) => l.user?.id === currentUser?.id);
        setLiked(!!isLiked);
    }, [post, currentUser]);

    // ✅ Ẩn menu khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

// ❤️ Like bài viết
    const handleLike = async () => {
        try {
            const res = await api.post(`/likes/${post.id}`);
            if (res.data === "Liked") {
                setLiked(true);
                setLikesCount((prev) => prev + 1);
            } else {
                setLiked(false);
                setLikesCount((prev) => Math.max(prev - 1, 0));
            }
        } catch (err) {
            console.error(err);
            alert("Like thất bại");
        }
    };


    // 🗑️ Gọi API xóa bài viết
    const confirmDelete = async () => {
        try {
            await api.delete(`/posts/${post.id}`, {
                headers: { "X-User-Id": currentUser?.id },
            });
            setShowDeleteModal(false);
            setShowMenu(false);
            toast.success("Đã xóa bài viết thành công!"); // ✅ thêm dòng này
            if (onUpdate) await onUpdate();
        } catch (err) {
            console.error(err);
            toast.error("Xóa bài viết thất bại!"); // ✅ thêm dòng này
        }
    };

    // 🖼️ Render ảnh
    const renderImages = () => {
        if (!post.imageUrls || post.imageUrls.length === 0) return null;
        const count = post.imageUrls.length;

        const handleClickImage = (idx) => setLightboxIndex(idx);

        if (count === 1) {
            return (
                <img
                    src={post.imageUrls[0]}
                    alt=""
                    onClick={() => handleClickImage(0)}
                    className="mt-3 rounded-xl w-full max-h-[70vh] object-cover cursor-pointer"
                />
            );
        }

        if (count === 2) {
            return (
                <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl overflow-hidden">
                    {post.imageUrls.map((url, idx) => (
                        <img
                            key={idx}
                            src={url}
                            alt=""
                            onClick={() => handleClickImage(idx)}
                            className="w-full h-72 object-cover cursor-pointer"
                        />
                    ))}
                </div>
            );
        }

        if (count === 3) {
            return (
                <div className="mt-3 grid grid-cols-3 grid-rows-2 gap-1 rounded-xl overflow-hidden">
                    <img
                        src={post.imageUrls[0]}
                        alt=""
                        onClick={() => handleClickImage(0)}
                        className="col-span-2 row-span-2 h-96 w-full object-cover cursor-pointer"
                    />
                    {post.imageUrls.slice(1, 3).map((url, idx) => (
                        <img
                            key={idx + 1}
                            src={url}
                            alt=""
                            onClick={() => handleClickImage(idx + 1)}
                            className="h-48 w-full object-cover cursor-pointer"
                        />
                    ))}
                </div>
            );
        }

        // 4 ảnh trở lên
        return (
            <div className="mt-3 grid grid-cols-2 grid-rows-2 gap-1 rounded-xl overflow-hidden relative">
                {post.imageUrls.slice(0, 4).map((url, idx) => (
                    <div key={idx} className="relative">
                        <img
                            src={url}
                            alt=""
                            onClick={() => handleClickImage(idx)}
                            className="w-full h-64 object-cover cursor-pointer"
                        />
                        {idx === 3 && count > 4 && (
                            <div
                                onClick={() => handleClickImage(3)}
                                className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center text-white text-3xl font-bold cursor-pointer"
                            >
                                +{count - 4}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <article className="bg-white p-4 rounded shadow mb-4 relative">
            {/* Header */}
            <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <img
                        src={getAvatarUrl(post)}
                        alt="avatar"
                        className="w-10 h-10 rounded-full"
                        onClick={() => navigate(`/profile/${post.username}`)}

                    />
                    <div>
                        <div
                            className="font-semibold cursor-pointer hover:underline" // Thêm style
                            onClick={() => navigate(`/profile/${post.username}`)} // ✅ Thêm onClick
                        >
                            {post.displayName || post.username}
                        </div>
                        <div className="text-xs text-gray-500">
                            {timeAgo(post.createdAt)}
                        </div>
                    </div>
                </div>

                {/* ⋯ Menu ba chấm */}
                {currentUser?.username === post.username && (
                    <div ref={menuRef} className="relative">
                        <button
                            onClick={() => setShowMenu((prev) => !prev)}
                            className="text-gray-500 hover:bg-gray-100 rounded-full p-2 transition"
                            aria-label="Tùy chọn bài viết"
                        >
                            ⋮
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg z-50">
                                <button
                                    onClick={() => setShowDeleteModal(true)}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 hover:text-red-600"
                                >
                                    🗑️ Xóa bài viết
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </header>

            {/* Nội dung */}
            <div className="mt-3 whitespace-pre-wrap">{post.content}</div>

            {/* Ảnh */}
            <div>{renderImages()}</div>

            {/* Nút hành động */}
            <div className="mt-3 flex items-center gap-4">
                <button
                    onClick={handleLike}
                    className={`px-3 py-1 rounded ${
                        liked ? "bg-red-100 text-red-600" : "bg-gray-100"
                    }`}
                >
                    ❤️ {likesCount}
                </button>

                <button
                    onClick={() => setShowCommentModal(true)}
                    className="px-3 py-1 bg-gray-100 rounded"
                >
                    💬 {post.commentsCount || 0}
                </button>
            </div>

            {/* Comment List */}
            {showComments && <PostCommentModal postId={post.id} onCommentAdded={onUpdate} />}

            {/* Lightbox */}
            {lightboxIndex !== null && (
                <ImageLightbox
                    images={post.imageUrls}
                    currentIndex={lightboxIndex}
                    onClose={() => setLightboxIndex(null)}
                    onPrev={() =>
                        setLightboxIndex((prev) =>
                            prev === 0 ? post.imageUrls.length - 1 : prev - 1
                        )
                    }
                    onNext={() =>
                        setLightboxIndex((prev) =>
                            prev === post.imageUrls.length - 1 ? 0 : prev + 1
                        )
                    }
                />
            )}

            {/* 🧾 Modal xác nhận xóa */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-gray-100/70 backdrop-blur-sm flex items-center justify-center z-50">

                    <div className="bg-white rounded-xl shadow-lg p-6 w-80">
                        <h3 className="text-lg font-semibold mb-3 text-gray-800">
                            Xác nhận xóa bài viết
                        </h3>
                        <p className="text-sm text-gray-600 mb-5">
                            Bạn có chắc chắn muốn xóa bài viết này? Hành động này không thể hoàn tác.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition"
                            >
                                Xác nhận xóa
                            </button>
                        </div>
                    </div>
                </div>

            )}
            {showCommentModal && (
                <PostCommentModal
                    post={post}
                    currentUser={currentUser}
                    onClose={() => setShowCommentModal(false)}
                />
            )}
        </article>
    );
}
