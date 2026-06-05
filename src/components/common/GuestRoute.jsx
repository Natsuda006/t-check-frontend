import { Navigate } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';

/**
 * GuestRoute — ป้องกันคนที่ login แล้วเข้า auth pages
 *
 * ถ้า user ล็อกอินอยู่ (userInfo มีข้อมูล) → redirect ไป /
 * ถ้ายังไม่ได้ล็อกอิน → แสดง children ตามปกติ
 *
 * ใช้ isInitialized เพื่อรอ fetchProfile() ก่อน (ป้องกัน flash redirect)
 */
const GuestRoute = ({ children, redirectTo = '/' }) => {
    const userInfo = useAuthStore((s) => s.userInfo);
    const isInitialized = useAuthStore((s) => s.isInitialized);

    // ยังไม่ได้ initialize (รอ fetchProfile) → แสดงหน้าว่างก่อน ไม่ redirect
    if (!isInitialized) {
        return null;
    }

    // login แล้ว → เด้งออก
    if (userInfo) {
        return <Navigate to={redirectTo} replace />;
    }

    return children;
};

export default GuestRoute;
