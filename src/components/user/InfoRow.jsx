// ── InfoRow ───────────────────────────────────────────────────────────────────
/**
 * @param {{ icon: React.ElementType, label: string, value: string, accent?: string }} props
 * accent — optional Tailwind bg class for the icon container (e.g. "bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20")
 */
const InfoRow = ({ icon: Icon, label, value, accent }) => (
    <div className="flex items-center gap-4 py-3.5 border-b border-gray-50 dark:border-gray-800/60 last:border-0">
        <div className={`p-2.5 rounded-xl shrink-0 ${accent ?? 'bg-gray-100 dark:bg-gray-800'}`}>
            <Icon size={16} className={accent ? 'text-[#5B50D6] dark:text-[#8A84E2]' : 'text-gray-400 dark:text-gray-500'} />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">{label}</p>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">{value}</p>
        </div>
    </div>
);

export default InfoRow;
