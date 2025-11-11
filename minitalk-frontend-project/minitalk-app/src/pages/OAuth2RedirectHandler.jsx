import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { toast } from "sonner";

export default function OAuth2RedirectHandler() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const location = useLocation();
    const handledRef = React.useRef(false);

    useEffect(() => {
        if (handledRef.current) return; // ✅ Ngăn chạy lại
        handledRef.current = true;

        const params = new URLSearchParams(location.search);
        const token = params.get("token");

        if (token) {
            login(token);
            toast.success("Đăng nhập Google thành công!");
            setTimeout(() => navigate("/", { replace: true }), 800);
        } else {
            toast.error("Không nhận được token từ server!");
            navigate("/login", { replace: true });
        }
    }, []);


    return (
        <div className="flex flex-col justify-center items-center h-screen text-lg space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <div>Đang xử lý đăng nhập Google...</div>
        </div>
    );
}
