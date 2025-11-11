import React, { useEffect, useState, useRef } from "react";
import SockJS from "sockjs-client";
import { over } from "stompjs";
import api from "../api/axiosClient.js";
import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getAvatarUrl } from "../utils/avatarHelper.js";
import EmojiPicker from "emoji-picker-react";
import {
    HiPhoto,
    HiPaperClip,
    HiFaceSmile,
    HiPaperAirplane,
    HiMagnifyingGlass,
    HiArrowLeft,
    HiOutlineUserGroup,
    HiXMark,
} from "react-icons/hi2";

import { BsThreeDotsVertical } from "react-icons/bs";

let stompClient = null;
const fileInputRef = React.createRef();

// 🆕 Component Modal hiển thị ảnh lớn (LightBox)
const ImageModal = ({ imageUrl, onClose }) => {
    if (!imageUrl) return null;

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-80 z-[100] flex items-center justify-center p-4 cursor-pointer"
            onClick={onClose} // Đóng khi click ra ngoài
        >
            <div
                className="relative max-w-full max-h-full"
                onClick={(e) => e.stopPropagation()} // Ngăn chặn đóng khi click vào ảnh
            >
                <img
                    src={imageUrl}
                    alt="Phóng to ảnh"
                    className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                />
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/70 rounded-full p-2 transition"
                >
                    <HiXMark className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
};


export default function ChatPage() {
    const { currentUser } = useAuth();
    const [selectedUser, setSelectedUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [conversations, setConversations] = useState({});
    const [text, setText] = useState("");
    const [replyingTo, setReplyingTo] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const messagesEndRef = useRef(null);
    const token = localStorage.getItem("jwt_token");
    const [unreadMap, setUnreadMap] = useState({});
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const inputRef = useRef(null);
    const pickerRef = useRef(null);
    const [selectedFiles, setSelectedFiles] = useState([]);
    // 🆕 State mới để quản lý ảnh được click để phóng to
    const [lightboxImage, setLightboxImage] = useState(null);


    // 🟢 Load danh sách người dùng
    useEffect(() => {
        if (currentUser) loadUsers();
    }, [currentUser]);

    // 🟢 Kết nối WebSocket
    useEffect(() => {
        if (!currentUser || stompClient) return;
        const socket = new SockJS("http://localhost:8080/ws");
        const client = over(socket);
        stompClient = client;

        client.connect({ Authorization: `Bearer ${token}` }, () => {
            console.log("✅ WebSocket connected");
            client.subscribe("/user/queue/messages", (msg) => {
                const message = JSON.parse(msg.body);
                const sender = message.senderName;
                const receiver = message.receiverName;
                const otherUser =
                    sender === currentUser.username ? receiver : sender;

                setConversations((prev) => {
                    const updated = structuredClone(prev);
                    if (!updated[otherUser]) updated[otherUser] = [];

                    const exists = updated[otherUser].some(
                        (m) => m.id === message.id
                    );

                    if (exists) {
                        // 🔧 Update tin nhắn bị recall + các tin reply tới nó
                        updated[otherUser] = updated[otherUser].map((m) => {
                            // Nếu là chính tin bị thu hồi
                            if (m.id === message.id) return message;

                            // Nếu là tin trả lời tới tin đã thu hồi
                            if (m.replyTo && m.replyTo.id === message.id) {
                                return {
                                    ...m,
                                    replyTo: message.recalled
                                        ? null
                                        : m.replyTo,
                                };
                            }

                            return m;
                        });
                    }else if (sender !== currentUser.username) {
                        updated[otherUser].push(message);

                        // 🔴 Cập nhật badge
                        setUnreadMap((prev) => ({
                            ...prev,
                            [otherUser]: (prev[otherUser] || 0) + 1,
                        }));
                    }


                    return updated;
                });
            });

            // 🆕 Nhận thông báo "Đã xem"
            client.subscribe("/user/queue/readReceipts", (msg) => {
                const readBy = msg.body;
                console.log(`✅ Tin nhắn đã được đọc bởi: ${readBy}`);
            });
        });
        loadUsers();


        return () => {
            if (stompClient?.connected) {
                stompClient.disconnect(() => console.log("🧹 Disconnected"));
                stompClient = null;
            }
        };
    }, [currentUser]);

    // 🆕 Xử lý chọn nhiều file (ảnh)
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const newFiles = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
            name: file.name,
            type: file.type
        }));

        setSelectedFiles((prev) => [...prev, ...newFiles]);
        e.target.value = ""; // reset input để chọn lại được cùng file
    };


    // 🟢 Tìm kiếm user
    const loadUsers = async () => {
        try {
            const res = await api.get(`/users/search?q=${searchTerm}`);
            const filtered = res.data.filter(
                (u) => u.username !== currentUser?.username
            );
            const usersData = await Promise.all(
                filtered.map(async (u) => {
                    try {
                        const countRes = await api.get(`/messages/${u.username}/unreadCount`);
                        return { ...u, unreadCount: countRes.data };
                    } catch {
                        return { ...u, unreadCount: 0 };
                    }
                })
            );
            setUsers(usersData);
            setUnreadMap(Object.fromEntries(usersData.map(u => [u.username, u.unreadCount])));
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        const delay = setTimeout(loadUsers, 400);
        return () => clearTimeout(delay);
    }, [searchTerm]);

    // 🟢 Chọn user để chat
    const selectUser = async (user) => {
        setSelectedUser(user);
        setSidebarOpen(false);
        setSearchTerm("");
        setUsers([]);
        setOpenMenuId(null);

        if (!conversations[user.username]) {
            try {
                const res = await api.get(`/messages/${user.username}`);
                setConversations((prev) => ({
                    ...prev,
                    [user.username]: res.data,
                }));
                // ✅ Đánh dấu là đã đọc khi mở chat
                await api.post(`/messages/${user.username}/markAsRead`);
                setUnreadMap((prev) => ({ ...prev, [user.username]: 0 }));

            } catch (err) {
                console.error("Error loading messages:", err);
            }
        }
    };
    const handleEmojiClick = (emojiData) => {
        const emoji = emojiData.emoji;
        const input = inputRef.current;
        if (!input) return;

        const start = input.selectionStart;
        const end = input.selectionEnd;

        // chèn emoji vào vị trí con trỏ
        const newText = text.substring(0, start) + emoji + text.substring(end);
        setText(newText);

        // đưa con trỏ ra sau emoji
        setTimeout(() => {
            input.focus();
            input.setSelectionRange(start + emoji.length, start + emoji.length);
        }, 0);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                pickerRef.current &&
                !pickerRef.current.contains(event.target) &&
                !event.target.closest(".emoji-toggle-btn")
            ) {
                setShowEmojiPicker(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);



    // 🟢 Gửi tin nhắn (có hoặc không có file)
    const sendMessage = async () => {
        if ((!text.trim() && selectedFiles.length === 0) || !selectedUser) return;

        try {
            const formData = new FormData();
            formData.append("senderId", currentUser.id);
            formData.append("receiverId", selectedUser.id);
            if (text.trim()) formData.append("content", text.trim());
            if (replyingTo?.id) formData.append("replyToId", replyingTo.id);

            // Gửi file đầu tiên để khớp với BE hiện tại:
            if (selectedFiles.length > 0) {
                formData.append("file", selectedFiles[0].file);
            }

            const res = await api.post("/messages/send", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            const newMessage = res.data;

            setConversations((prev) => {
                const updated = structuredClone(prev);
                if (!updated[selectedUser.username])
                    updated[selectedUser.username] = [];
                updated[selectedUser.username].push(newMessage);
                return updated;
            });

            // reset
            setText("");
            setReplyingTo(null);
            setSelectedFiles([]);
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        } catch (err) {
            console.error("Send message failed", err);
        }
    };

    // 🟢 Thu hồi tin nhắn
    const recallMessage = async (id) => {
        try {
            await api.post(`/messages/${id}/recall`);
            // Cập nhật ngay trong UI
            setConversations((prev) => {
                const updated = structuredClone(prev);
                for (const user in updated) {
                    updated[user] = updated[user].map((m) => {
                        if (m.id === id)
                            return { ...m, recalled: true, content: "Tin nhắn đã được thu hồi" };
                        if (m.replyTo && m.replyTo.id === id)
                            return { ...m, replyTo: null };
                        return m;
                    });
                }
                return updated;
            });
        } catch (err) {
            console.error("Recall failed", err);
        }
    };


    // 🟢 Hoàn tác thu hồi
    const undoRecall = async (id) => {
        try {
            await api.post(`/messages/${id}/undoRecall`);
        } catch (err) {
            console.error("Undo recall failed", err);
        }
    };

    const handleReply = (msg) => {
        setReplyingTo(msg);
        setOpenMenuId(null);
    };

    const handleRecall = (msg) => {
        if (msg.recalled) undoRecall(msg.id);
        else recallMessage(msg.id);
        setOpenMenuId(null);
    };

    const handleImageClick = (fileUrl) => {
        setLightboxImage(`http://localhost:8080${fileUrl}`);
    };

    const currentMessages = selectedUser
        ? conversations[selectedUser.username] || []
        : [];

    // 🟢 Tự động cuộn xuống khi có tin mới
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [currentMessages]);

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <Navbar />
            <div className="flex flex-1 overflow-hidden relative">
                {/* SIDEBAR */}
                <aside
                    className={`absolute md:static inset-y-0 left-0 w-3/4 sm:w-1/2 md:w-1/3 lg:w-1/4 bg-white border-r flex flex-col z-20 transform transition-transform duration-300 ${
                        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
                    }`}
                >
                    <div className="p-3 border-b flex items-center gap-2 sticky top-0 bg-white">
                        <HiMagnifyingGlass className="text-gray-500 w-5 h-5" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Tìm kiếm người dùng..."
                            className="w-full bg-gray-100 px-3 py-2 rounded-lg outline-none text-sm"
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {searchTerm && users.length === 0 ? (
                            <p className="text-gray-400 text-center mt-4 text-sm">
                                Không tìm thấy người dùng
                            </p>
                        ) : (
                            users.map((u) => (
                                <div
                                    key={u.id}
                                    className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-100 ${
                                        selectedUser?.username === u.username
                                            ? "bg-gray-200"
                                            : ""
                                    }`}
                                    onClick={() => selectUser(u)}
                                >
                                    <div className="relative">
                                        <img
                                            src={getAvatarUrl(u)}
                                            alt="avatar"
                                            className="w-10 h-10 rounded-full object-cover border"
                                        />
                                        {unreadMap[u.username] > 0 && (
                                            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border border-white"></span>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <p className="font-medium text-gray-800 text-sm">
                                            {u.displayName}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            @{u.username}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </aside>

                {/* MAIN CHAT */}
                <main className="flex-1 flex flex-col bg-gray-50">
                    {!selectedUser ? (
                        <div className="flex items-center justify-center flex-1 text-gray-400 text-sm relative">
                            <button
                                className="absolute top-4 left-4 bg-blue-500 text-white p-2 rounded-full md:hidden"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <HiOutlineUserGroup className="w-6 h-6" />
                            </button>
                            💬 Chọn một người để bắt đầu trò chuyện
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div className="p-4 border-b bg-white flex items-center gap-2 sticky top-0">
                                <button
                                    className="md:hidden text-gray-600 mr-2"
                                    onClick={() => setSelectedUser(null)}
                                >
                                    <HiArrowLeft className="w-5 h-5" />
                                </button>
                                <img
                                    src={getAvatarUrl(selectedUser)}
                                    alt="avatar"
                                    className="w-9 h-9 rounded-full border"
                                />
                                <div>
                                    <p className="font-semibold text-gray-800 text-sm">
                                        {selectedUser.displayName}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        @{selectedUser.username}
                                    </p>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {currentMessages.map((m) => {
                                    const isMine = m.senderName === currentUser.username;
                                    const senderUser = isMine
                                        ? currentUser
                                        : (selectedUser?.username === m.senderName
                                        ? selectedUser
                                        : users.find(u => u.username === m.senderName)) || { username: m.senderName };
                                    const isImageOnly = m.fileUrl && m.fileType?.startsWith("image/") && !m.content;
                                    return (
                                        <div key={m.id} className={`relative flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"}`}>
                                            {!isMine && (
                                                <img
                                                    src={getAvatarUrl(senderUser)}
                                                    alt="avatar"
                                                    className="w-8 h-8 rounded-full border object-cover"
                                                />
                                            )}

                                            <div
                                                className={`relative max-w-[70%] break-words shadow-sm ${
                                                    isMine
                                                        ? "bg-blue-500 text-white rounded-br-none"
                                                        : "bg-gray-200 text-gray-800 rounded-bl-none"
                                                }
                                                        ${
                                                    // Nếu chỉ có ảnh, loại bỏ padding và bo góc
                                                    isImageOnly
                                                        ? 'p-0 !rounded-xl overflow-hidden'
                                                        : 'px-3 py-2 rounded-2xl'
                                                }`}
                                            >
                                                {/* Tin nhắn trả lời */}
                                                {m.replyTo && !m.recalled && (
                                                    <div className={`text-xs bg-white/40 rounded px-2 py-1 mb-1 border-l-4 border-blue-400 text-gray-700 italic ${isImageOnly ? 'p-2' : ''}`}>
                                                        ↩ {m.replyTo.content || "Tin nhắn trước"}
                                                    </div>
                                                )}


                                                <div className={`${m.recalled ? "italic opacity-70" : ""}`}>
                                                    {m.recalled ? (
                                                        "Tin nhắn đã được thu hồi"
                                                    ) : (
                                                        <>
                                                            {/* HIỂN THỊ ẢNH/FILE */}
                                                            {m.fileUrl && (
                                                                <div className={`
                                                                            ${m.fileType?.startsWith("image/") && !isImageOnly ? 'mb-2' : ''} 
                                                                            ${m.content ? 'mt-1' : ''} 
                                                                            max-w-xs rounded-lg ${!isImageOnly ? 'overflow-hidden border shadow-sm' : ''}
                                                                            ${isImageOnly ? '' : ''}
                                                                        `}>
                                                                    {m.fileType?.startsWith("image/") ? (
                                                                        // 🟢 CHỈNH SỬA: Đảm bảo ảnh chiếm hết không gian khi là ảnh duy nhất
                                                                        <div
                                                                            onClick={() => handleImageClick(m.fileUrl)}
                                                                            className={`cursor-pointer block ${isImageOnly ? '' : ''}`}
                                                                            title="Click để phóng to"
                                                                        >
                                                                            <img
                                                                                src={`http://localhost:8080${m.fileUrl}`}
                                                                                alt={m.fileName}
                                                                                className={`w-full h-auto object-cover max-h-60 ${isImageOnly ? 'rounded-xl' : ''}`}
                                                                            />
                                                                        </div>
                                                                    ) : (
                                                                        // Giữ nguyên cho file
                                                                        <a
                                                                            href={`http://localhost:8080${m.fileUrl}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            title={m.fileName}
                                                                            className="block"
                                                                        >
                                                                            <div className="p-3 flex items-center gap-2 bg-white text-gray-800">
                                                                                <HiPaperClip className="w-5 h-5 text-gray-500" />
                                                                                <span className="text-sm truncate font-medium">
                                                                                            {m.fileName || "Tệp đính kèm"}
                                                                                        </span>
                                                                            </div>
                                                                        </a>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {/* Nội dung tin nhắn */}
                                                            {m.content && <p className={`whitespace-pre-wrap ${isImageOnly ? 'p-3' : ''}`}>{m.content}</p>}
                                                        </>
                                                    )}
                                                </div>



                                                {!m.recalled && (
                                                    <button
                                                        onClick={() =>
                                                            setOpenMenuId(
                                                                openMenuId ===
                                                                m.id
                                                                    ? null
                                                                    : m.id
                                                            )
                                                        }
                                                        className={`absolute top-1 ${
                                                            isMine
                                                                ? "-left-6"
                                                                : "-right-6"
                                                        }`}
                                                    >
                                                        <BsThreeDotsVertical className="text-gray-500" />
                                                    </button>
                                                )}

                                                {openMenuId === m.id && (
                                                    <div
                                                        className={`absolute z-50 min-w-[130px] bg-white border border-gray-200 shadow-lg rounded-xl overflow-hidden
      ${isMine ? "left-0 -translate-x-full" : "right-0 translate-x-full"}
      bottom-full mb-2 animate-fade-in`}
                                                    >

                                                        <button
                                                            onClick={() => handleReply(m)}
                                                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 transition"
                                                        >
                                                            💬 Trả lời
                                                        </button>
                                                        {isMine && (
                                                            <button
                                                                onClick={() => handleRecall(m)}
                                                                className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 transition"
                                                            >
                                                                🔙 {m.recalled ? "Hoàn tác thu hồi" : "Thu hồi"}
                                                            </button>
                                                        )}
                                                    </div>
                                                )}

                                            </div>

                                            {isMine && (
                                                <img
                                                    src={getAvatarUrl(
                                                        currentUser
                                                    )}
                                                    alt="avatar"
                                                    className="w-8 h-8 rounded-full border"
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Reply box */}
                            {replyingTo && (
                                <div className="bg-gray-100 p-2 border-t text-sm flex items-center justify-between">
                                    <span className="truncate">
                                        ↩ Đang trả lời: {replyingTo.content}
                                    </span>
                                    <button
                                        className="text-gray-500 hover:text-red-500"
                                        onClick={() => setReplyingTo(null)}
                                    >
                                        <HiXMark className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            {/* Input + Emoji + File Previews */}
                            <div className="p-3 border-t bg-white sticky bottom-0 relative">
                                {/* HIỂN THỊ ẢNH ĐÃ CHỌN */}
                                {selectedFiles.length > 0 && (
                                    <div className="p-2 mb-2 bg-gray-50 flex flex-wrap gap-2 rounded-lg border">
                                        {selectedFiles.map((fileData, i) => (
                                            <div key={i} className="relative w-20 h-20">
                                                {fileData.type.startsWith("image/") ? (
                                                    <img
                                                        src={fileData.preview}
                                                        alt="Preview"
                                                        className="w-full h-full object-cover rounded-lg border"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-gray-200 rounded-lg border flex flex-col items-center justify-center p-1">
                                                        <HiPaperClip className="w-6 h-6 text-gray-500" />
                                                        <p className="text-xs text-gray-600 truncate w-full text-center">{fileData.name}</p>
                                                    </div>
                                                )}

                                                <button
                                                    onClick={() =>
                                                        setSelectedFiles((prev) =>
                                                            prev.filter((_, index) => index !== i)
                                                        )
                                                    }
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-md"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex items-center gap-2">
                                    {/* Nút emoji */}
                                    <button
                                        type="button"
                                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                                        className="emoji-toggle-btn p-2 hover:bg-gray-100 rounded-full"
                                    >
                                        <HiFaceSmile className="w-5 h-5 text-yellow-500" />
                                    </button>

                                    {/* Nút chọn ảnh (file) */}
                                    <label className="p-2 hover:bg-gray-100 rounded-full cursor-pointer">
                                        <HiPhoto className="w-5 h-5 text-blue-500" />
                                        <input
                                            type="file"
                                            accept="image/*" // Chỉ chấp nhận ảnh
                                            multiple // Cho phép chọn nhiều file
                                            className="hidden"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                        />
                                    </label>

                                    {/* Emoji picker popup */}
                                    {showEmojiPicker && (
                                        <div
                                            ref={pickerRef}
                                            className="absolute bottom-full mb-2 left-2 z-50"
                                        >
                                            <EmojiPicker
                                                onEmojiClick={handleEmojiClick}
                                                autoFocusSearch={false}
                                                width={320}
                                                height={400}
                                            />
                                        </div>
                                    )}

                                    {/* Ô nhập tin nhắn */}
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={text}
                                        onChange={(e) => setText(e.target.value)}
                                        placeholder="Nhập tin nhắn..."
                                        className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                    />

                                    {/* Nút gửi */}
                                    <button
                                        onClick={sendMessage}
                                        className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition disabled:bg-gray-400"
                                        disabled={!text.trim() && selectedFiles.length === 0}
                                    >
                                        <HiPaperAirplane className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                        </>
                    )}
                </main>
            </div>

            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-40 z-10 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* 🟢 MODAL HIỂN THỊ ẢNH PHÓNG TO */}
            <ImageModal imageUrl={lightboxImage} onClose={() => setLightboxImage(null)} />
        </div>
    );
}