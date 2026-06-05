import React from 'react';
import RegisterForm from '../../components/auth/RegisterForm';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/common/BrandLogo';
import AuthToggleGroup from '../../components/common/AuthToggleGroup';

const SignUpPage = () => {
    const { t } = useTranslation();
    return (
        <div className="min-h-screen relative flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-6 overflow-hidden transition-colors duration-200">
            {/* Theme & Language Switchers */}
            <AuthToggleGroup />

            {/* Background elements */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-gradient-to-br from-[#4034AA]/20 to-transparent rounded-full blur-3xl opacity-50 dark:opacity-30 pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-gradient-to-tl from-[#A65CE5]/20 to-transparent rounded-full blur-3xl opacity-50 dark:opacity-30 pointer-events-none"></div>

            {/* กล่องหลักที่แบ่ง 2 ฝั่ง (ซ้าย-ขวา บนจอคอม / บน-ล่าง บนมือถือ) */}
            <div className="w-full max-w-6xl relative z-10 flex flex-col md:flex-row items-center justify-center gap-10 md:gap-24 py-10 md:py-0">

                {/* ==========================================
                    ด้านซ้าย: โลโก้ T-CHECK และข้อความต้อนรับ
                    ========================================== */}
                <div className="flex flex-col items-center justify-center flex-1">

                    {/* ใช้ BrandLogo Component ที่มี Animation และลูกเล่น */}
                    <BrandLogo className="mb-8 md:mb-10" />

                    <h1 className="text-3xl md:text-4xl font-medium text-black dark:text-white tracking-wide transition-colors">
                        {t('pages.register.welcome')}
                    </h1>

                </div>

                {/* ==========================================
                    ด้านขวา: เรียกใช้ RegisterForm จากไฟล์ forms
                    ========================================== */}
                <div className="w-full max-w-md flex-1 flex justify-center">
                    <RegisterForm />
                </div>

            </div>

        </div>
    );
}

export default SignUpPage