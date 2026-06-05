import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';
import { X, Check, Loader2 } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import authService from '../../services/authService';

// ── EditUsernameModal ─────────────────────────────────────────────────────────
/**
 * @param {{ isOpen: boolean, onClose: () => void, currentUsername: string, onSuccess?: (name: string) => void }} props
 */
const EditUsernameModal = ({ isOpen, onClose, currentUsername, onSuccess }) => {
    const { t } = useTranslation();
    const { userInfo, setUserInfo } = useAuthStore();
    const [newUsername, setNewUsername] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = newUsername.trim();

        if (!trimmed)                { toast.error(t('profile.update.emptyUsername'));    return; }
        if (trimmed === currentUsername) { toast.error(t('profile.update.sameUsername')); return; }
        if (trimmed.length < 3)      { toast.error(t('profile.update.minUsernameLength')); return; }

        setIsLoading(true);
        try {
            await authService.updateProfile({ username: trimmed });
            setUserInfo({ ...userInfo, username: trimmed });
            toast.success(t('profile.update.success'));
            onSuccess?.(trimmed);
            onClose();
            setNewUsername('');
        } catch {
            toast.error(t('profile.update.error'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 animate-in zoom-in-95 fade-in">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                    <div>
                        <h3 className="font-bold text-gray-800 dark:text-gray-100">{t('profile.update.title')}</h3>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{t('profile.update.subtitle')}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">
                            {t('profile.update.currentUsername')}
                            <span className="font-semibold text-gray-600 dark:text-gray-300 ml-1">{currentUsername}</span>
                        </p>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            {t('profile.update.newUsernameLabel')}
                        </label>
                        <input
                            type="text"
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                            placeholder={t('profile.update.newUsernamePlaceholder')}
                            autoFocus
                            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5B50D6]/40 focus:border-[#5B50D6] dark:focus:border-[#8A84E2] transition-all"
                        />
                    </div>
                    <div className="flex gap-2 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                            {t('common.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B50D6] text-white text-sm font-medium hover:bg-[#4a40b3] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                            {t('common.save')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditUsernameModal;
