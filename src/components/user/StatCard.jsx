// ── StatCard ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, iconColor, label, value, sub, gradientFrom, gradientTo }) => (
    <div className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${gradientFrom} ${gradientTo} shadow-sm border border-white/20 dark:border-white/10`}>
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
                <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
                {sub && <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">{sub}</p>}
            </div>
            <div className={`p-2.5 rounded-xl ${iconColor} bg-white/60 dark:bg-white/10`}>
                <Icon size={20} />
            </div>
        </div>
    </div>
);

export default StatCard;
