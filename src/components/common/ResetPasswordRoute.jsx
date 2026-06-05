import { useSearchParams, Navigate } from 'react-router-dom';

/**
 * ResetPasswordRoute — Guard สำหรับหน้า /reset-password
 *
 * หน้านี้จะเปิดได้ก็ต่อเมื่อ URL มี ?token= ต่อท้าย
 * ซึ่ง backend จะแนบมากับลิงก์ในอีเมลยืนยัน เช่น:
 *   /reset-password?token=abc123xyz
 *
 * ถ้าไม่มี token → redirect กลับไปหน้า /forgot-password
 */
const ResetPasswordRoute = ({ children }) => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    if (!token || !token.trim()) {
        return <Navigate to="/forgot-password" replace />;
    }

    return children;
};

export default ResetPasswordRoute;
