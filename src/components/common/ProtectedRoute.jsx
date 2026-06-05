import { Navigate } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';

/**
 * ProtectedRoute — ป้องกันหน้าที่ต้องล็อกอินก่อนเข้า
 *
 * ถ้า user ยังไม่ได้ล็อกอิน → redirect ไป /sign-in
 * ถ้าล็อกอินอยู่ → แสดง children ตามปกติ
 *
 * ใช้ isInitialized เพื่อรอ fetchProfile() ก่อน (ป้องกัน flash redirect)
 */
const ProtectedRoute = ({ children, redirectTo = '/sign-in' }) => {
    const userInfo = useAuthStore((s) => s.userInfo);
    const isInitialized = useAuthStore((s) => s.isInitialized);

    // ยังไม่ได้ initialize (รอ fetchProfile) → แสดงหน้าว่างก่อน ไม่ redirect
    if (!isInitialized) {
        return null;
    }

    // ยังไม่ได้ login → เด้งไปหน้า sign-in
    if (!userInfo) {
        return <Navigate to={redirectTo} replace />;
    }

    return children;
};

export default ProtectedRoute;
