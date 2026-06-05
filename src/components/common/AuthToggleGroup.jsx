import React from 'react';
import { Sun, Moon } from "lucide-react";
import { Button } from './Buttons';
import { useTranslation } from 'react-i18next';
import useThemeStore from '../../stores/useThemeStore';
import { toast } from 'react-hot-toast';

const AuthToggleGroup = () => {
    const { i18n } = useTranslation();
    const { isDark, toggleTheme } = useThemeStore();

    const toggleLanguage = () => {
        const newLang = i18n.language === 'th' ? 'en' : 'th';
        i18n.changeLanguage(newLang);
        localStorage.setItem('i18nextLng', newLang);
        toast.success(newLang === 'th' ? 'เปลี่ยนภาษาสำเร็จ' : 'Language changed successfully');
    };

    return (
        <div className="absolute top-4 right-4 md:top-6 md:right-6 z-50 flex items-center gap-2">
            {/* Theme Toggle */}
            <Button
                variant="ghost"
                onClick={toggleTheme}
                className="text-gray-700 dark:text-gray-300 px-2 min-h-0 h-10 w-10 shrink-0 font-bold rounded-full border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm hover:scale-105 transition-all duration-300"
                aria-label="toggle-theme"
            >
                <span className="flex items-center justify-center">
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </span>
            </Button>

            {/* Language Toggle */}
            <Button
                variant="ghost"
                onClick={toggleLanguage}
                className="text-gray-700 dark:text-gray-300 px-2 min-h-0 h-10 w-10 shrink-0 font-bold uppercase rounded-full border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm hover:scale-105 transition-all duration-300 text-xs"
                aria-label="toggle-language"
            >
                {i18n.language === 'th' ? 'TH' : 'EN'}
            </Button>
        </div>
    );
};

export default AuthToggleGroup;
