// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axiosClient";
import { getToken, removeToken, saveToken } from "../api/authService";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 🧩 Khi app load, nếu có token => lấy user từ backend
    useEffect(() => {
        const token = getToken();
        if (!token) {
            setLoading(false);
            return;
        }

        api.get("/users/me")
            .then((res) => {
                setCurrentUser(res.data);
                localStorage.setItem("currentUser", JSON.stringify(res.data));
            })
            .catch(() => {
                removeToken();
                localStorage.removeItem("currentUser");
            })
            .finally(() => setLoading(false));
    }, []);

    // ✅ Dùng khi login hoặc register thành công
    const login = async (token) => {
        saveToken(token);
        const res = await api.get("/users/me");
        setCurrentUser(res.data);
        localStorage.setItem("currentUser", JSON.stringify(res.data));
    };

    const logout = () => {
        removeToken();
        localStorage.removeItem("currentUser");
        setCurrentUser(null);
    };

    const contextValue = {
        currentUser,
        setCurrentUser,
        login,
        logout,
        isAuthenticated: !!currentUser,
        loading,
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen text-xl">
                Đang tải ứng dụng...
            </div>
        );
    }

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );

}
