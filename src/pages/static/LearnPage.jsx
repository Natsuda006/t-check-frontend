import React from 'react';
import { Button } from '../../components/common/Buttons';
import { Link } from 'react-router-dom';
import {
    PenTool,
    Zap,
    ShieldCheck,
    Sparkles,
    MessageSquareText,
    CheckCircle2,
    SearchCheck
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const StepCard = ({ number, title, description, icon: Icon, colorTheme, delayClass }) => {
    const themeStyles = {
        blue: "text-blue-500 bg-blue-100",
        purple: "text-purple-500 bg-purple-100",
        yellow: "text-yellow-600 bg-yellow-100",
        green: "text-green-500 bg-green-100",
    };

    const selectedTheme = themeStyles[colorTheme] || themeStyles.blue;

    return (
        <div className={`relative flex flex-col p-8 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm rounded-2xl hover:shadow-xl hover:-translate-y-2 transition-all duration-300 animate-fade-in-up ${delayClass || ''}`}>
            <div className={`absolute -top-5 -left-5 w-10 h-10 flex items-center justify-center rounded-full text-white font-bold text-lg ${colorTheme === 'blue' ? 'bg-blue-500' : colorTheme === 'purple' ? 'bg-purple-500' : colorTheme === 'yellow' ? 'bg-yellow-500' : 'bg-green-500'} shadow-md`}>
                {number}
            </div>

            <div className={`flex items-center justify-center w-14 h-14 mb-6 rounded-xl ${selectedTheme} shadow-sm`}>
                {Icon && <Icon size={28} strokeWidth={2} />}
            </div>

            <h3 className="mb-3 text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h3>
            <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{description}</p>
        </div>
    );
};

const LearnPage = () => {
    const { t } = useTranslation();
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-prompt pb-20 transition-colors duration-200 overflow-hidden">
            {/* Hero Section */}
            <div className="flex flex-col items-center text-center px-4 pt-24 pb-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-[#5B50D6]/20 text-blue-700 dark:text-[#8A84E2] font-medium text-sm mb-6 transition-colors shadow-sm hover:shadow-md animate-fade-in-up">
                    <Sparkles size={16} /> {t('pages.learn.badge')}
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight transition-colors animate-fade-in-up delay-100">
                    {t('pages.learn.title')} <span className="text-[#5B50D6] dark:text-[#8A84E2]">{t('pages.learn.titleHighlight')}</span>
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base max-w-2xl mb-10 leading-relaxed whitespace-pre-line transition-colors animate-fade-in-up delay-200">
                    {t('pages.learn.description')}
                </p>
            </div>

            {/* Steps Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 mt-8">
                    <StepCard
                        number="1"
                        colorTheme="blue"
                        icon={PenTool}
                        title={t('pages.learn.steps.1.title')}
                        description={t('pages.learn.steps.1.desc')}
                        delayClass="delay-100"
                    />
                    <StepCard
                        number="2"
                        colorTheme="yellow"
                        icon={Zap}
                        title={t('pages.learn.steps.2.title')}
                        description={t('pages.learn.steps.2.desc')}
                        delayClass="delay-200"
                    />
                    <StepCard
                        number="3"
                        colorTheme="purple"
                        icon={MessageSquareText}
                        title={t('pages.learn.steps.3.title')}
                        description={t('pages.learn.steps.3.desc')}
                        delayClass="delay-300"
                    />
                    <StepCard
                        number="4"
                        colorTheme="green"
                        icon={ShieldCheck}
                        title={t('pages.learn.steps.4.title')}
                        description={t('pages.learn.steps.4.desc')}
                        delayClass="delay-400"
                    />
                </div>
            </div>

            {/* Feature Highlights Section */}
            <div className="bg-white dark:bg-gray-900 py-24 border-y border-gray-200 dark:border-gray-800 transition-colors duration-200 animate-fade-in-up delay-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="flex-1 space-y-8 animate-fade-in-up delay-300">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{t('pages.learn.features.title')}</h2>
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3 hover:-translate-y-1 transition-transform duration-300">
                                    <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0 drop-shadow-sm" strokeWidth={2.5} />
                                    <span className="text-gray-600 dark:text-gray-300"><strong>{t('pages.learn.features.docMgt')}</strong>{t('pages.learn.features.docMgtDesc')}</span>
                                </li>
                                <li className="flex items-start gap-3 hover:-translate-y-1 transition-transform duration-300">
                                    <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0 drop-shadow-sm" strokeWidth={2.5} />
                                    <span className="text-gray-600 dark:text-gray-300"><strong>{t('pages.learn.features.history')}</strong>{t('pages.learn.features.historyDesc')}</span>
                                </li>
                                <li className="flex items-start gap-3 hover:-translate-y-1 transition-transform duration-300">
                                    <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0 drop-shadow-sm" strokeWidth={2.5} />
                                    <span className="text-gray-600 dark:text-gray-300"><strong>{t('pages.learn.features.export')}</strong>{t('pages.learn.features.exportDesc')}</span>
                                </li>
                            </ul>

                            <Link to="/docs" className="inline-block pt-4">
                                <Button variant="primary" size="lg" className="px-8 py-3 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                    {t('pages.learn.features.tryBtn')}
                                </Button>
                            </Link>
                        </div>
                        <div className="flex-1 w-full bg-white dark:bg-gray-800 rounded-2xl overflow-hidden aspect-video md:aspect-4/3 flex items-center justify-center border border-gray-200 dark:border-gray-700 shadow-xl transition-all hover:scale-[1.03] hover:shadow-2xl duration-500 animate-fade-in-up delay-500">
                            <img
                                src="/images/tcheck_mockup.png"
                                alt="T-Check Mockup"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default LearnPage;