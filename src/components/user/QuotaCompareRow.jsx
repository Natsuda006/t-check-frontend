import { fmtNum } from '../../utils/userQuota';

// ── QuotaCompareRow ────────────────────────────────────────────────────────────
/** @param {{ label: string, amount: number, highlight: boolean, icon?: React.ElementType }} props */
const QuotaCompareRow = ({ label, amount, highlight, icon: Icon }) => (
    <div className={`flex items-center justify-between py-3 px-4 rounded-xl transition-colors ${
        highlight
            ? 'bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20 border border-[#5B50D6]/20'
            : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
    }`}>
        <div className="flex items-center gap-2.5">
            {Icon && <Icon size={16} className={highlight ? 'text-[#5B50D6] dark:text-[#8A84E2]' : 'text-gray-400'} />}
            <span className={`text-sm font-medium ${highlight ? 'text-[#5B50D6] dark:text-[#8A84E2]' : 'text-gray-600 dark:text-gray-400'}`}>
                {label}
            </span>
            {highlight && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#5B50D6] text-white">YOU</span>
            )}
        </div>
        <span className={`text-sm font-bold ${highlight ? 'text-[#5B50D6] dark:text-[#8A84E2]' : 'text-gray-500 dark:text-gray-400'}`}>
            {isFinite(amount) ? fmtNum(amount) : '∞'}
        </span>
    </div>
);

export default QuotaCompareRow;
