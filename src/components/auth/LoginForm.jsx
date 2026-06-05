import React, { useState, useRef } from 'react';
import { LogIn, Contact, Key } from 'lucide-react';
import { Button } from '../common/Buttons';
import InputField from '../common/InputField';
import { useTranslation } from 'react-i18next';
import { toastUtils } from '../../utils/toast-utils';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';
import GoogleAuthButton from './GoogleAuthButton';

// ─── LoginForm ────────────────────────────────────────────────────────────────
const LoginForm = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { signIn } = useAuthStore();

    const [identity, setIdentity] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isSubmittingRef = useRef(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        // ป้องกัน double submit
        if (isSubmittingRef.current) return;

        if (!identity.trim() || !password) {
            toastUtils.error(t('components.forms.fillAllFields'));
            return;
        }

        try {
            isSubmittingRef.current = true;
            setIsLoading(true);
            await signIn({ identity: identity.trim(), password });
            toastUtils.success(t('components.forms.loginSuccess'));
            navigate('/');
        } catch (error) {
            toastUtils.error(error, t('components.forms.loginFailed'));
        } finally {
            setIsLoading(false);
            isSubmittingRef.current = false;
        }
    };

    return (
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800/50 rounded-3xl shadow-2xl p-8 flex flex-col items-center w-full max-w-md transition-all duration-300 hover:shadow-indigo-500/10 dark:hover:shadow-indigo-500/5 z-20">

            {/* Icon */}
            <div className="w-14 h-14 bg-[#4034AA] dark:bg-[#5B50D6] text-white rounded-2xl shadow-lg shadow-[#4034AA]/30 flex items-center justify-center mb-4 transition-colors">
                <LogIn size={28} strokeWidth={2} />
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1 transition-colors">
                {t('components.forms.login')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 transition-colors">
                {t('components.forms.welcome')}
            </p>

            {/* Form */}
            <form className="w-full" onSubmit={handleLogin} noValidate>
                <InputField
                    id="login-identity"
                    label={t('components.forms.usernameOrEmail')}
                    icon={Contact}
                    type="text"
                    placeholder={t('components.forms.usernameOrEmailPlaceholder')}
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                />
                <InputField
                    id="login-password"
                    label={t('components.forms.password')}
                    icon={Key}
                    type="password"
                    placeholder={t('components.forms.password')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {/* Forgot Password */}
                <div className="flex justify-end w-full mb-5">
                    <Link
                        to="/forgot-password"
                        className="text-sm text-[#4034AA] dark:text-[#8A84E2] hover:underline transition-colors"
                    >
                        {t('components.forms.forgotPassword')}
                    </Link>
                </div>

                {/* Submit */}
                <Button
                    id="login-submit"
                    type="submit"
                    fullWidth
                    disabled={isLoading}
                    className="bg-[#4034AA] text-white hover:bg-[#322886] mb-4 border-none rounded-xl shadow-md shadow-[#4034AA]/25 hover:shadow-lg hover:shadow-[#4034AA]/30 hover:-translate-y-0.5 focus:outline-none transition-all duration-300"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <span className="loading loading-spinner loading-sm"></span>
                            {t('common.loading')}
                        </span>
                    ) : t('components.forms.login')}
                </Button>

                {/* ── OR divider ── */}
                <div className="flex items-center gap-3 my-1 mb-4">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium select-none">
                        {t('components.forms.orContinueWith', 'หรือเข้าสู่ระบบด้วย')}
                    </span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                </div>

                {/* ── Google Sign-In ── */}
                {/* TODO: เมื่อ backend พร้อม → เปลี่ยน onClick เป็น:
                     window.location.href = `${import.meta.env.VITE_API_URL}/api/user/google`
                */}
                <GoogleAuthButton
                    mode="signin"
                    disabled={isLoading}
                    onClick={() => toastUtils.error(t('pages.googleAuth.notReady', 'ฟีเจอร์นี้อยู่ระหว่างการพัฒนา'))}
                />

            </form>

            {/* Divider */}
            <div className="w-full border-t border-gray-200 dark:border-gray-800 mb-5 transition-colors"></div>

            {/* Register link */}
            <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors">
                {t('components.forms.noAccount')}{' '}
                <Link to="/sign-up" className="text-[#4034AA] dark:text-[#8A84E2] hover:underline font-medium ml-1">
                    {t('components.forms.register')}
                </Link>
            </p>
        </div>
    );
};

export default LoginForm;