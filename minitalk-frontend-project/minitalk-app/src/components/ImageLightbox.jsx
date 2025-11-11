import React, { useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function ImageLightbox({ images, currentIndex, onClose, onPrev, onNext }) {
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose, onPrev, onNext]);

    if (!images || images.length === 0) return null;

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[9999]">
            {/* Nút đóng */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white hover:text-gray-300 transition"
            >
                <X size={32} />
            </button>

            {/* Ảnh */}
            <img
                src={images[currentIndex]}
                alt=""
                className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-lg select-none"
            />

            {/* Nút trái */}
            {images.length > 1 && (
                <>
                    <button
                        onClick={onPrev}
                        className="absolute left-4 text-white hover:text-gray-300 transition"
                    >
                        <ChevronLeft size={48} />
                    </button>
                    <button
                        onClick={onNext}
                        className="absolute right-4 text-white hover:text-gray-300 transition"
                    >
                        <ChevronRight size={48} />
                    </button>
                </>
            )}
        </div>
    );
}
