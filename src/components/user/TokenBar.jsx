import { useTranslation } from 'react-i18next';
import { fmtNum } from '../../utils/userQuota';

// ── TokenBar ─────────────────────────────────────────────────────────────────
/** @param {{ used: number|null, total: number }} props */
const TokenBar = ({ used, total }) => {
    const { t } = useTranslation();

    if (!isFinite(total)) {
        return (
            <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 h-3 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#5B50D6] to-[#8A84E2]" style={{ width: '100%' }} />
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500">∞</span>
            </div>
        );
    }

    const remaining = used !== null ? Math.max(total - used, 0) : null;
    const percent = remaining !== null ? Math.round(((total - remaining) / total) * 100) : 0;
    const isDanger = percent >= 90;
    const isWarning = percent >= 70;

    return (
        <div className="space-y-2 mt-2">
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{t('components.graph.used')}: {fmtNum(total - (remaining ?? 0))}</span>
                <span>{t('components.graph.remaining')}: {remaining !== null ? fmtNum(remaining) : '—'}</span>
            </div>
            <div className="h-3 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-700 ${
                        isDanger
                            ? 'bg-gradient-to-r from-red-400 to-red-500'
                            : isWarning
                                ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                                : 'bg-gradient-to-r from-[#5B50D6] to-[#8A84E2]'
                    }`}
                    style={{ width: `${percent}%` }}
                />
            </div>
            {isDanger && (
                <p className="text-xs text-red-500 dark:text-red-400 font-medium">{t('dashboard.quotaWarningDanger')}</p>
            )}
            {!isDanger && isWarning && (
                <p className="text-xs text-amber-500 dark:text-amber-400 font-medium">{t('dashboard.quotaWarning')}</p>
            )}
        </div>
    );
};

export default TokenBar;
