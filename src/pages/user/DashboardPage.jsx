import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Coins, User, Zap, FileText, ArrowRight, TrendingUp, Crown, ShieldCheck } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import { QUOTA_BY_ROLE, fmtNum, getRoleLabel } from '../../utils/userQuota';
import StatCard from '../../components/user/StatCard';
import TokenBar from '../../components/user/TokenBar';
import QuotaCompareRow from '../../components/user/QuotaCompareRow';

const DashboardPage = () => {
    const { t } = useTranslation();
    const userInfo = useAuthStore((s) => s.userInfo);
    const role = userInfo?.role ?? 'user-free';
    const totalQuota = QUOTA_BY_ROLE[role] ?? QUOTA_BY_ROLE['user-free'];
    const remaining = userInfo?.remainingTokens ?? null;
    const isProUser = role === 'user-pro';
    const isAdmin = role === 'admin';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
            <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <LayoutDashboard size={20} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t('dashboard.title')}</h1>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            {t('dashboard.welcomeBack')}
                            <span className="font-semibold text-gray-700 dark:text-gray-200">{userInfo?.username}</span>
                        </p>
                    </div>
                    <Link to="/docs" className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B50D6] text-white text-sm font-medium hover:bg-[#4a40b3] transition-colors shadow-sm">
                        <FileText size={16} />
                        {t('components.document.createNew')}
                        <ArrowRight size={14} />
                    </Link>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={Coins} iconColor="text-[#5B50D6]" label={t('dashboard.tokenQuota')} value={remaining !== null ? fmtNum(remaining) : '—'} sub={`/ ${fmtNum(totalQuota)}`} gradientFrom="from-violet-50" gradientTo="to-indigo-50 dark:from-gray-900 dark:to-gray-900" />
                    <StatCard icon={User} iconColor="text-emerald-600 dark:text-emerald-400" label={t('dashboard.accountType')} value={getRoleLabel(role, t)} gradientFrom="from-emerald-50" gradientTo="to-teal-50 dark:from-gray-900 dark:to-gray-900" />
                    <StatCard icon={Zap} iconColor="text-amber-500" label={t('dashboard.totalChecks')} value="—" sub={t('dashboard.times')} gradientFrom="from-amber-50" gradientTo="to-yellow-50 dark:from-gray-900 dark:to-gray-900" />
                    <StatCard icon={TrendingUp} iconColor="text-blue-500" label={t('dashboard.correctedErrors')} value="—" gradientFrom="from-blue-50" gradientTo="to-sky-50 dark:from-gray-900 dark:to-gray-900" />
                </div>

                {/* Token Quota Detail */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                            <Coins size={18} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                            {t('dashboard.tokenQuota')}
                        </h2>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isProUser ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : isAdmin ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-[#8A84E2]'}`}>
                            {getRoleLabel(role, t)}
                        </span>
                    </div>
                    <TokenBar used={remaining !== null ? totalQuota - remaining : null} total={totalQuota} />
                </div>

                {/* Quota by Role Comparison */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                    <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">{t('dashboard.quotaByRole')}</h2>
                    <div className="space-y-1 divide-y divide-gray-50 dark:divide-gray-800">
                        <QuotaCompareRow label={t('profile.role.userFree')} amount={QUOTA_BY_ROLE['user-free']} highlight={role === 'user-free'} icon={User} />
                        <QuotaCompareRow label={t('profile.role.userPro')} amount={QUOTA_BY_ROLE['user-pro']} highlight={role === 'user-pro'} icon={Crown} />
                        <QuotaCompareRow label={t('profile.role.admin')} amount={QUOTA_BY_ROLE['admin']} highlight={role === 'admin'} icon={ShieldCheck} />
                    </div>
                </div>

                {/* Upgrade Banner */}
                {!isProUser && !isAdmin && (
                    <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-[#4034AA] to-[#7B50D6] shadow-lg">
                        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Crown size={18} className="text-amber-300" />
                                    <h3 className="text-white font-bold text-lg">{t('dashboard.unlockPro')}</h3>
                                </div>
                                <p className="text-white/75 text-sm max-w-md">{t('dashboard.proDescription', { limit: '10,000' })}</p>
                            </div>
                            <Link to="/upgrade" className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#4034AA] font-semibold text-sm hover:bg-gray-100 transition-colors shadow-sm">
                                {t('dashboard.viewPlans')}
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                )}

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Link to="/docs" className="group flex items-center gap-4 p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md hover:border-[#5B50D6]/30 dark:hover:border-[#5B50D6]/30 transition-all">
                        <div className="p-3 rounded-xl bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20 group-hover:bg-[#5B50D6]/20 transition-colors">
                            <FileText size={22} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm">{t('components.document.manageDocs')}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{t('components.document.manageDocsDesc')}</p>
                        </div>
                        <ArrowRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors shrink-0" />
                    </Link>
                    <Link to="/profile" className="group flex items-center gap-4 p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md hover:border-[#5B50D6]/30 dark:hover:border-[#5B50D6]/30 transition-all">
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 group-hover:bg-emerald-100 transition-colors">
                            <User size={22} className="text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm">{t('profile.title')}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{t('profile.subtitle')}</p>
                        </div>
                        <ArrowRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors shrink-0" />
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default DashboardPage;
