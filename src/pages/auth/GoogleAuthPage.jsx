import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import { toastUtils } from '../../utils/toast-utils';

/**
 * GoogleAuthPage — หน้า Callback สำหรับ Google OAuth
 *
 * ════════════════════════════════════════════════════════════════
 *  Flow (เมื่อ backend พร้อม):
 *
 *  1. User กด "Sign in with Google" → redirect ไปที่ backend:
 *       GET /api/user/google  (Passport.js OAuth redirect)
 *
 *  2. Google ยืนยันตัวตน → backend redirect กลับมาที่:
 *       /google-auth?token=<JWT>      (ถ้า backend ส่ง token ใน query)
 *     หรือ
 *       /google-auth                   (ถ้า backend set HttpOnly cookie ตรงเลย)
 *
 *  3. หน้านี้จะ:
 *     - ถ้ามี ?token= → set ใน store
 *     - ถ้าไม่มี → เรียก fetchProfile() เพื่อ restore session จาก cookie
 *     - Redirect ไป "/" เมื่อสำเร็จ
 *     - แสดง error ถ้ามี ?error= ใน URL
 *
 *  ⚠️ TODO (รอ backend):
 *    - ยืนยัน callback URL กับทีม backend
 *    - ถ้า backend ส่ง token ใน query → ใส่ใน store แทน cookie
 *    - ถ้า backend ใช้ HttpOnly cookie เหมือน signin ปกติ → ใช้ fetchProfile() ได้เลย
 * ════════════════════════════════════════════════════════════════
 */

const STATUS = {
    LOADING: 'loading',
    SUCCESS: 'success',
    ERROR: 'error',
};

const GoogleAuthPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { fetchProfile } = useAuthStore();

    const [status, setStatus] = useState(STATUS.LOADING);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const handleCallback = async () => {
            // ── ตรวจสอบ error จาก backend ────────────────────────────
            const error = searchParams.get('error');
            if (error) {
                setErrorMsg(
                    error === 'access_denied'
                        ? t('pages.googleAuth.errorAccessDenied', 'การเข้าสู่ระบบถูกยกเลิก')
                        : t('pages.googleAuth.errorGeneral', 'เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Google')
                );
                setStatus(STATUS.ERROR);
                return;
            }

            // ── TODO: รอ backend ยืนยัน flow ─────────────────────────
            // Option A: backend ส่ง ?token=<JWT> มาใน URL (less secure)
            // const token = searchParams.get('token');
            // if (token) { /* save token to store if needed */ }

            // Option B: backend set HttpOnly cookie แล้ว redirect มา (recommended)
            // → เรียก fetchProfile() เพื่อ restore session จาก cookie
            try {
                const ok = await fetchProfile();
                if (ok) {
                    setStatus(STATUS.SUCCESS);
                    toastUtils.success(t('components.forms.loginSuccess', 'เข้าสู่ระบบสำเร็จ!'));
                    setTimeout(() => navigate('/', { replace: true }), 1200);
                } else {
                    throw new Error('No session after Google auth');
                }
            } catch {
                setErrorMsg(
                    t('pages.googleAuth.errorSession', 'ไม่สามารถรับข้อมูลผู้ใช้จาก Google ได้ กรุณาลองใหม่อีกครั้ง')
                );
                setStatus(STATUS.ERROR);
            }
        };

        handleCallback();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="min-h-screen relative flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6 overflow-hidden transition-colors duration-200">

            {/* Background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-gradient-to-br from-[#4034AA]/20 to-transparent rounded-full blur-3xl opacity-50 dark:opacity-30 pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-gradient-to-tl from-[#A65CE5]/20 to-transparent rounded-full blur-3xl opacity-50 dark:opacity-30 pointer-events-none" />

            {/* Card */}
            <div className="relative z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-800/50 rounded-3xl shadow-2xl p-10 w-full max-w-sm flex flex-col items-center gap-6 text-center">

                {/* Google logo */}
                <div className="w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center bg-white border border-gray-100 dark:border-gray-700">
                    <svg viewBox="0 0 24 24" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                </div>

                {/* ── LOADING ───────────────────────────────────────── */}
                {status === STATUS.LOADING && (
                    <>
                        <Loader size={36} className="text-[#4034AA] dark:text-[#8A84E2] animate-spin" />
                        <div>
                            <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                                {t('pages.googleAuth.loading', 'กำลังยืนยันตัวตน...')}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {t('pages.googleAuth.loadingDesc', 'กรุณารอสักครู่')}
                            </p>
                        </div>
                    </>
                )}

                {/* ── SUCCESS ───────────────────────────────────────── */}
                {status === STATUS.SUCCESS && (
                    <>
                        <CheckCircle size={48} className="text-emerald-500" strokeWidth={1.5} />
                        <div>
                            <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                                {t('pages.googleAuth.success', 'เข้าสู่ระบบสำเร็จ!')}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {t('pages.googleAuth.redirecting', 'กำลังพาคุณไปยังหน้าหลัก...')}
                            </p>
                        </div>
                    </>
                )}

                {/* ── ERROR ─────────────────────────────────────────── */}
                {status === STATUS.ERROR && (
                    <>
                        <XCircle size={48} className="text-red-500" strokeWidth={1.5} />
                        <div>
                            <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                                {t('pages.googleAuth.errorTitle', 'เกิดข้อผิดพลาด')}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                {errorMsg}
                            </p>
                        </div>
                        <button
                            id="google-auth-retry"
                            onClick={() => navigate('/sign-in', { replace: true })}
                            className="w-full h-11 rounded-xl bg-[#4034AA] hover:bg-[#322886] text-white text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#4034AA]/40"
                        >
                            {t('pages.googleAuth.backToLogin', 'กลับไปหน้าเข้าสู่ระบบ')}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default GoogleAuthPage;
