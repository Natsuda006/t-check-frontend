import React, { useState, useRef } from 'react';
import { KeyRound, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Buttons';
import InputField from '../common/InputField';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { toastUtils } from '../../utils/toast-utils';
import authService from '../../services/authService';

// ─── ForgotPasswordForm ───────────────────────────────────────────────────────
const ForgotPasswordForm = () => {
    const { t } = useTranslation();
    const isSubmittingRef = useRef(false);

    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [errors, setErrors] = useState({});

    // ── Validation ─────────────────────────────────────────────────────────────
    const validate = () => {
        const newErrors = {};

        if (!email.trim()) {
            newErrors.email = t('components.forms.enterEmail', 'กรุณากรอกอีเมล');
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                newErrors.email = t('components.forms.emailInvalid', 'รูปแบบอีเมลไม่ถูกต้อง');
            }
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
            
            const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
            const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
            const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
            const useBackendMailer = import.meta.env.VITE_USE_BACKEND_MAILER === 'true';

            const isEmailJSConfigured = 
                !useBackendMailer &&
                serviceId && serviceId !== 'your_service_id' && 
                templateId && templateId !== 'your_template_id' && 
                publicKey && publicKey !== 'your_public_key';

            if (isEmailJSConfigured) {
                // ─── Flow A: ส่งตรงทาง EmailJS (Client-Side / Demo) ───
                const mockToken = Math.random().toString(36).substring(2, 15);
                const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
                const resetLink = `${appUrl}/reset-password?token=${mockToken}`;

                await emailjs.send(
                    serviceId,
                    templateId,
                    {
                        email: email.trim(),
                        link: resetLink,
                    },
                    publicKey
                );
            } else {
                // ─── Flow B: ส่งผ่าน Backend API (Production-Ready) ───
                await authService.forgotPassword(email.trim());
            }

            setIsSent(true);
            toastUtils.success(t('components.forms.sendSuccess', 'ส่งลิงก์ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว'));
        } catch (error) {
            toastUtils.error(error, t('components.forms.sendError', 'เกิดข้อผิดพลาดในการส่งอีเมล'));
            console.error('Reset Password Error:', error);
        } finally {
            setIsLoading(false);
            isSubmittingRef.current = false;
        }
    };

    // ── Success State ──────────────────────────────────────────────────────────
    if (isSent) {
        return (
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800/50 rounded-3xl shadow-2xl p-8 flex flex-col items-center w-full max-w-md transition-all duration-300 z-20">

                {/* Success Icon */}
                <div className="w-16 h-16 bg-emerald-500 dark:bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/30 flex items-center justify-center mb-5 transition-colors">
                    <CheckCircle2 size={32} strokeWidth={2} />
                </div>

                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 transition-colors text-center">
                    {t('components.forms.linkSent', 'ส่งลิงก์เรียบร้อยแล้ว!')}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-2 transition-colors text-center leading-relaxed">
                    {t('components.forms.linkSentDesc', 'เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่')}
                </p>
                <p className="text-[#4034AA] dark:text-[#8A84E2] font-semibold text-sm mb-8 break-all">
                    {email}
                </p>

                <Link
                    to="/sign-in"
                    className="flex items-center gap-2 text-sm text-[#4034AA] dark:text-[#8A84E2] hover:underline transition-colors font-medium"
                >
                    <ArrowLeft size={15} />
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
                <KeyRound size={26} strokeWidth={2} />
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1 transition-colors">
                {t('components.forms.forgotPassword', 'ลืมรหัสผ่าน')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 transition-colors text-center">
                {t('components.forms.forgotPasswordDesc', 'กรุณากรอกอีเมลที่ใช้สมัครสมาชิกเพื่อรับลิงก์ตั้งรหัสผ่านใหม่')}
            </p>

            {/* Form */}
            <form className="w-full" onSubmit={handleSubmit} noValidate>
                <InputField
                    id="forgot-email"
                    label={t('components.forms.email', 'อีเมล')}
                    icon={Mail}
                    type="email"
                    placeholder={t('components.forms.emailPlaceholder', 'กรอกอีเมลของคุณ')}
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: '' })); }}
                    error={errors.email}
                />

                {/* Submit */}
                <Button
                    id="forgot-password-submit"
                    type="submit"
                    fullWidth
                    disabled={isLoading}
                    className="bg-[#4034AA] text-white hover:bg-[#322886] mt-1 mb-4 border-none rounded-xl shadow-md shadow-[#4034AA]/25 hover:shadow-lg hover:shadow-[#4034AA]/30 hover:-translate-y-0.5 focus:outline-none transition-all duration-300"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <span className="loading loading-spinner loading-sm"></span>
                            {t('components.forms.sendingLink', 'กำลังส่งลิงก์...')}
                        </span>
                    ) : t('components.forms.submit', 'ตกลง')}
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

export default ForgotPasswordForm;
