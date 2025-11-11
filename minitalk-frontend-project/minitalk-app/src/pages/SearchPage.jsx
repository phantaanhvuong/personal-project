import React, { useState, useEffect } from "react";
import api from "../api/axiosClient.js";
import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { HiOutlineSearch } from "react-icons/hi";
import {getAvatarUrl} from "../utils/avatarHelper.js";

export default function SearchPage() {
    const { currentUser } = useAuth();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const navigate = useNavigate();

    // Debounce search (delay 300ms)
    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            return;
        }

        const delay = setTimeout(async () => {
            try {
                const res = await api.get(`/users/search?q=${query}`);
                setResults(res.data);
            } catch (err) {
                console.error("Search error:", err);
            }
        }, 300);

        return () => clearTimeout(delay);
    }, [query]);

    return (
        <div>
            <Navbar currentUser={currentUser} />
            <main className="max-w-xl mx-auto p-4">
                {/* Ô tìm kiếm */}
                <div className="relative mb-6">
                    <HiOutlineSearch
                        size={20}
                        className="absolute left-3 top-3 text-gray-400"
                    />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm kiếm người dùng..."
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring focus:ring-blue-100"
                    />
                </div>

                {/* Danh sách kết quả */}
                <div className="bg-white rounded-lg shadow border divide-y">
                    {results.length > 0 ? (
                        results.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                                onClick={() => navigate(`/profile/${user.username}`)}
                            >
                                <img
                                    src={getAvatarUrl(user)}
                                    alt="avatar"
                                    className="w-12 h-12 rounded-full object-cover border"
                                    onError={(e) => (e.target.src = "http://localhost:8080/uploads/default-avatar.png")} // fallback an toàn
                                />

                                <div className="ml-3">
                                    <p className="font-semibold text-gray-800">{user.displayName}</p>
                                    <p className="text-gray-500 text-sm">@{user.username}</p>
                                </div>
                            </div>
                        ))
                    ) : query ? (
                        <p className="text-center text-gray-500 p-4">Không tìm thấy người dùng nào.</p>
                    ) : (
                        <p className="text-center text-gray-400 p-4">Nhập tên để tìm kiếm...</p>
                    )}
                </div>
            </main>
        </div>
    );
}
