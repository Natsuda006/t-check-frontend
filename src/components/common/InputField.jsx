import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Shared InputField component สำหรับ LoginForm และ RegisterForm
 * รองรับ: text, email, password (พร้อม show/hide)
 * รองรับ: error prop สำหรับแสดง inline validation message
 */
const InputField = ({ label, icon: Icon, type = 'text', placeholder, value, onChange, id, error }) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';

    return (
        <div className="flex flex-col gap-1.5 w-full mb-4">
            <label
                htmlFor={id}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors"
            >
                {label}
            </label>
            <div className="relative flex items-center">
                {Icon && (
                    <span className="absolute left-3 text-gray-400 dark:text-gray-500 pointer-events-none">
                        <Icon size={16} />
                    </span>
                )}
                <input
                    id={id}
                    type={isPassword ? (showPassword ? 'text' : 'password') : type}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    autoComplete={
                        isPassword ? 'current-password' :
                        type === 'email' ? 'email' :
                        id?.includes('username') ? 'username' : 'off'
                    }
                    className={`w-full pl-9 pr-10 py-2.5 rounded-lg border bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 transition-all duration-200 ${
                        error
                            ? 'border-red-400 dark:border-red-500 focus:ring-red-400/40 focus:border-red-400'
                            : 'border-gray-200 dark:border-gray-700 focus:ring-[#4034AA]/40 dark:focus:ring-[#8A84E2]/40 focus:border-[#4034AA] dark:focus:border-[#8A84E2]'
                    }`}
                />
                {isPassword && (
                    <button
                        type="button"
                        tabIndex={-1}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                )}
            </div>
            {error && (
                <p className="text-xs text-red-500 dark:text-red-400 -mt-0.5">{error}</p>
            )}
        </div>
    );
};

export default InputField;
