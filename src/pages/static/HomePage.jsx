import React from 'react';
import Cards from '../../components/common/Cards';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Buttons';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const HomePage = () => {
    const { t } = useTranslation();
    return (
        <div className="min-h-screen relative bg-gray-50 dark:bg-gray-950 font-prompt pb-20 overflow-hidden">
            {/* Modern background glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-gradient-to-b from-[#5B50D6]/20 to-transparent blur-3xl opacity-50 dark:opacity-30 pointer-events-none animate-fade-in delay-500"></div>

            <div className="relative flex flex-col items-center text-center px-4 pt-32 pb-16 z-10">

                {/* Floating Badge */}
                <div className="mb-6 animate-fade-in-up">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20 border border-[#5B50D6]/20 text-[#5B50D6] dark:text-[#8A84E2] text-xs font-bold tracking-wider uppercase shadow-sm hover:shadow-md transition-shadow">
                        <Sparkles size={12} className="animate-pulse" />
                        {t('pages.home.badge')}
                    </div>
                </div>

                {/* หัวข้อหลัก */}
                <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-gray-900 dark:text-white mb-6 leading-tight tracking-tight animate-fade-in-up delay-100">
                    {t('pages.home.title')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5B50D6] to-[#A65CE5] drop-shadow-sm">{t('pages.home.titleHighlight')}</span>
                </h1>

                {/* คำบรรยาย */}
                <p className="text-gray-500 dark:text-gray-400 text-base md:text-lg max-w-2xl mb-10 leading-relaxed whitespace-pre-line animate-fade-in-up delay-200">
                    {t('pages.home.description')}
                </p>

                {/* ปุ่มกด 2 ปุ่ม */}
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4 sm:px-0 animate-fade-in-up delay-300">
                    <Link to="/docs" className="w-full sm:w-auto">
                        <Button variant="primary" size="lg" className="w-full sm:w-auto hover:-translate-y-1 shadow-lg shadow-[#5B50D6]/25 hover:shadow-xl hover:shadow-[#5B50D6]/40 font-bold transition-all duration-300">
                            {t('pages.home.startBtn')}
                        </Button>
                    </Link>
                    <Link to="/learn" className="w-full sm:w-auto">
                        <Button variant="outline" size="lg" className="w-full sm:w-auto hover:-translate-y-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm shadow-sm hover:shadow-md font-bold transition-all duration-300">
                            {t('pages.home.learnMoreBtn')}
                        </Button>
                    </Link>
                </div>

            </div>

            {/* ==========================================
                Cards Section (ดึง Component ที่ทำไว้มาแสดงผล)
                ========================================== */}
            <div className="animate-fade-in-up delay-400">
                <Cards />
            </div>

        </div>
    );
};

export default HomePage;