import api from '../utils/api';

/**
 * User Service — ตรวจสอบโควต้า Token ของผู้ใช้
 */
export const userService = {
    /** ตรวจสอบ token คงเหลือ */
    checkToken: () => api.get('/api/user/check-token'),
};

export default userService;
