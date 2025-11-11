import React, { useEffect, useRef, useState } from "react";
import api from "../api/axiosClient.js";
import Navbar from "../components/Navbar.jsx";
import CreatePostForm from "../components/CreatePostForm.jsx";
import PostCard from "../components/PostCard.jsx";
import { useAuth } from "../context/AuthContext";

export default function Home() {
    const [posts, setPosts] = useState([]);
    const { currentUser } = useAuth();
    const pollingRef = useRef(null);

    const fetchPosts = async () => {
        try {
            const res = await api.get("/posts");
            const sorted = (res.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setPosts(sorted);
        } catch (err) {
            console.error("fetchPosts", err);
        }
    };

    useEffect(() => {
        if (currentUser) {
            fetchPosts();
            pollingRef.current = setInterval(fetchPosts, 5000);
        }
        return () => clearInterval(pollingRef.current);
    }, [currentUser]);

    if (!currentUser) {
        return <div className="flex items-center justify-center h-screen text-gray-600">Đang tải...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar cố định */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur border-b border-gray-200">
                <Navbar currentUser={currentUser} />
            </header>

            {/* Nội dung chính */}
            <main className="max-w-2xl mx-auto px-4 pt-20 pb-8 sm:px-6 lg:px-8">
                {/* Khung đăng bài */}
                <div className="bg-white rounded-2xl shadow-sm p-4 mb-5 border border-gray-100 hover:shadow-md transition">
                    <CreatePostForm currentUser={currentUser} onCreated={(p) => setPosts((x) => [p, ...x])} />
                </div>

                {/* Danh sách bài viết */}
                <div className="space-y-4">
                    {posts.length === 0 ? (
                        <div className="text-center text-gray-500 py-12 text-sm sm:text-base">
                            🌱 Chưa có bài viết nào — hãy là người đầu tiên chia sẻ!
                        </div>
                    ) : (
                        posts.map((post) => (
                            <div
                                key={post.id}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition"
                            >
                                <PostCard post={post} currentUser={currentUser} onUpdate={fetchPosts} />
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}
