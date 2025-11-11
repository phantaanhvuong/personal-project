import { useEffect, useState, useRef, useCallback } from "react";
import React from "react";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { toast } from "sonner";
import PostCard from "../components/PostCard.jsx";
import CreatePostForm from "../components/CreatePostForm.jsx";
import { getAvatarUrl } from "../utils/avatarHelper.js";
import { useParams } from "react-router-dom";
import { HiOutlineDotsVertical, HiX } from "react-icons/hi";

const DEFAULT_COVER = "https://placehold.co/800x300?text=No+Cover";

export default function Profile() {
    const { currentUser } = useAuth();
    const { username } = useParams();

    const [userProfile, setUserProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [lightboxUrl, setLightboxUrl] = useState(null);
    const [lightboxType, setLightboxType] = useState(null); // 'avatar' | 'cover'
    const [showMenu, setShowMenu] = useState(false);

    const fileInputRef = useRef(null);
    const avatarInputRef = useRef(null);

    const isCurrentUser =
        userProfile && currentUser?.username === userProfile.username;

    const fetchUserProfile = useCallback(async () => {
        if (!username) return;
        try {
            const res = await api.get(`/users/by-username/${username}`);
            setUserProfile(res.data);
        } catch (err) {
            console.error("Error fetching user profile:", err);
            toast.error("Không thể tải thông tin người dùng.");
        }
    }, [username]);

    const fetchUserPosts = useCallback(async () => {
        if (!username) return;
        try {
            const res = await api.get(`/posts/user/by-username/${username}`);
            setPosts(res.data || []);
        } catch (err) {
            console.error("Error fetching user posts:", err);
            toast.error("Không thể tải bài viết của người dùng.");
        }
    }, [username]);

    useEffect(() => {
        fetchUserProfile();
        fetchUserPosts();
    }, [fetchUserProfile, fetchUserPosts]);

    const handleAvatarFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append("file", file);
        try {
            toast.loading("Đang tải lên avatar...");
            const uploadRes = await api.post(
                `/users/${currentUser.username}/avatar`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );
            toast.dismiss();
            setUserProfile(uploadRes.data);
            toast.success("Avatar đã được cập nhật!");
        } catch {
            toast.dismiss();
            toast.error("Tải avatar thất bại.");
        } finally {
            event.target.value = null;
        }
    };

    const handleDeleteAvatar = async () => {
        try {
            await api.delete(`/users/me/avatar`);
            toast.success("Đã xóa avatar.");
            setUserProfile((prev) => ({ ...prev, avatarUrl: null }));
            setShowMenu(false);
            setLightboxUrl(null);
        } catch {
            toast.error("Không thể xóa avatar.");
        }
    };

    const handleCoverChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            toast.loading("Đang tải ảnh bìa...");

            // 🔥 Gọi đúng endpoint backend có sẵn
            const uploadRes = await api.post(
                `/users/${currentUser.username}/cover`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            toast.dismiss();
            setUserProfile(uploadRes.data);
            toast.success("Ảnh bìa đã được cập nhật!");


        } catch (err) {
            toast.dismiss();
            toast.error("Tải lên ảnh bìa thất bại.");
        } finally {
            event.target.value = null;
        }
    };


    const handleDeleteCover = async () => {
        try {
            await api.delete(`/users/me/cover`);
            setUserProfile((prev) => ({ ...prev, coverUrl: null }));
            toast.success("Đã xóa ảnh bìa.");
            setShowMenu(false);
            setLightboxUrl(null);
        } catch {
            toast.error("Không thể xóa ảnh bìa.");
        }
    };

    if (!userProfile) {
        return (
            <div>
                <Navbar currentUser={currentUser} />
                <main className="max-w-2xl mx-auto p-4">Đang tải hồ sơ...</main>
            </div>
        );
    }

    return (
        <div>
            <Navbar currentUser={currentUser} />
            <main className="max-w-2xl mx-auto p-4">
                {/* COVER */}
                <div className="rounded-xl shadow mb-6 overflow-hidden bg-white border border-gray-100">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleCoverChange}
                        style={{ display: "none" }}
                        accept="image/*"
                    />
                    <div
                        className="relative w-full h-64 group cursor-pointer"
                        onClick={() => {
                            if (userProfile.coverUrl) {
                                setLightboxType("cover");
                                setLightboxUrl(userProfile.coverUrl);
                            } else if (isCurrentUser) {
                                // Nếu là người dùng hiện tại và chưa có ảnh bìa
                                setLightboxType("cover");
                                setLightboxUrl(DEFAULT_COVER);
                            }
                        }}
                    >
                        {userProfile.coverUrl ? (
                            <img
                                src={userProfile.coverUrl}
                                alt="Ảnh bìa"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-300" />
                        )}
                    </div>


                    {/* AVATAR + INFO */}
                    <div className="flex flex-col items-center relative -mt-16 pb-6">
                        <input
                            type="file"
                            ref={avatarInputRef}
                            onChange={handleAvatarFileChange}
                            style={{ display: "none" }}
                            accept="image/*"
                        />
                        <img
                            src={getAvatarUrl(userProfile)}
                            alt="avatar"
                            className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-md mb-2 cursor-pointer"
                            onClick={() => {
                                setLightboxType("avatar");
                                setLightboxUrl(getAvatarUrl(userProfile));
                            }}
                        />
                        <h2 className="mt-3 text-2xl font-bold text-gray-900">
                            {userProfile.displayName || userProfile.username}
                        </h2>
                        <p className="text-sm text-gray-500">@{userProfile.username}</p>
                    </div>
                </div>

                {/* CREATE POST */}
                {isCurrentUser && (
                    <div className="bg-white rounded-2xl shadow-sm p-4 mb-5 border border-gray-100">
                        <CreatePostForm
                            currentUser={currentUser}
                            onCreated={(p) => setPosts((x) => [p, ...x])}
                        />
                    </div>
                )}

                {/* POSTS */}
                <h3 className="text-xl font-bold mb-4 border-b pb-2 text-gray-700">
                    Bài viết của {userProfile.displayName || userProfile.username}
                </h3>
                <div className="mt-4 space-y-4">
                    {posts.length > 0 ? (
                        posts.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                currentUser={currentUser}
                                onUpdate={fetchUserPosts}
                                onDelete={() =>
                                    setPosts((prev) =>
                                        prev.filter((p) => p.id !== post.id)
                                    )
                                }
                            />
                        ))
                    ) : (
                        <p className="text-center text-gray-500">
                            Chưa có bài viết nào.
                        </p>
                    )}
                </div>
            </main>

            {/* LIGHTBOX (cho avatar hoặc cover) */}
            {lightboxUrl && (
                <div
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
                    onClick={() => {
                        setLightboxUrl(null);
                        setShowMenu(false);
                    }}
                >
                    <div
                        className="relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={lightboxUrl}
                            alt="preview"
                            className="max-h-[80vh] max-w-[90vw] rounded-lg shadow-lg"
                        />

                        {/* Nút đóng */}
                        <button
                            className="absolute -top-4 -right-4 bg-gray-800 text-white rounded-full p-2 hover:bg-gray-700"
                            onClick={() => {
                                setLightboxUrl(null);
                                setShowMenu(false);
                            }}
                        >
                            <HiX size={20} />
                        </button>

                        {/* Menu chỉnh sửa (chỉ chủ sở hữu) */}
                        {isCurrentUser && (
                            <div className="absolute top-2 right-2">
                                <button
                                    className="bg-gray-800/70 hover:bg-gray-700 text-white p-2 rounded-full"
                                    onClick={() => setShowMenu((s) => !s)}
                                >
                                    <HiOutlineDotsVertical size={18} />
                                </button>

                                {showMenu && (
                                    <div className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-lg border border-gray-100 z-50">
                                        {lightboxType === "avatar" ? (
                                            <>
                                                <button
                                                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                                    onClick={() => {
                                                        setShowMenu(false);
                                                        avatarInputRef.current.click();
                                                    }}
                                                >
                                                    Thay đổi avatar
                                                </button>
                                                <button
                                                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                                    onClick={handleDeleteAvatar}
                                                >
                                                    Xóa avatar
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                                    onClick={() => {
                                                        setShowMenu(false);
                                                        fileInputRef.current.click();
                                                    }}
                                                >
                                                    Thay đổi ảnh bìa
                                                </button>
                                                <button
                                                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                                    onClick={handleDeleteCover}
                                                >
                                                    Xóa ảnh bìa
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
