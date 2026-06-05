import axios from 'axios';

/**
 * Axios instance สำหรับ T-Check Backend
 *
 * สำคัญ:
 * - withCredentials: true → ส่ง HttpOnly Cookie ทุก request อัตโนมัติ
 * - Backend ใช้ JWT ใน cookie (ไม่ใช่ Authorization header)
 * - CORS: Backend อนุญาต http://localhost:5173 แล้ว
 */
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000',
    withCredentials: true, // ส่ง cookie ทุก request
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

// ── Response Interceptor ────────────────────────────────────────────────────
// Unwrap response.data อัตโนมัติ
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        // ส่ง error กลับไป ให้ caller จัดการเอง
        return Promise.reject(error);
    }
);

export default api;
