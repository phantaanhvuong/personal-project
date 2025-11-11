import { useState } from "react";
import api from "../api/axiosClient.js";
import React from "react";
import {getAvatarUrl} from "../utils/avatarHelper.js";

export default function CreatePostForm({ currentUser, onCreated }) {
    const [content, setContent] = useState("");
    const [imageFiles, setImageFiles] = useState([]);
    const [loading, setLoading] = useState(false);

    // Chuyển File -> DataURL
    const fileToDataUrl = (file) =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim() && imageFiles.length === 0)
            return alert("Nhập nội dung hoặc chọn ảnh");

        setLoading(true);
        try {
            // 1️⃣ Chuyển tất cả file thành dataURL
            let imageUrls = [];
            if (imageFiles.length > 0) {
                imageUrls = await Promise.all(imageFiles.map(file => fileToDataUrl(file)));
            }

            // 2️⃣ Gửi lên backend
            const payload = { content, imageUrls };
            const res = await api.post("/posts", payload);
            onCreated && onCreated(res.data);

            // 3️⃣ Reset form
            setContent("");
            setImageFiles([]);
        } catch (err) {
            console.error(err);
            alert("Đăng bài thất bại");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow">
            <div className="flex gap-3">
                <img
                    src={getAvatarUrl(currentUser)}
                    alt="avatar"
                    className="w-10 h-10 rounded-full"
                />
                <textarea
                    className="flex-1 border rounded p-2 resize-none min-h-[60px]"
                    placeholder="Bạn đang nghĩ gì?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
            </div>

            {/* Preview ảnh đã chọn */}
            {imageFiles.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                    {imageFiles.map((file, idx) => (
                        <div key={idx} className="relative">
                            <img
                                src={URL.createObjectURL(file)}
                                alt=""
                                className="rounded object-cover w-full h-24"
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    setImageFiles(imageFiles.filter((_, i) => i !== idx))
                                }
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) =>
                            setImageFiles([...imageFiles, ...Array.from(e.target.files)])
                        }
                        className="hidden"
                    />
                    <span className="px-2 py-1 bg-gray-100 rounded">Thêm ảnh</span>
                </label>

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
                >
                    {loading ? "Đang đăng..." : "Đăng"}
                </button>
            </div>
        </form>
    );
}
