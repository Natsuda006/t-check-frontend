import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    NotebookText,
    SquarePen,
    SearchCheck,
    BookOpen,
    Check,
    X,
    Zap
} from 'lucide-react';
import { Button } from './Buttons';
import { useTranslation } from 'react-i18next';

// ==========================================
// 1. Feature Card (การ์ดคุณสมบัติแถวบน)
// ==========================================
const FeatureCard = ({ icon, title, description, colorTheme }) => {
    const themeStyles = {
        yellow: "border-yellow-300 text-yellow-500 bg-yellow-400",
        red: "border-red-300 text-red-500 bg-red-500",
        purple: "border-purple-300 text-purple-500 bg-purple-500",
        blue: "border-blue-300 text-blue-500 bg-blue-500",
    };

    const selectedTheme = themeStyles[colorTheme] || themeStyles.blue;
    const [borderColor, , bgColor] = selectedTheme.split(' ');

    return (
        <div className={`flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-white dark:bg-gray-900 border ${borderColor} dark:border-opacity-50 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 h-full cursor-default`}>
            <div className={`flex items-center justify-center w-14 h-14 mb-5 text-white rounded-xl shadow-inner ${bgColor} transition-transform hover:scale-110 duration-300`}>
                {icon}
            </div>
            <h3 className="mb-3 text-lg font-bold text-gray-800 dark:text-gray-100">{title}</h3>
            <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400 whitespace-pre-line">{description}</p>
        </div>
    );
};

// ==========================================
// 2. Pricing Card (การ์ดแพ็กเกจแถวล่าง)
// ==========================================
const PricingCard = ({ title, price, features, isPro, buttonText, onClick, isCurrentPlan }) => {
    const { t } = useTranslation();
    return (
        <div className={`relative flex flex-col p-6 sm:p-8 rounded-2xl border h-full w-full ${isPro
            ? 'bg-white dark:bg-gray-900 border-[#5B50D6]/50 shadow-xl shadow-[#5B50D6]/10 ring-1 ring-[#5B50D6]/20 lg:scale-105 z-10'
            : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md'
            }`}>
            {isPro && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#5B50D6] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
                    {t('components.cards.recommended')}
                </div>
            )}

            <div className="text-center mb-8">
                <div className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-bold mb-6 bg-[#5B50D6]/10 text-[#5B50D6]`}>
                    {title}
                </div>

                <div className="flex items-center justify-center gap-1">
                    <span className="text-xl font-bold text-gray-900 dark:text-white mt-1">฿</span>
                    <span className="text-5xl font-black text-gray-900 dark:text-white transition-colors">
                        {price === 0 ? '0' : price}
                    </span>
                    <div className="text-left ml-2">
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase">{t('components.cards.currency')}</p>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase">{t('components.cards.month')}</p>
                    </div>
                </div>
            </div>

            <div className="flex-grow space-y-5 mb-8">
                {features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                        <div className={`mt-0.5 shrink-0 ${feature.included ? 'text-success' : 'text-error'}`}>
                            {feature.included ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                        </div>
                        <span className={`text-sm font-medium transition-colors ${feature.included ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'
                            }`}>
                            {feature.text}
                        </span>
                    </div>
                ))}
            </div>

            {isCurrentPlan ? (
                <button
                    disabled
                    className="w-full font-bold py-3.5 rounded-xl border-2 border-[#5B50D6] text-[#5B50D6] bg-transparent cursor-default opacity-80"
                >
                    {t('components.cards.currentPlan')}
                </button>
            ) : (
                buttonText && (
                    <button
                        onClick={onClick}
                        className={`w-full font-bold py-3.5 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${isPro
                            ? 'bg-[#5B50D6] hover:bg-[#4a40b2] text-white shadow-lg shadow-[#5B50D6]/20'
                            : 'bg-[#5B50D6] hover:bg-[#4a40b2] text-white shadow-md'
                            }`}
                    >
                        {isPro && <Zap size={18} className="fill-current" />}
                        {buttonText}
                    </button>
                )
            )}
        </div>
    );
};

// ==========================================
// 3. Main Component (ประกอบหน้าจอทั้งหมด)
// ==========================================
const Cards = () => {
    // Mock user role since UserContext is not yet available
    const role = 'guest';
    const navigate = useNavigate();
    const { t } = useTranslation();

    const tiers = [
        {
            id: 'guest',
            title: t('components.cards.tiers.guest'),
            price: 0,
            features: [
                { text: t('components.cards.features.spellCheck1k'), included: true },
                { text: t('components.cards.features.viewErrors'), included: true },
                { text: t('components.cards.features.autoCorrect'), included: false },
                { text: t('components.cards.features.toneSelection'), included: false }
            ],
            buttonText: t('components.cards.subscribe')
        },
        {
            id: 'user',
            title: t('components.cards.tiers.user'),
            price: 0,
            features: [
                { text: t('components.cards.features.spellCheck4k'), included: true },
                { text: t('components.cards.features.viewErrors'), included: true },
                { text: t('components.cards.features.autoCorrect'), included: true },
                { text: t('components.cards.features.toneSelection'), included: false }
            ],
            buttonText: t('components.cards.subscribe')
        },
        {
            id: 'premium',
            title: t('components.cards.tiers.premium'),
            price: "289",
            isPro: true,
            features: [
                { text: t('components.cards.features.spellCheck10k'), included: true },
                { text: t('components.cards.features.viewErrors'), included: true },
                { text: t('components.cards.features.autoCorrect'), included: true },
                { text: t('components.cards.features.toneSelection'), included: true }
            ],
            buttonText: t('components.cards.subscribe')
        }
    ];

    return (
        <div className="py-16 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">

                {/* ส่วนที่ 1: Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FeatureCard
                        colorTheme="yellow"
                        icon={<NotebookText size={24} strokeWidth={2} />}
                        title={t('components.cards.featureCards.spellCheck')}
                        description={t('components.cards.featureCards.spellCheckDesc')}
                    />
                    <FeatureCard
                        colorTheme="red"
                        icon={<SquarePen size={24} strokeWidth={2} />}
                        title={t('components.cards.featureCards.viewErrors')}
                        description={t('components.cards.featureCards.viewErrorsDesc')}
                    />
                    <FeatureCard
                        colorTheme="purple"
                        icon={<SearchCheck size={24} strokeWidth={2} />}
                        title={t('components.cards.featureCards.autoCorrect')}
                        description={t('components.cards.featureCards.autoCorrectDesc')}
                    />
                    <FeatureCard
                        colorTheme="blue"
                        icon={<BookOpen size={24} strokeWidth={2} />}
                        title={t('components.cards.featureCards.toneSelection')}
                        description={t('components.cards.featureCards.toneSelectionDesc')}
                    />
                </div>

                {/* ส่วนที่ 2: Pricing Cards */}
                <div className="flex flex-col items-center">
                    <h2 className="text-3xl font-bold text-[#5B50D6] mb-12">{t('components.cards.membershipTypes')}</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl items-stretch">
                        {tiers.map((tier, index) => {
                            let isCurrentPlan = false;

                            // กรณี Guest (คนที่ไม่ได้ login จะได้ role 'guest')
                            if (role === 'guest' && tier.id === 'guest') isCurrentPlan = true;

                            // กรณี สมาชิกธรรมดา (user-free หรือ admin ที่ยังไม่เป็น user-pro)
                            if ((role === 'user-free' || role === 'admin') && tier.id === 'user') isCurrentPlan = true;

                            // กรณี สมาชิกพิเศษ (user-pro)
                            if (role === 'user-pro' && tier.id === 'premium') {
                                isCurrentPlan = true;
                            }
                            // ถ้าระบบ user ปัจจุบันมี role เป็น user-pro ไปแล้ว ให้ปลด isCurrentPlan ของ user ออกด้วย
                            if (role === 'user-pro' && tier.id === 'user') {
                                isCurrentPlan = false;
                            }

                            // เช็คระดับแพ็กเกจ เพื่อซ่อนปุ่มของแพ็กเกจที่ต่ำกว่า
                            const roleLevels = { 'guest': 0, 'user-free': 1, 'admin': 1, 'user-pro': 2 };
                            const tierLevels = { 'guest': 0, 'user': 1, 'premium': 2 };
                            const currentLevel = roleLevels[role] || 0;
                            const tierLevel = tierLevels[tier.id];
                            const isDowngrade = tierLevel < currentLevel;

                            // ซ่อนปุ่มถ้าเป็น Downgrade หรือถ้าคือ Guest tier (ไม่มีการสมัครลงผู้เยี่ยมชม)
                            let currentButtonText = tier.buttonText;
                            if (isDowngrade || tier.id === 'guest') {
                                currentButtonText = null;
                            }

                            // กำหนดการกดปุ่ม
                            let handleButtonClick = null;
                            if (tier.id === 'user' && role === 'guest') {
                                handleButtonClick = () => navigate('/register');
                            } else if (tier.id === 'premium' && role !== 'user-pro') {
                                handleButtonClick = () => navigate('/upgrade');
                            }

                            return (
                                <PricingCard
                                    key={index}
                                    {...tier}
                                    buttonText={currentButtonText}
                                    onClick={handleButtonClick}
                                    isCurrentPlan={isCurrentPlan}
                                />
                            );
                        })}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Cards;