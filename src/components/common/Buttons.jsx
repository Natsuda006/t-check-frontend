import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Generic reusable Button component
 */
export const Button = ({
    children,
    variant = 'primary', // primary, secondary, outline, ghost, success, danger, toolbar, tab
    size = 'md', // sm, md, lg, none
    className = '',
    fullWidth = false,
    icon: Icon,
    iconSize = 16,
    disabled = false,
    ...props
}) => {
    // Base classes
    const baseStyles = "inline-flex items-center justify-center gap-1.5 font-medium focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";

    // Size variants
    const sizes = {
        sm: "px-3 py-1.5 text-sm rounded-md",
        md: "px-4 py-2 rounded-lg text-sm",
        lg: "px-8 py-2.5 text-lg rounded-lg",
        none: "" // for icon buttons that handle their own padding
    };

    // Style variants
    const variants = {
        primary: "bg-[#5B50D6] text-white hover:bg-[#4a40b3] dark:hover:bg-[#6b60e6] shadow-sm",
        secondary: "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 shadow-sm",
        outline: "bg-transparent text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm",
        ghost: "bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg",
        success: "bg-green-500 text-white hover:bg-green-600 dark:hover:bg-green-400 shadow-sm rounded-lg",
        danger: "bg-red-500 text-white hover:bg-red-600 dark:hover:bg-red-400 shadow-sm rounded-lg",
        toolbar: "p-2 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm !rounded-none",
        tab: "py-2.5 rounded-xl text-sm font-bold shadow-sm"
    };

    const widthClass = fullWidth ? 'w-full' : '';

    return (
        <button
            className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${widthClass} ${className}`}
            disabled={disabled}
            {...props}
        >
            {Icon && <Icon size={iconSize} />}
            {children}
        </button>
    );
};

/**
 * Brand-specific button for Google Login
 */
export const GoogleLoginButton = ({ onClick, className = '' }) => {
    const { t } = useTranslation();
    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full flex items-center justify-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm py-2.5 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${className}`}
        >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            <span className="text-gray-800 dark:text-gray-200 font-medium">{t('components.buttons.googleLogin')}</span>
        </button>
    );
};

export default Button;