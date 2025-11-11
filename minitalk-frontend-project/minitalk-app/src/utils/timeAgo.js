export function timeAgo(dateInput) {
    if (!dateInput) return "";
    const d = new Date(dateInput);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    const MINUTE = 60,
        HOUR = 3600,
        DAY = 86400;
    if (diff < MINUTE) return `${diff} giây trước`;
    const mins = Math.floor(diff / MINUTE);
    if (mins < 60) return `${mins} phút trước`;
    const hours = Math.floor(diff / HOUR);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(diff / DAY);
    if (days === 1) return `Hôm qua`;
    if (days < 7) return `${days} ngày trước`;
    return d.toLocaleDateString();
}