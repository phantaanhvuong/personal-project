// src/api/authService.js
// Lưu token vào localStorage, lấy user từ token (nếu token chứa payload)
const TOKEN_KEY = "jwt_token";

export function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
    localStorage.removeItem(TOKEN_KEY);
}

/**
 * decode JWT payload (naive, no verification) to extract user fields.
 * returns null on failure.
 */
export function decodeToken(token) {
    if (!token) return null;
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const payload = parts[1];
        // atob may throw if incorrect padding; handle safely
        const json = decodeURIComponent(
            atob(payload)
                .split("")
                .map((c) => {
                    return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
                })
                .join("")
        );
        return JSON.parse(json);
    } catch (err) {
        console.warn("decodeToken failed", err);
        return null;
    }
}

export function getUserFromToken() {
    const t = getToken();
    const payload = decodeToken(t);
    if (!payload) return null;

    // Đọc claims mới: userId, sub (username), displayName
    return {
        id: payload.userId || payload.id || null, // ưu tiên userId từ backend
        username: payload.sub || payload.username || null, // sub là username
        displayName: payload.displayName || payload.name || null, // ưu tiên displayName
    };
}