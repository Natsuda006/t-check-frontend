import React, { useState, useRef } from 'react';
import { ShieldCheck, Key, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Button } from '../common/Buttons';
import InputField from '../common/InputField';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import authService from '../../services/authService';
import { toastUtils } from '../../utils/toast-utils';

// ─── ResetPasswordForm ────────────────────────────────────────────────────────
// หมายเหตุ: token ถูกจัดการโดย ResetPasswordRoute แล้ว ไม่จำเป็นต้องดึงซ้ำที่นี่
// เมื่อ backend พร้อม → ดึง token จาก useSearchParams เพื่อส่งไปกับ API call
const ResetPasswordForm = () => {
    const { t } = useTranslation();
    const isSubmittingRef = useRef(false);

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isReset, setIsReset] = useState(false);
    const [errors, setErrors] = useState({});

    // ── Validation ────────────────────────────────────────────────────────────
    const validate = () => {
        const newErrors = {};

        if (!newPassword) {
            newErrors.newPassword = t('components.forms.fillAllFields', 'กรุณากรอกข้อมูลให้ครบ');
        } else if (newPassword.length < 6) {
            newErrors.newPassword = t('components.forms.passwordHint', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = t('components.forms.fillAllFields', 'กรุณากรอกข้อมูลให้ครบ');
        } else if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = t('components.forms.passwordMismatch', 'รหัสผ่านไม่ตรงกัน');
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // ป้องกัน double submit
        if (isSubmittingRef.current) return;
        if (!validate()) return;

        try {
            isSubmittingRef.current = true;
            setIsLoading(true);

            // ดึง token จาก URL
            const token = new URLSearchParams(window.location.search).get('token');
            
            // เรียก API จริง
            await authService.resetPassword(token, newPassword);

            setIsReset(true);
        } catch (error) {
            toastUtils.error(error, t('components.forms.resetFailed', 'ไม่สามารถตั้งรหัสผ่านใหม่ได้'));
        } finally {
            setIsLoading(false);
            isSubmittingRef.current = false;
        }
    };

    // ── Success State ──────────────────────────────────────────────────────────
    if (isReset) {
        return (
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800/50 rounded-3xl shadow-2xl p-8 flex flex-col items-center w-full max-w-md transition-all duration-300 z-20">

                {/* Success Icon */}
                <div className="w-16 h-16 bg-emerald-500 dark:bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/30 flex items-center justify-center mb-5 transition-colors">
                    <CheckCircle2 size={32} strokeWidth={2} />
                </div>

                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 transition-colors text-center">
                    {t('components.forms.resetSuccess', 'ตั้งรหัสผ่านใหม่สำเร็จ')}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 transition-colors text-center leading-relaxed">
                    {t('components.forms.resetSuccessDesc', 'รหัสผ่านของคุณถูกเปลี่ยนเรียบร้อยแล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่')}
                </p>

                <Link
                    to="/sign-in"
                    className="flex items-center gap-2 text-sm font-medium text-white bg-[#4034AA] hover:bg-[#322886] px-6 py-2.5 rounded-xl shadow-md shadow-[#4034AA]/25 hover:shadow-lg hover:shadow-[#4034AA]/30 hover:-translate-y-0.5 transition-all duration-300"
                >
                    {t('components.forms.backToLogin', 'กลับไปหน้าเข้าสู่ระบบ')}
                </Link>
            </div>
        );
    }

    // ── Form State ─────────────────────────────────────────────────────────────
    return (
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800/50 rounded-3xl shadow-2xl p-8 flex flex-col items-center w-full max-w-md transition-all duration-300 hover:shadow-indigo-500/10 dark:hover:shadow-indigo-500/5 z-20">

            {/* Icon */}
            <div className="w-14 h-14 bg-[#4034AA] dark:bg-[#5B50D6] text-white rounded-2xl shadow-lg shadow-[#4034AA]/30 flex items-center justify-center mb-4 transition-colors">
                <ShieldCheck size={26} strokeWidth={2} />
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1 transition-colors">
                {t('components.forms.resetPassword', 'ตั้งรหัสผ่านใหม่')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 transition-colors text-center">
                {t('components.forms.resetPasswordDesc', 'กรุณากรอกรหัสผ่านใหม่ของคุณ')}
            </p>

            {/* Form */}
            <form className="w-full" onSubmit={handleSubmit} noValidate>
                <InputField
                    id="reset-new-password"
                    label={t('components.forms.newPassword', 'รหัสผ่านใหม่')}
                    icon={Key}
                    type="password"
                    placeholder={t('components.forms.newPassword', 'รหัสผ่านใหม่')}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setErrors((prev) => ({ ...prev, newPassword: '' })); }}
                    error={errors.newPassword}
                />
                <InputField
                    id="reset-confirm-password"
                    label={t('components.forms.confirmPassword', 'ยืนยันรหัสผ่าน')}
                    icon={Key}
                    type="password"
                    placeholder={t('components.forms.confirmPassword', 'ยืนยันรหัสผ่าน')}
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setErrors((prev) => ({ ...prev, confirmPassword: '' })); }}
                    error={errors.confirmPassword}
                />

                {/* Submit */}
                <Button
                    id="reset-password-submit"
                    type="submit"
                    fullWidth
                    disabled={isLoading}
                    className="bg-[#4034AA] text-white hover:bg-[#322886] mt-1 mb-4 border-none rounded-xl shadow-md shadow-[#4034AA]/25 hover:shadow-lg hover:shadow-[#4034AA]/30 hover:-translate-y-0.5 focus:outline-none transition-all duration-300"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <span className="loading loading-spinner loading-sm"></span>
                            {t('common.loading', 'กำลังโหลด...')}
                        </span>
                    ) : t('components.forms.resetPasswordBtn', 'ยืนยันรหัสผ่านใหม่')}
                </Button>
            </form>

            {/* Divider */}
            <div className="w-full border-t border-gray-200 dark:border-gray-800 mb-5 transition-colors"></div>

            {/* Back to Login */}
            <Link
                to="/sign-in"
                className="flex items-center gap-2 text-sm text-[#4034AA] dark:text-[#8A84E2] hover:underline transition-colors font-medium"
            >
                <ArrowLeft size={15} />
                {t('components.forms.backToLogin', 'กลับไปหน้าเข้าสู่ระบบ')}
            </Link>
        </div>
    );
};

export default ResetPasswordForm;
