// src/pages/Register.jsx
import React, { useState } from "react";
import api from "../api/axiosClient";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import {useAuth} from "../context/AuthContext.jsx"; // hoặc react-hot-toast nếu bạn dùng

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: "", password: "", displayName: "" });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleRegister = async () => {
        const res = await api.post("/auth/register", { username, displayName, password });
        await login(res.data.token);
        navigate("/");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.username || !form.password) {
            toast.error("Vui lòng điền username và password");
            return;
        }
        try {
            setLoading(true);
            await api.post("api/auth/register", {
                username: form.username,
                password: form.password,
                displayName: form.displayName || form.username,
            });
            toast.success("Đăng ký thành công — chuyển đến trang đăng nhập");
            navigate("/login");
        } catch (err) {
            console.error(err);
            const msg =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Đăng ký thất bại";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="w-full max-w-md bg-white p-6 rounded-lg shadow">
                <h2 className="text-2xl font-semibold mb-4 text-center">Tạo tài khoản</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm text-gray-600">Tên hiển thị</label>
                        <input
                            name="displayName"
                            value={form.displayName}
                            onChange={onChange}
                            className="w-full mt-1 px-3 py-2 border rounded"
                            placeholder="Ví dụ: Nguyễn Văn A"
                        />
                    </div>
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
                        {loading ? "Đang xử lý..." : "Đăng ký"}
                    </button>

                    <div className="text-center text-sm text-gray-600">
                        Đã có tài khoản?{" "}
                        <Link to="/login" className="text-blue-600 hover:underline">
                            Đăng nhập
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
