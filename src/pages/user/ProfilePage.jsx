import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { User, Mail, Crown, ShieldCheck, Pencil, LayoutDashboard, FileText, Zap, ChevronRight, Coins, Check } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import { QUOTA_BY_ROLE, fmtNum, getRoleLabel } from '../../utils/userQuota';
import InfoRow from '../../components/user/InfoRow';
import EditUsernameModal from '../../components/user/EditUsernameModal';

const ProfilePage = () => {
    const { t } = useTranslation();
    const userInfo = useAuthStore((s) => s.userInfo);
    const [editOpen, setEditOpen] = useState(false);

    const role = userInfo?.role ?? 'user-free';
    const totalQuota = QUOTA_BY_ROLE[role] ?? QUOTA_BY_ROLE['user-free'];
    const remaining = userInfo?.remainingTokens ?? null;

    const usedTokens = remaining !== null && isFinite(totalQuota) ? totalQuota - remaining : null;
    const percentUsed = usedTokens !== null ? Math.min(Math.round((usedTokens / totalQuota) * 100), 100) : null;
    const percentRemaining = percentUsed !== null ? 100 - percentUsed : null;
    const barColor = percentUsed >= 90 ? 'from-red-400 to-red-500' : percentUsed >= 70 ? 'from-amber-400 to-orange-400' : 'from-[#5B50D6] to-[#8A84E2]';

    const getProficiency = () => {
        if (!isFinite(totalQuota) || remaining === null) return null;
        const ratio = (totalQuota - remaining) / totalQuota;
        if (ratio >= 0.6) return t('profile.proficiency.expert');
        if (ratio >= 0.2) return t('profile.proficiency.intermediate');
        return t('profile.proficiency.beginner');
    };

    const badgeStyles = {
        'user-pro': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        admin: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        'user-free': 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-[#8A84E2]',
    };
    const BadgeIcon = role === 'user-pro' ? Crown : role === 'admin' ? ShieldCheck : User;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
            <div className="max-w-3xl mx-auto px-4 py-10 space-y-5">

                {/* Breadcrumb */}
                <nav className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-600">
                    <Link to="/dashboard" className="hover:text-[#5B50D6] dark:hover:text-[#8A84E2] transition-colors">{t('dashboard.title')}</Link>
                    <ChevronRight size={12} />
                    <span className="text-gray-600 dark:text-gray-400">{t('profile.title')}</span>
                </nav>

                {/* Profile Hero Card */}
                <div className="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
                    <div className="relative h-32 bg-gradient-to-br from-[#2d2480] via-[#4034AA] to-[#7B6EFF] overflow-hidden rounded-t-2xl">
                        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/10" />
                        <div className="absolute -bottom-12 -left-6 w-48 h-48 rounded-full bg-white/5" />
                        <div className="absolute top-4 right-16 w-16 h-16 rounded-full bg-white/10" />
                    </div>
                    <div className="relative bg-white dark:bg-gray-900 rounded-b-2xl px-6 pb-6">
                        <div className="flex items-end justify-between gap-4">
                            <div className="flex items-end gap-4">
                                <div className="relative z-10 w-24 h-24 -mt-12 rounded-2xl bg-gradient-to-br from-[#5B50D6] to-[#8A84E2] flex items-center justify-center shadow-xl border-4 border-white dark:border-gray-900 shrink-0">
                                    <User size={40} className="text-white" />
                                </div>
                                <div className="pb-1 space-y-1">
                                    <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 leading-tight">{userInfo?.username}</h1>
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeStyles[role] ?? badgeStyles['user-free']}`}>
                                        <BadgeIcon size={11} />
                                        {getRoleLabel(role, t)}
                                    </span>
                                </div>
                            </div>
                            <button id="edit-profile-btn" onClick={() => setEditOpen(true)} className="mb-1 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B50D6] text-white text-sm font-medium hover:bg-[#4a40b3] transition-all shadow-md shadow-[#5B50D6]/25 active:scale-95 shrink-0">
                                <Pencil size={14} />
                                {t('profile.editProfile')}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Account Info */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">{t('profile.title')}</h2>
                    <InfoRow icon={User} label={t('components.forms.username')} value={userInfo?.username ?? '—'} accent="bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20" />
                    <InfoRow icon={Mail} label={t('profile.email')} value={userInfo?.email ?? t('profile.noEmail')} />
                    <InfoRow icon={BadgeIcon} label={t('dashboard.accountType')} value={getRoleLabel(role, t)} />
                </div>

                {/* Token Quota */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
                    <div className="flex items-center gap-2 mb-5">
                        <div className="p-2 rounded-lg bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20">
                            <Coins size={16} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                        </div>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">{t('dashboard.tokenQuota')}</h2>
                    </div>
                    <div className="flex items-end justify-between mb-3">
                        <div>
                            <span className="text-4xl font-bold text-gray-800 dark:text-gray-100">{remaining !== null ? fmtNum(remaining) : '—'}</span>
                            <span className="text-gray-400 dark:text-gray-500 text-sm ml-2">/ {fmtNum(totalQuota)}</span>
                        </div>
                        {percentRemaining !== null && (
                            <span className={`text-sm font-bold px-2.5 py-1 rounded-lg ${percentUsed >= 90 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : percentUsed >= 70 ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-[#5B50D6]/10 text-[#5B50D6] dark:bg-[#5B50D6]/20 dark:text-[#8A84E2]'}`}>
                                {percentRemaining}% {t('components.graph.remaining')}
                            </span>
                        )}
                    </div>
                    <div className="h-2.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden mb-3">
                        {isFinite(totalQuota) && remaining !== null ? (
                            <div className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700`} style={{ width: `${percentRemaining ?? 100}%` }} />
                        ) : (
                            <div className="h-full rounded-full bg-gradient-to-r from-[#5B50D6] to-[#8A84E2]" style={{ width: '100%' }} />
                        )}
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
                        <span>{t('components.graph.used')}: {usedTokens !== null ? fmtNum(usedTokens) : '—'}</span>
                        <span>{t('components.graph.remaining')}: {remaining !== null ? fmtNum(remaining) : '—'}</span>
                    </div>
                    {percentUsed >= 90 && <p className="mt-3 text-xs text-red-500 dark:text-red-400 font-medium">{t('dashboard.quotaWarningDanger')}</p>}
                    {percentUsed >= 70 && percentUsed < 90 && <p className="mt-3 text-xs text-amber-500 dark:text-amber-400 font-medium">{t('dashboard.quotaWarning')}</p>}
                </div>

                {/* Usage Stats */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">{t('profile.usageStats')}</h2>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-[#5B50D6]/10 dark:to-[#5B50D6]/5 border border-violet-100 dark:border-[#5B50D6]/20">
                            <div className="p-2.5 rounded-xl bg-[#5B50D6]/15 dark:bg-[#5B50D6]/25"><FileText size={18} className="text-[#5B50D6] dark:text-[#8A84E2]" /></div>
                            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">—</p>
                            <p className="text-xs text-center text-gray-500 dark:text-gray-400 leading-tight">{t('profile.totalDocs')}</p>
                        </div>
                        <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/10 dark:to-amber-900/5 border border-amber-100 dark:border-amber-800/30">
                            <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/30"><Zap size={18} className="text-amber-600 dark:text-amber-400" /></div>
                            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">—</p>
                            <p className="text-xs text-center text-gray-500 dark:text-gray-400 leading-tight">{t('dashboard.totalChecks')}</p>
                        </div>
                        <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/10 dark:to-emerald-900/5 border border-emerald-100 dark:border-emerald-800/30">
                            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30"><Check size={18} className="text-emerald-600 dark:text-emerald-400" /></div>
                            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">—</p>
                            <p className="text-xs text-center text-gray-500 dark:text-gray-400 leading-tight">{t('dashboard.correctedErrors')}</p>
                        </div>
                    </div>
                    {getProficiency() && (
                        <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-[#5B50D6]/8 to-[#8A84E2]/8 dark:from-[#5B50D6]/15 dark:to-[#8A84E2]/10 border border-[#5B50D6]/15 flex items-center gap-2.5">
                            <Zap size={14} className="text-[#5B50D6] dark:text-[#8A84E2] shrink-0" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                                {t('profile.proficiencyLevel')}: <span className="font-bold text-[#5B50D6] dark:text-[#8A84E2]">{getProficiency()}</span>
                            </span>
                        </div>
                    )}
                </div>

                {/* Quick Nav */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Link to="/dashboard" className="group flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md hover:border-[#5B50D6]/30 transition-all">
                        <div className="p-2.5 rounded-xl bg-[#5B50D6]/10 dark:bg-[#5B50D6]/20 group-hover:bg-[#5B50D6]/20 transition-colors">
                            <LayoutDashboard size={18} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors">{t('dashboard.title')}</span>
                        <ChevronRight size={15} className="ml-auto text-gray-300 dark:text-gray-600 group-hover:text-[#5B50D6] transition-colors" />
                    </Link>
                    <Link to="/docs" className="group flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md hover:border-emerald-300/50 transition-all">
                        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 group-hover:bg-emerald-100 transition-colors">
                            <FileText size={18} className="text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{t('components.document.manageDocs')}</span>
                        <ChevronRight size={15} className="ml-auto text-gray-300 dark:text-gray-600 group-hover:text-emerald-500 transition-colors" />
                    </Link>
                </div>

            </div>

            <EditUsernameModal isOpen={editOpen} onClose={() => setEditOpen(false)} currentUsername={userInfo?.username} />
        </div>
    );
};

export default ProfilePage;
