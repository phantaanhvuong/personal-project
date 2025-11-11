import React from "react";

export default function CoverImageLightbox({ coverUrl, onClose, onReplace, onDelete }) {
    return (
        <div
            className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Nút đóng */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition z-10"
            >
                <span className="text-xl font-bold">✕</span>
            </button>

            {/* Ảnh bìa chính */}
            <div
                className="max-w-4xl max-h-[80vh] flex flex-col items-center space-y-4"
                onClick={(e) => e.stopPropagation()}
            >
                <img
                    src={coverUrl}
                    alt="Ảnh bìa"
                    className="object-contain w-full h-full rounded-lg shadow-lg"
                />

                {/* Nút hành động */}
                <div className="flex space-x-3">
                    <button
                        onClick={onReplace}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                    >
                        Thay ảnh khác
                    </button>
                    <button
                        onClick={onDelete}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold"
                    >
                        Xóa ảnh
                    </button>
                </div>
            </div>
        </div>
    );
}
