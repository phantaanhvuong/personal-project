// src/pages/Login.jsx
import React, { useState } from "react";
import api from "../api/axiosClient";
import { saveToken, decodeToken, getUserFromToken } from "../api/authService";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { FaGoogle } from 'react-icons/fa';

export default function Login() {
    const GOOGLE_AUTH_URL = "http://localhost:8080/oauth2/authorization/google";

    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ username: "", password: "" });
    const [loading, setLoading] = useState(false);

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleGoogleLogin = () => {
        // Chuyển hướng trình duyệt đến URL OAuth2 của Spring Boot
        window.location.href = GOOGLE_AUTH_URL;
    };
    const handleLogin = async () => {
        const res = await api.post("/auth/login", { username, password });
        await login(res.data.token); // ✅ Lấy thông tin user thật
        navigate("/");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.username || !form.password) {
            toast.error("Vui lòng nhập username và password");
            return;
        }
        try {
            setLoading(true);
            const res = await api.post("auth/login", { // Sửa lại endpoint nếu cần: api.baseURL đã là /api, nên chỉ cần auth/login
                username: form.username,
                password: form.password,
            });
            const token = res?.data?.token;
            if (!token) {
                toast.error("Server không trả token");
                return;
            }

            login(token); // <--- SỬ DỤNG HÀM LOGIN TỪ CONTEXT
            toast.success("Đăng nhập thành công!");
            navigate("/");
        } catch (err) {
            console.error(err);
            const msg =
                err?.response?.data?.message || err?.response?.data || "Đăng nhập thất bại";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="w-full max-w-md bg-white p-6 rounded-lg shadow">
                <h2 className="text-2xl font-semibold mb-4 text-center">Đăng nhập</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm text-gray-600">Tên đăng nhập</label>
                        <input
                            name="username"
                            value={form.username}
                            onChange={onChange}
                            className="w-full mt-1 px-3 py-2 border rounded"
                            placeholder="username"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-600">Mật khẩu</label>
                        <input
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={onChange}
                            className="w-full mt-1 px-3 py-2 border rounded"
                            placeholder="password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                    </button>

                    <div className="text-center text-sm text-gray-600">
                        Chưa có tài khoản?{" "}
                        <Link to="/register" className="text-blue-600 hover:underline">
                            Đăng ký
                        </Link>
                    </div>
                </form>
                <div className="text-center my-4">
                    <span className="text-gray-500">HOẶC</span>
                </div>

                {/* Nút Đăng nhập bằng Google */}
                <button
                    onClick={handleGoogleLogin}
                    className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition"
                >
                    <FaGoogle className="mr-2 text-xl text-red-500" />
                    Đăng nhập bằng Google
                </button>
            </div>
        </div>
    );
}
