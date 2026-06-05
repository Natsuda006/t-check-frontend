import api from '../utils/api';

/**
 * Auth Service — เชื่อมกับ T-Check Backend
 *
 * Backend API:
 *   POST  /api/user/signup    → สมัครสมาชิก
 *   POST  /api/user/signin    → เข้าสู่ระบบ (รับ Cookie HttpOnly)
 *   POST  /api/user/signout   → ออกจากระบบ (ล้าง Cookie)
 *   GET   /api/user/profile   → ดึงข้อมูล profile (ต้องมี Cookie)
 *   PATCH /api/user/profile   → อัปเดต username
 *
 * Auth mechanism: HttpOnly Cookie (token)
 *   - Backend set cookie หลัง signin/signup
 *   - withCredentials: true ใน axios → ส่ง cookie อัตโนมัติ
 *   - ไม่ต้องเก็บ token ใน localStorage
 */
const authService = {
    /**
     * สมัครสมาชิกใหม่
     * @param {{ username: string, email: string, password: string }} data
     * @returns {{ message, user_name, user_role, user_email }}
     */
    signUp: async ({ username, email, password }) => {
        return api.post('/api/user/signup', {
            user_name: username,
            user_email: email,
            user_password: password,
        });
    },

    /**
     * เข้าสู่ระบบ (รองรับทั้ง email และ username)
     * @param {{ identity: string, password: string }} data
     * @returns {{ message, user_name, user_role, user_email }}
     */
    signIn: async ({ identity, password }) => {
        // ตรวจสอบว่าเป็น email หรือ username
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.trim());
        return api.post('/api/user/signin', {
            ...(isEmail
                ? { user_email: identity.trim().toLowerCase() }
                : { user_name: identity.trim() }),
            user_password: password,
        });
    },

    /**
     * ออกจากระบบ
     * @returns {{ message }}
     */
    signOut: async () => {
        return api.post('/api/user/signout');
    },

    /**
     * ดึงข้อมูล profile ผู้ใช้ปัจจุบัน (ใช้ cookie อัตโนมัติ)
     * @returns {{ user: { _id, user_name, user_email, user_role, remaining_tokens } }}
     */
    getProfile: async () => {
        return api.get('/api/user/profile');
    },

    /**
     * อัปเดตข้อมูล profile (เปลี่ยน username)
     * @param {{ username: string }} data
     * @returns {{ message, user_name }}
     */
    updateProfile: async ({ username }) => {
        return api.post('/api/user/update-username', { user_name: username });
    },

    /**
     * ขอลิงก์รีเซ็ตรหัสผ่าน (ส่งอีเมล)
     * @param {string} email 
     */
    forgotPassword: async (email) => {
        return api.post('/api/user/forgot-password', { user_email: email });
    },

    /**
     * ตั้งรหัสผ่านใหม่ด้วย token
     * @param {string} token 
     * @param {string} newPassword 
     */
    resetPassword: async (token, newPassword) => {
        return api.post('/api/user/reset-password', { 
            token, 
            new_password: newPassword 
        });
    },
};

export default authService;
