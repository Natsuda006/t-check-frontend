import React from 'react';
import { Sparkles, FileText, Check, X, Zap } from 'lucide-react';
import { Button } from '../common/Buttons';
import { useTranslation } from 'react-i18next';

/**
 * DocumentBar — Right sidebar: token quota, tab switcher, analysis panel
 *
 * Props:
 *   remainingTokens    {number|null}
 *   tokenLimit         {number}
 *   roleLabel          {string}
 *   username           {string}
 *   activeTab          {'errors'|'history'}
 *   onTabChange        (tab) => void
 *   lastCheckMetadata  {object|null}
 *   calculateScore     () => number
 *   fullContent        {string}
 *   issues             {object[]}
 *   history            {object[]}
 *   isGuest            {boolean}
 *   onApply            (issue) => void
 *   onIgnore           (issueId) => void
 */
const DocumentBar = ({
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
}) => {
    const { t } = useTranslation();
    const score = calculateScore();

    return (
        <aside className="hidden lg:flex w-[340px] shrink-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex-col z-20 shadow-[-4px_0_15px_-5px_rgba(0,0,0,0.05)] transition-colors sticky top-0 h-[calc(100vh-57px)]">

            {/* Quota Section */}
            <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                <div className="p-4 bg-[#5B50D6]/5 dark:bg-[#5B50D6]/10 rounded-2xl border border-[#5B50D6]/10 transition-all hover:bg-[#5B50D6]/10">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-[#5B50D6] dark:text-[#8A84E2]">
                            <Zap size={14} className="fill-current" />
                            <span className="text-[11px] font-extrabold uppercase tracking-wider">{t('editor.quota')}</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#5B50D6] dark:text-[#8A84E2]">
                            {remainingTokens?.toLocaleString()} / {tokenLimit.toLocaleString()}
                        </span>
                    </div>
                    <div className="h-2 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
                        <div
                            className="h-full bg-gradient-to-r from-[#5B50D6] to-[#7C74E4] rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(91,80,214,0.3)]"
                            style={{ width: `${Math.min(100, ((remainingTokens ?? 0) / tokenLimit) * 100)}%` }}
                        ></div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{roleLabel}</span>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{username || 'ผู้เยี่ยมชม'}</span>
                    </div>
                </div>
            </div>

            {/* Tab Switcher */}
            <div className="flex border-b border-gray-200 dark:border-gray-800 p-2 gap-2 bg-gray-50 dark:bg-gray-950 transition-colors shrink-0">
                <Button
                    variant="tab"
                    onClick={() => onTabChange('errors')}
                    className={`flex-1 transition-all ${activeTab === 'errors'
                        ? 'bg-white dark:bg-gray-800 shadow-sm text-[#5B50D6] dark:text-[#8A84E2]'
                        : 'bg-transparent shadow-none text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                    {t('editor.recommendations')} ({issues.length})
                </Button>
                <Button
                    variant="tab"
                    onClick={() => onTabChange('history')}
                    className={`flex-1 transition-all ${activeTab === 'history'
                        ? 'bg-white dark:bg-gray-800 shadow-sm text-[#5B50D6] dark:text-[#8A84E2]'
                        : 'bg-transparent shadow-none text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                    {t('editor.history')} ({history.length})
                </Button>
            </div>

            {/* Doc Status & Score */}
            {lastCheckMetadata && (
                <div className="flex flex-col p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('editor.docStatus', 'สถานะเอกสาร')}</span>
                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${score > 80
                            ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                            : score > 50
                                ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
                                : 'bg-red-100 dark:bg-red-900/20 text-red-500 dark:text-red-400'}`}>
                            {score > 80 ? t('editor.excellent') : score > 50 ? t('editor.needsImprovement') : t('editor.urgentFix')}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{t('editor.qualityScore')}</span>
                                <span className={`text-xl font-black ${score > 80 ? 'text-green-500' : score > 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                                    {score}<span className="text-[10px] text-gray-400 font-bold ml-0.5">/100</span>
                                </span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-1000 ${score > 80 ? 'bg-green-500' : score > 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                    style={{ width: `${score}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-50 dark:border-gray-800">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{t('editor.chars')}</span>
                            <span className="text-xs font-bold dark:text-gray-200">{fullContent.length.toLocaleString()}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{t('editor.recommendations')}</span>
                            <span className="text-xs font-bold text-[#5B50D6] dark:text-[#8A84E2]">{issues.length} {t('editor.points')}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Panel */}
            <div className="flex-1 p-4 overflow-y-auto pb-8">
                {activeTab === 'errors' ? (
                    issues.length > 0 ? (
                        <div className="space-y-4">
                            {issues.map((issue, idx) => (
                                <div key={idx} className="p-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative group">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex flex-col gap-1 w-full relative">
                                            <span className="text-red-500 line-through text-xs font-medium bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded w-fit">{issue.span}</span>
                                            <span className="text-green-600 dark:text-green-400 font-bold text-sm bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded w-fit mt-1 shadow-sm">{issue.replacement}</span>
                                            <div className="absolute left-[38px] top-[14px] w-px h-[24px] bg-gray-200 dark:bg-gray-700 -z-10 transition-colors"></div>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4 leading-relaxed transition-colors">{issue.reason}</p>

                                    {!isGuest && (
                                        <div className="flex gap-2 w-full mt-2">
                                            <Button
                                                variant="outline"
                                                onClick={() => onIgnore(issue.id)}
                                                className="flex-1 py-2 text-xs font-bold rounded-lg border-red-200 dark:border-red-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-400 group-hover:shadow-md"
                                            >
                                                <X size={14} strokeWidth={3} className="mr-1" /> {t('common.ignore')}
                                            </Button>
                                            <Button
                                                variant="success"
                                                onClick={() => onApply(issue)}
                                                className="flex-1 py-2 text-xs font-bold rounded-lg group-hover:shadow-md"
                                            >
                                                <Check size={14} strokeWidth={3} className="mr-1" /> {t('common.apply')}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500">
                            <Sparkles size={48} strokeWidth={1.25} className="mb-4 text-[#5B50D6] dark:text-[#8A84E2]" />
                            <p className="font-medium text-sm">
                                {t('editor.noErrors')?.split('\n').map((line, i) => (
                                    <React.Fragment key={i}>{line}<br /></React.Fragment>
                                )) || 'No errors'}
                            </p>
                        </div>
                    )
                ) : (
                    history.length > 0 ? (
                        <div className="space-y-4">
                            {history.map((item, idx) => {
                                const timeStr = new Date(item.correctedAt || item.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
                                return (
                                    <div key={idx} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">{timeStr}</span>
                                            <span className="text-[10px] bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                                                <Check size={10} strokeWidth={3} /> แก้ไขแล้ว
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2 bg-gray-50 dark:bg-gray-900/50 p-2 rounded-lg transition-colors">
                                            <span className="text-red-500 line-through text-xs font-medium">{item.span}</span>
                                            <span className="text-gray-400 dark:text-gray-600 text-xs">→</span>
                                            <span className="text-green-600 dark:text-green-400 font-bold text-sm">{item.replacement}</span>
                                        </div>
                                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-3 transition-colors">{item.reason}</p>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500 opacity-60">
                            <FileText size={48} strokeWidth={1.25} className="mb-4" />
                            <p className="font-medium text-sm">{t('editor.noHistory')}</p>
                        </div>
                    )
                )}
            </div>
        </aside>
    );
};

export default DocumentBar;
