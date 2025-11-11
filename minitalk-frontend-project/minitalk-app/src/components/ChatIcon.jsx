import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { over } from "stompjs";
import SockJS from "sockjs-client";
import { useAuth } from "../context/AuthContext.jsx";

export default function ChatIcon() {
    const { currentUser } = useAuth();
    const [unreadCount, setUnreadCount] = useState(0);
    const stompClientRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!currentUser) return;

        const socket = new SockJS("http://localhost:8080/ws");
        const client = over(socket);
        stompClientRef.current = client;

        // ✅ Chờ connect thành công mới đăng ký listener
        client.connect({}, () => {
            console.log("✅ Connected to WebSocket");

            client.subscribe(`/user/queue/messages`, (message) => {
                const msg = JSON.parse(message.body);
                console.log("📩 New message:", msg);

                setUnreadCount((prev) => Math.min(prev + 1, 9)); // Tối đa 9+
            });
        });

        // ✅ Cleanup an toàn
        return () => {
            if (stompClientRef.current?.connected) {
                console.log("🛑 Disconnecting...");
                stompClientRef.current.disconnect(() => {
                    console.log("✅ Disconnected cleanly");
                });
            }
        };
    }, [currentUser]);

    return (
        <div className="relative cursor-pointer" onClick={() => navigate("/chat")}>
            <HiOutlineChatBubbleLeftRight
                size={26}
                className="text-gray-600 hover:text-blue-600 transition"
            />
            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </div>
    );
}
