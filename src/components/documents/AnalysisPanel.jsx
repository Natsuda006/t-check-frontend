import React from 'react';
import { Sparkles, FileText, Check, X, Zap, Clock, TrendingUp } from 'lucide-react';
import { Button } from '../common/Buttons';
import { useTranslation } from 'react-i18next';

/* ── Skeleton helpers ───────────────────────────────────────── */
const SkeletonLine = ({ className = '' }) => (
    <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-md ${className}`} />
);

const AnalysisSkeleton = () => (
    <div className="space-y-4 p-1">
        {[1, 2, 3].map(i => (
            <div key={i} className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3 shadow-sm">
                <div className="flex gap-2">
                    <SkeletonLine className="h-6 w-20 rounded-lg" />
                    <SkeletonLine className="h-6 w-24 rounded-lg" />
                </div>
                <SkeletonLine className="h-12 w-full rounded-xl" />
                <div className="flex gap-2">
                    <SkeletonLine className="h-8 flex-1 rounded-xl" />
                    <SkeletonLine className="h-8 flex-1 rounded-xl" />
                </div>
            </div>
        ))}
    </div>
);

/* ── Score bar helper ───────────────────────────────────────── */
const scoreColor = (s) =>
    s > 80
        ? { bar: 'from-green-400 to-emerald-500', text: 'text-green-500', badge: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800/50' }
        : s > 50
            ? { bar: 'from-yellow-400 to-amber-500', text: 'text-yellow-500', badge: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50' }
            : { bar: 'from-red-400 to-rose-500', text: 'text-red-500', badge: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50' };

/**
 * AnalysisPanel — Right sidebar: token quota, tab switcher, analysis panel
 */
const AnalysisPanel = ({
    remainingTokens,
    tokenLimit,
    roleLabel,
    username,
    activeTab,
    onTabChange,
    lastCheckMetadata,
    calculateScore,
    fullContent,
    issues,
    history,
    isGuest,
    onApply,
    onIgnore,
    isOpenMobile,
    onCloseMobile,
    isChecking,
}) => {
    const { t } = useTranslation();
    const score = calculateScore();
    const colors = scoreColor(score);
    const tokenPct = Math.min(100, ((remainingTokens ?? 0) / tokenLimit) * 100);

    return (
        <aside className={`
            fixed inset-y-0 right-0 z-40 w-full sm:w-[380px] lg:w-[340px] shrink-0
            bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800
            flex flex-col shadow-2xl transition-transform duration-300 transform
            lg:transform-none lg:static lg:h-full lg:shadow-[-4px_0_20px_-5px_rgba(0,0,0,0.08)] lg:z-20
            ${isOpenMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
        `}>

            {/* ── Mobile Header ── */}
            <div className="flex lg:hidden items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-2.5 font-bold text-gray-900 dark:text-gray-100">
                    <div className="w-7 h-7 bg-gradient-to-br from-[#5B50D6] to-[#7C74E4] rounded-lg flex items-center justify-center shadow-sm">
                        <Sparkles size={14} className="text-white" />
                    </div>
                    {t('editor.recommendations')}
                </div>
                <button
                    onClick={onCloseMobile}
                    className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full transition-colors"
                >
                    <X size={16} className="text-gray-600 dark:text-gray-300" />
                </button>
            </div>

            {/* ── Token Quota ── */}
            <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                <div className="p-3.5 bg-gradient-to-br from-[#5B50D6]/8 to-[#7C74E4]/5 dark:from-[#5B50D6]/15 dark:to-transparent rounded-2xl border border-[#5B50D6]/12 dark:border-[#5B50D6]/20">
                    <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-1.5 text-[#5B50D6] dark:text-[#8A84E2]">
                            <Zap size={13} className="fill-current" />
                            <span className="text-[10px] font-extrabold uppercase tracking-wider">{t('editor.quota')}</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#5B50D6] dark:text-[#8A84E2] bg-white dark:bg-gray-800 px-2.5 py-0.5 rounded-full shadow-sm border border-[#5B50D6]/10">
                            {(remainingTokens ?? '…').toLocaleString()} / {tokenLimit.toLocaleString()}
                        </span>
                    </div>

                    {/* Progress bar */}
                    <div className="h-1.5 w-full bg-gray-200/60 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                                tokenPct > 40
                                    ? 'bg-gradient-to-r from-[#5B50D6] to-[#7C74E4] shadow-[0_0_8px_rgba(91,80,214,0.5)]'
                                    : tokenPct > 15
                                        ? 'bg-gradient-to-r from-yellow-400 to-amber-500'
                                        : 'bg-gradient-to-r from-red-400 to-rose-500'
                            }`}
                            style={{ width: `${tokenPct}%` }}
                        />
                    </div>

                    <div className="flex items-center justify-between mt-2.5 px-0.5">
                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tight bg-white dark:bg-gray-800 px-2 py-0.5 rounded-md shadow-sm border border-gray-100 dark:border-gray-700">
                            {roleLabel}
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400">
                            {username || 'ผู้เยี่ยมชม'}
                        </span>
                    </div>
                </div>
            </div>

            {/* ── Tab Switcher ── */}
            <div className="flex border-b border-gray-100 dark:border-gray-800 p-2 gap-2 bg-gray-50 dark:bg-gray-950 shrink-0">
                {[
                    { key: 'errors', label: t('editor.recommendations'), count: issues.length, icon: <Sparkles size={13} /> },
                    { key: 'history', label: t('editor.history'), count: history.length, icon: <Clock size={13} /> },
                ].map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => onTabChange(tab.key)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                            activeTab === tab.key
                                ? 'bg-white dark:bg-gray-800 shadow-sm text-[#5B50D6] dark:text-[#8A84E2] ring-1 ring-gray-200/80 dark:ring-gray-700'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-white/60 dark:hover:bg-gray-800/60'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                            activeTab === tab.key
                                ? 'bg-[#5B50D6]/10 dark:bg-[#8A84E2]/15 text-[#5B50D6] dark:text-[#8A84E2]'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                        }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* ── Doc Status & Score ── */}
            {lastCheckMetadata && !isChecking && (
                <div className="px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                            <TrendingUp size={10} />
                            {t('editor.docStatus', 'สถานะเอกสาร')}
                        </span>
                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${colors.badge}`}>
                            {score > 80 && <Check size={10} strokeWidth={3} />}
                            {score > 80 ? t('editor.excellent') : score > 50 ? t('editor.needsImprovement') : t('editor.urgentFix')}
                        </div>
                    </div>

                    {/* Score bar */}
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{t('editor.qualityScore')}</span>
                        <span className={`text-xl font-black ${colors.text}`}>
                            {score}<span className="text-[10px] text-gray-400 font-bold ml-0.5">/100</span>
                        </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 bg-gradient-to-r ${colors.bar}`}
                            style={{ width: `${score}%` }}
                        />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-2 mt-3">
                        <div className="flex flex-col bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700/50">
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">{t('editor.chars')}</span>
                            <span className="text-xs font-bold text-gray-800 dark:text-gray-200 mt-0.5">{fullContent.length.toLocaleString()}</span>
                        </div>
                        <div className="flex flex-col bg-[#5B50D6]/5 dark:bg-[#5B50D6]/10 p-2.5 rounded-xl border border-[#5B50D6]/10 dark:border-[#5B50D6]/20">
                            <span className="text-[9px] font-bold text-[#5B50D6]/70 dark:text-[#8A84E2]/70 uppercase tracking-tight">{t('editor.recommendations')}</span>
                            <span className="text-xs font-bold text-[#5B50D6] dark:text-[#8A84E2] mt-0.5">{issues.length} {t('editor.points')}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Content Panel ── */}
            <div className="flex-1 p-4 overflow-y-auto pb-20 lg:pb-8 custom-scrollbar scroll-smooth">
                {isChecking ? (
                    <AnalysisSkeleton />
                ) : activeTab === 'errors' ? (
                    issues.length > 0 ? (
                        <div className="space-y-3">
                            {issues.map((issue, idx) => (
                                <div
                                    key={idx}
                                    className="p-4 bg-white dark:bg-gray-800 hover:bg-gray-50/80 dark:hover:bg-gray-800/90 transition-all duration-200 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md group animate-in fade-in slide-in-from-right-4"
                                    style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'backwards' }}
                                >
                                    {/* Error → Suggestion */}
                                    <div className="flex flex-col gap-1.5 mb-3">
                                        <span className="text-red-600 dark:text-red-400 line-through text-xs font-semibold bg-red-50 dark:bg-red-900/20 px-2.5 py-1 rounded-lg w-fit border border-red-100 dark:border-red-900/40">
                                            {issue.span}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 ml-2" />
                                            <span className="text-green-700 dark:text-green-300 font-bold text-sm bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-lg w-fit shadow-sm border border-green-100 dark:border-green-900/30 flex items-center gap-1">
                                                <Sparkles size={11} className="text-green-500 shrink-0" />
                                                {issue.replacement}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Reason */}
                                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 leading-relaxed bg-gray-50 dark:bg-gray-900/40 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
                                        {issue.reason}
                                    </p>

                                    {/* Actions */}
                                    {!isGuest && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => onIgnore(issue.id)}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                                            >
                                                <X size={13} strokeWidth={3} /> {t('common.ignore')}
                                            </button>
                                            <button
                                                onClick={() => onApply(issue)}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-sm shadow-green-500/25 hover:shadow-green-500/40 transition-all"
                                            >
                                                <Check size={13} strokeWidth={3} /> {t('common.apply')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        /* Empty errors state */
                        <div className="h-full flex flex-col items-center justify-center text-center min-h-[300px] px-4 gap-4">
                            <div className="relative">
                                <div className="w-20 h-20 bg-gradient-to-br from-[#5B50D6]/12 to-[#7C74E4]/6 dark:from-[#5B50D6]/20 dark:to-[#5B50D6]/5 rounded-3xl flex items-center justify-center border border-[#5B50D6]/15 dark:border-[#5B50D6]/25 shadow-sm">
                                    <Sparkles size={36} strokeWidth={1.25} className="text-[#5B50D6]/60 dark:text-[#8A84E2]/60" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
                                    <Check size={12} strokeWidth={3} className="text-green-500" />
                                </div>
                            </div>
                            <div>
                                <p className="font-bold text-sm text-gray-700 dark:text-gray-300">
                                    {t('editor.noErrors') || 'ไม่พบข้อผิดพลาด'}
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 leading-relaxed max-w-[180px] mx-auto">
                                    พิมพ์ข้อความแล้วกด ตรวจสอบ เพื่อวิเคราะห์
                                </p>
                            </div>
                        </div>
                    )
                ) : (
                    /* History tab */
                    history.length > 0 ? (
                        <div className="space-y-3">
                            {history.map((item, idx) => {
                                const timeStr = new Date(item.correctedAt || item.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
                                return (
                                    <div key={idx} className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all">
                                        <div className="flex items-center justify-between mb-2.5">
                                            <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-900 px-2 py-0.5 rounded-full border border-gray-100 dark:border-gray-800">
                                                {timeStr}
                                            </span>
                                            <span className="text-[10px] bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border border-green-100 dark:border-green-800/30">
                                                <Check size={9} strokeWidth={3} /> แก้ไขแล้ว
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
                                            <span className="text-red-500 dark:text-red-400 line-through text-xs font-semibold">{item.span}</span>
                                            <span className="text-gray-400 dark:text-gray-600 text-xs shrink-0">→</span>
                                            <span className="text-green-600 dark:text-green-400 font-bold text-sm">{item.replacement}</span>
                                        </div>
                                        {item.reason && (
                                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-2.5 leading-relaxed">{item.reason}</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        /* Empty history state */
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500 min-h-[300px] px-4">
                            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-3xl flex items-center justify-center mb-4 border border-gray-100 dark:border-gray-700">
                                <FileText size={40} strokeWidth={1.25} className="text-gray-400/70 dark:text-gray-600" />
                            </div>
                            <p className="font-semibold text-sm max-w-[200px] leading-relaxed">
                                {t('editor.noHistory') || 'ยังไม่มีประวัติการแก้ไขในเซสชันนี้'}
                            </p>
                        </div>
                    )
                )}
            </div>
        </aside>
    );
};

export default AnalysisPanel;
