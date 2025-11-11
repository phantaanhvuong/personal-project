import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUserFromToken, getToken, removeToken } from "../api/authService";
import { getAvatarUrl } from "../utils/avatarHelper.js";
import { useAuth } from "../context/AuthContext.jsx";
import { HiOutlineSearch, HiOutlineHome } from "react-icons/hi";
import ChatIcon from "./ChatIcon.jsx";

export default function Navbar() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const { currentUser, logout } = useAuth();

    useEffect(() => {
        const token = getToken();
        if (token) {
            const decodedUser = getUserFromToken(token);
            setUser(decodedUser);
        }
    }, []);

    const handleLogout = () => {
        removeToken();
        setUser(null);
        navigate("/login");
    };

    // Ẩn dropdown khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <nav className="bg-white shadow-md p-3 sticky top-0 z-20">
            <div className="max-w-2xl mx-auto flex items-center justify-between">
                <Link to="/" className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-blue-600">MiniTalk</div>
                    <div className="text-sm text-gray-500  ">
                        Nơi chia sẻ & kết nối
                    </div>
                </Link>

                <div className="flex items-center gap-4">
                    <Link to="/search">
                        <HiOutlineSearch size={22} className="text-gray-600 hover:text-black cursor-pointer" />
                    </Link>
                    <button
                        onClick={() => navigate("/")}
                        className="hover:bg-gray-100 rounded-full p-2"
                    >
                        <HiOutlineHome size={22} className="text-gray-700" />
                    </button>
                    <ChatIcon />

                    {/* Dropdown Avatar */}
                    {user ? (
                        <div className="relative" ref={dropdownRef}>
                            <img
                                src={getAvatarUrl(currentUser)}
                                alt="avatar"
                                className="w-9 h-9 rounded-full cursor-pointer border"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                onMouseEnter={() => setIsDropdownOpen(true)}
                            />

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div
                                    onMouseLeave={() => setIsDropdownOpen(false)}
                                    className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                                >
                                    <button
                                        onClick={() => navigate(`/profile/${user.username}`)}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                    >
                                        👤 Trang cá nhân
                                    </button>
                                    {/*<button*/}
                                    {/*    onClick={() => navigate("/settings")}*/}
                                    {/*    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"*/}
                                    {/*>*/}
                                    {/*    ⚙️ cài đ*/}
                                    {/*</button>*/}
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50"
                                    >
                                        🚪 Đăng xuất
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <button
                                onClick={() => navigate("/login")}
                                className="px-3 py-1 rounded hover:bg-gray-100"
                            >
                                Login
                            </button>
                            <button
                                onClick={() => navigate("/register")}
                                className="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600"
                            >
                                Sign up
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
