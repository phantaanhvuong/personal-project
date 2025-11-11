// src/components/ProtectedRoute.jsx (Tạo tệp này nếu chưa có)

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    // Đang tải user (khởi tạo context)
    if (loading) {
        return <div className="flex items-center justify-center h-screen text-xl">Đang kiểm tra xác thực...</div>;
    }

    // Đã xác thực thì render children, ngược lại chuyển hướng về trang đăng nhập
    return isAuthenticated ? children : <Navigate to="/login" replace />;
}