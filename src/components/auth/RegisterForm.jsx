import React, { useState, useRef } from 'react';
import { UserPlus, User, Mail, Key } from 'lucide-react';
import { Button } from '../common/Buttons';
import InputField from '../common/InputField';
import { useTranslation } from 'react-i18next';
import { toastUtils } from '../../utils/toast-utils';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';
import GoogleAuthButton from './GoogleAuthButton';

// ─── RegisterForm ─────────────────────────────────────────────────────────────
const RegisterForm = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { signUp } = useAuthStore();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isSubmittingRef = useRef(false);

    // ── Validation ───────────────────────────────────────────────
    const validate = () => {
        if (!username.trim() || !email.trim() || !password || !confirmPassword) {
            toastUtils.error(t('components.forms.fillAllFields'));
            return false;
        }
        const usernameRegex = /^[a-zA-Z0-9_]+$/;
        if (!usernameRegex.test(username.trim())) {
            toastUtils.error(t('components.forms.usernameInvalid'));
            return false;
        }
        if (username.trim().length < 3) {
            toastUtils.error(t('profile.update.minUsernameLength'));
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            toastUtils.error(t('components.forms.emailInvalid'));
            return false;
        }
        if (password.length < 6) {
            toastUtils.error(t('components.forms.passwordInvalid'));
            return false;
        }
        if (password !== confirmPassword) {
            toastUtils.error(t('components.forms.passwordMismatch'));
            return false;
        }
        return true;
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        // ป้องกัน double submit
        if (isSubmittingRef.current) return;
        if (!validate()) return;

        try {
            isSubmittingRef.current = true;
            setIsLoading(true);
            await signUp({
                username: username.trim(),
                email: email.trim(),
                password,
            });
            toastUtils.success(t('components.forms.registerSuccess'));
            navigate('/');
        } catch (error) {
            toastUtils.error(error, t('components.forms.registerFailed'));
        } finally {
            setIsLoading(false);
            isSubmittingRef.current = false;
        }
    };

    return (
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800/50 rounded-3xl shadow-2xl p-8 flex flex-col items-center w-full max-w-md transition-all duration-300 hover:shadow-purple-500/10 dark:hover:shadow-purple-500/5 z-20">

            {/* Icon */}
            <div className="w-14 h-14 bg-[#A65CE5] dark:bg-[#9B50D4] text-white rounded-2xl shadow-lg shadow-[#A65CE5]/30 flex items-center justify-center mb-4 transition-colors">
                <UserPlus size={28} strokeWidth={2} />
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1 transition-colors">
                {t('components.forms.register')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 transition-colors">
                {t('components.forms.registerDesc')}
            </p>

            {/* Form */}
            <form className="w-full" onSubmit={handleRegister} noValidate>
                <InputField
                    id="register-username"
                    label={t('components.forms.username')}
                    icon={User}
                    type="text"
                    placeholder={t('components.forms.username')}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
                <InputField
                    id="register-email"
                    label={t('components.forms.email')}
                    icon={Mail}
                    type="email"
                    placeholder={t('components.forms.email')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <InputField
                    id="register-password"
                    label={t('components.forms.password')}
                    icon={Key}
                    type="password"
                    placeholder={t('components.forms.password')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <InputField
                    id="register-confirm-password"
                    label={t('components.forms.confirmPassword')}
                    icon={Key}
                    type="password"
                    placeholder={t('components.forms.confirmPassword')}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                />

                {/* Submit */}
                <Button
                    id="register-submit"
                    type="submit"
                    fullWidth
                    disabled={isLoading}
                    className="bg-[#A65CE5] text-white hover:bg-[#9247cc] mt-2 mb-4 border-none rounded-xl shadow-md shadow-[#A65CE5]/25 hover:shadow-lg hover:shadow-[#A65CE5]/30 hover:-translate-y-0.5 focus:outline-none transition-all duration-300"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <span className="loading loading-spinner loading-sm"></span>
                            {t('common.loading')}
                        </span>
                    ) : t('components.forms.register')}
                </Button>

                {/* ── OR divider ── */}
                <div className="flex items-center gap-3 my-1 mb-4">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium select-none">
                        {t('components.forms.orContinueWith', 'หรือสมัครด้วย')}
                    </span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                </div>

                {/* ── Google Sign-Up ── */}
                {/* TODO: เมื่อ backend พร้อม → เปลี่ยน onClick เป็น:
                     window.location.href = `${import.meta.env.VITE_API_URL}/api/user/google`
                */}
                <GoogleAuthButton
                    mode="signup"
                    disabled={isLoading}
                    onClick={() => toastUtils.error(t('pages.googleAuth.notReady', 'ฟีเจอร์นี้อยู่ระหว่างการพัฒนา'))}
                />

            </form>

            {/* Divider */}
            <div className="w-full border-t border-gray-200 dark:border-gray-800 mb-5 transition-colors"></div>

            {/* Login link */}
            <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors">
                {t('components.forms.alreadyHaveAccount')}{' '}
                <Link to="/sign-in" className="text-[#4034AA] dark:text-[#8A84E2] hover:underline font-medium ml-1">
                    {t('components.forms.login')}
                </Link>
            </p>
        </div>
    );
};

export default RegisterForm;