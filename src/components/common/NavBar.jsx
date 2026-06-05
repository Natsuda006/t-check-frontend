import React from 'react';
import { Link, useNavigate } from "react-router-dom";
import { toast } from 'react-hot-toast';
import { CircleUser, LogOut, User as UserIcon, LayoutDashboard, Settings, Sun, Moon } from "lucide-react";
import { Button } from './Buttons';
import { useTranslation } from 'react-i18next';
import useThemeStore from '../../stores/useThemeStore';
import useAuthStore from '../../stores/useAuthStore';

const NavBar = () => {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();

    // ─── Theme Store ────────────────────────────────────────────
    const { isDark, toggleTheme } = useThemeStore();

    // ─── Auth Store ──────────────────────────────────────────────
    const { userInfo, isLoggedIn, signOut } = useAuthStore();
    const loggedIn = isLoggedIn();

    // ─── Language Toggle ─────────────────────────────────────────
    const toggleLanguage = () => {
        const newLang = i18n.language === 'th' ? 'en' : 'th';
        i18n.changeLanguage(newLang);
        // Persist เพื่อให้คงอยู่หลัง refresh (i18next-browser-languagedetector ใช้ key นี้)
        localStorage.setItem('i18nextLng', newLang);
        toast.success(newLang === 'th' ? 'เปลี่ยนภาษาสำเร็จ' : 'Language changed successfully');
    };

    // ─── Role Display ────────────────────────────────────────────
    const getRoleDisplay = (role) => {
        switch (role) {
            case 'user-free': return t('profile.role.userFree');
            case 'user-pro': return t('profile.role.userPro');
            case 'admin': return t('profile.role.admin');
            default: return t('profile.role.userFree');
        }
    };

    // ─── Logout ──────────────────────────────────────────────────
    const handleLogout = async () => {
        await signOut();
        toast.success(t('nav.logoutSuccess'));
        navigate('/');
    };

    // ─── Close Dropdown ──────────────────────────────────────────
    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem) elem?.blur();
    };

    return (
        <div className="navbar bg-white/95 dark:bg-gray-900/95 backdrop-blur-md text-gray-900 dark:text-gray-100 shadow-sm px-4 md:px-8 sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800">

            {/* ── Brand & Desktop Menu ─────────────────────────────── */}
            <div className="navbar-start">
                <div className="flex items-center gap-2">
                    <Link to="/" className="text-xl font-bold text-[#4034AA] dark:text-[#8A84E2]">T-Check</Link>
                </div>
            </div>

            {/* ── Desktop Nav Links ─────────────────────────────────── */}
            <div className="navbar-center hidden lg:flex">
                <ul className="menu menu-horizontal px-1 font-medium gap-1 text-gray-700 dark:text-gray-300">
                    <li><Link to="/" className="hover:text-[#4034AA] dark:hover:text-[#8A84E2] focus:bg-transparent">{t('nav.home')}</Link></li>
                    <li><Link to="/learn" className="hover:text-[#4034AA] dark:hover:text-[#8A84E2] focus:bg-transparent">{t('nav.howToUse')}</Link></li>
                    <li><Link to="/about" className="hover:text-[#4034AA] dark:hover:text-[#8A84E2] focus:bg-transparent">{t('nav.aboutUs')}</Link></li>
                </ul>
            </div>

            {/* ── Right Section ─────────────────────────────────────── */}
            <div className="navbar-end gap-2">

                {/* Theme Toggle */}
                <Button
                    variant="ghost"
                    onClick={toggleTheme}
                    className="text-gray-700 dark:text-gray-300 px-2 min-h-0 h-10 w-10 shrink-0 font-bold rounded-full border border-gray-200 dark:border-gray-700"
                    aria-label="toggle-theme"
                >
                    <span className="flex items-center justify-center">
                        {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    </span>
                </Button>

                {/* Language Toggle */}
                <Button
                    variant="ghost"
                    onClick={toggleLanguage}
                    className="text-gray-700 dark:text-gray-300 px-2 min-h-0 h-10 w-10 shrink-0 font-bold uppercase rounded-full border border-gray-200 dark:border-gray-700"
                    aria-label="toggle-language"
                >
                    {i18n.language === 'th' ? 'TH' : 'EN'}
                </Button>

                {/* Auth Section */}
                {!loggedIn ? (
                    <div className="hidden sm:flex gap-2">
                        <Link
                            to="/sign-in"
                            className="btn btn-ghost text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border-none"
                        >
                            {t('nav.login')}
                        </Link>
                        <Link
                            to="/sign-up"
                            className="btn bg-[#4034AA] text-white hover:bg-[#322886] border-none"
                        >
                            {t('nav.register')}
                        </Link>
                    </div>
                ) : (
                    <div className="dropdown dropdown-end">
                        <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder">
                            <div className="w-10 rounded-full bg-[#4034AA] text-neutral-content flex items-center justify-center">
                                <CircleUser size={24} className="text-white" />
                            </div>
                        </div>
                        <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-50 p-2 shadow bg-white dark:bg-gray-800 rounded-box w-52 border border-gray-100 dark:border-gray-700">
                            <li className="menu-title flex flex-col items-start gap-1 pb-2 px-3 pt-3">
                                <span className="text-gray-800 dark:text-gray-200 font-semibold text-sm">{userInfo?.username}</span>
                                <span className="text-[10px] bg-primary/10 dark:bg-[#4034AA]/30 text-[#4034AA] dark:text-[#8A84E2] px-2 py-0.5 rounded-full font-bold">
                                    {getRoleDisplay(userInfo?.role)}
                                </span>
                            </li>
                            <div className="divider my-0 dark:before:bg-gray-700 dark:after:bg-gray-700"></div>
                            <li><Link to="/profile" onClick={closeDropdown} className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"><UserIcon size={16} /> {t('profile.title')}</Link></li>
                            <li><Link to="/dashboard" onClick={closeDropdown} className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"><LayoutDashboard size={16} /> {t('dashboard.title')}</Link></li>
                            <li><Link to="/settings" onClick={closeDropdown} className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"><Settings size={16} /> {t('pages.setting.title')}</Link></li>
                            <div className="divider my-0 dark:before:bg-gray-700 dark:after:bg-gray-700"></div>
                            <li>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => { closeDropdown(); handleLogout(); }}
                                    className="text-red-500 dark:text-red-400 w-full justify-start px-0! bg-transparent hover:bg-red-50 dark:hover:bg-gray-700 font-normal shadow-none h-auto min-h-0 pl-3"
                                >
                                    <LogOut size={16} /> {t('nav.logout')}
                                </Button>
                            </li>
                        </ul>
                    </div>
                )}

                {/* Mobile Menu Button */}
                <div className="dropdown dropdown-end lg:hidden">
                    <div tabIndex={0} role="button" className="btn btn-ghost btn-circle text-gray-700 dark:text-gray-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
                        </svg>
                    </div>
                    <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-50 p-3 shadow-xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl w-52 border border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-300">
                        <li><Link to="/" onClick={closeDropdown} className="hover:bg-gray-100 dark:hover:bg-gray-700">{t('nav.home')}</Link></li>
                        <li><Link to="/learn" onClick={closeDropdown} className="hover:bg-gray-100 dark:hover:bg-gray-700">{t('nav.howToUse')}</Link></li>
                        <li><Link to="/about" onClick={closeDropdown} className="hover:bg-gray-100 dark:hover:bg-gray-700">{t('nav.aboutUs')}</Link></li>
                        {!loggedIn && (
                            <>
                                <div className="divider my-0 dark:before:bg-gray-700 dark:after:bg-gray-700"></div>
                                <li><Link to="/sign-in" onClick={closeDropdown} className="hover:bg-gray-100 dark:hover:bg-gray-700">{t('nav.login')}</Link></li>
                                <li><Link to="/sign-up" onClick={closeDropdown} className="hover:bg-gray-100 dark:hover:bg-gray-700">{t('nav.register')}</Link></li>
                            </>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default NavBar;