import React from 'react';
import { Button } from '../../components/common/Buttons';
import { Link } from 'react-router-dom';
import Cards from '../../components/common/Cards'; // Reuse pricing from cards
import { useTranslation } from 'react-i18next';

const AboutPage = () => {
    const { t } = useTranslation();
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-prompt pb-20 overflow-hidden">
            {/* Hero Section */}
            <div className="flex flex-col items-center text-center px-4 pt-24 pb-12">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 animate-fade-in-up delay-100">
                    {t('pages.about.title')} <span className="text-[#5B50D6] dark:text-[#8A84E2]">{t('pages.about.titleHighlight')}</span>
                </h1>

                <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base max-w-3xl mb-10 leading-relaxed whitespace-pre-line text-center animate-fade-in-up delay-200">
                    {t('pages.about.description')}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 mb-20 animate-fade-in-up delay-300">
                    <Link to="/register">
                        <Button variant="primary" size="lg" className="px-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                            {t('pages.about.registerFreeBtn')}
                        </Button>
                    </Link>
                    <Link to="/docs">
                        <Button variant="outline" size="lg" className="px-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                            {t('pages.about.tryGuestBtn')}
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Vision & Mission Section */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white dark:bg-gray-900 p-10 rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-300 hover:-translate-y-2 animate-fade-in-up delay-400">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.9 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" /></svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('pages.about.visionTitle')}</h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                            {t('pages.about.visionDesc')}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-gray-900 p-10 rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 hover:border-purple-200 dark:hover:border-purple-800 transition-all duration-300 hover:-translate-y-2 animate-fade-in-up delay-500">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 2v20" /><path d="M2 12h20" /></svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('pages.about.missionTitle')}</h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                            {t('pages.about.missionDesc')}
                        </p>
                    </div>
                </div>
            </div>

            <div className="w-full border-t border-gray-200 dark:border-gray-800 pt-12 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                {/* 
                  Reuse the pricing section from the Cards component. 
                  We can render the entire cards section here, 
                  as it fits perfectly with "About/Pricing".
                */}
                <Cards />
            </div>

        </div>
    );
};

export default AboutPage;
