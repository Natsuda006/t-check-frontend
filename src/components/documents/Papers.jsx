import React from 'react';
import { X, Plus, Loader2, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Papers — Multi-page paper-style editor area
 *
 * Props:
 *   pages              {string[]}  — ข้อความแต่ละหน้า
 *   issues             {object[]}  — ปัญหาที่ตรวจพบ (สำหรับ highlight)
 *   isLoadingDoc       {boolean}
 *   isChecking         {boolean}
 *   onPageChange       (index, content) => void
 *   onAddPage          () => void
 *   onRemovePage       (index) => void
 *   renderHighlight    (pageContent, offset) => ReactNode
 */
const Papers = ({
    pages,
    issues,
    isLoadingDoc,
    isChecking,
    onPageChange,
    onAddPage,
    onRemovePage,
    renderHighlight,
}) => {
    const { t } = useTranslation();

    return (
        <div className="flex-1 w-full flex flex-col items-center p-4 sm:p-6 md:p-12 bg-[#F8F9FA] dark:bg-gray-950/80 transition-colors custom-scrollbar scroll-smooth relative min-h-[calc(100vh-57px)]">

            {/* Transformation Wrapper for Mobile Scalability */}
            <div className="w-full flex flex-col items-center gap-10 origin-top transform scale-[0.95] sm:scale-100 md:scale-100 py-8 lg:py-4 transition-transform duration-500">

                {/* Loading Overlay */}
                {isLoadingDoc && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm">
                        <Loader2 size={48} className="animate-spin text-[#5B50D6]" />
                    </div>
                )}

                {/* AI Checking Skeleton */}
                {isChecking && issues.length === 0 && (
                    <div className="w-full max-w-[816px] min-h-[1056px] bg-white dark:bg-gray-900 shadow-xl border border-gray-100 dark:border-gray-800 p-20 flex flex-col gap-8 animate-pulse relative overflow-hidden">
                        <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded-lg w-3/4"></div>
                        <div className="space-y-4">
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-full"></div>
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-full"></div>
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-5/6"></div>
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-full"></div>
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-4/6"></div>
                        </div>
                        <div className="space-y-4 mt-8">
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-full"></div>
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-full"></div>
                            <div className="h-4 bg-gray-50 dark:bg-gray-800/50 rounded w-3/4"></div>
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center bg-white/10 backdrop-blur-[1px]">
                            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 border border-gray-100 dark:border-gray-800 scale-110">
                                <div className="relative">
                                    <Sparkles size={32} className="text-[#5B50D6] animate-pulse" />
                                    <div className="absolute -inset-2 bg-[#5B50D6]/20 blur-xl rounded-full animate-ping"></div>
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">{t('editor.aiAnalyzing')}</span>
                                    <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">{t('editor.pleaseWait')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Pages */}
                {pages.map((pageContent, idx) => {
                    let offset = 0;
                    for (let i = 0; i < idx; i++) {
                        offset += pages[i].length + 18; // '[---PAGE_BREAK---]' length
                    }

                    return (
                        <div
                            key={idx}
                            id={`page-${idx}`}
                            className="relative w-full max-w-[816px] min-h-[1056px] bg-white dark:bg-gray-900 shadow-2xl dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] border border-[#C7C7C7] dark:border-gray-800 p-6 sm:p-16 md:p-[96px] flex flex-col transition-all duration-300 group hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)]"
                        >
                            {/* Page Number Badge */}
                            <div className="absolute -left-12 top-0 h-full hidden xl:flex flex-col items-center py-10 opacity-20 group-hover:opacity-100 transition-opacity">
                                <div className="sticky top-20 flex flex-col items-center gap-2">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#5B50D6] dark:text-[#8A84E2]">{t('editor.page')}</span>
                                    <span className="text-2xl font-black text-gray-300 dark:text-gray-700">{idx + 1}</span>
                                </div>
                            </div>

                            {/* Remove Page Button */}
                            {pages.length > 1 && (
                                <button
                                    onClick={() => onRemovePage(idx)}
                                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all opacity-100 sm:opacity-40 sm:group-hover:opacity-100 bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm border border-gray-100 dark:border-gray-800"
                                    title={t('editor.removePage')}
                                >
                                    <X size={18} />
                                </button>
                            )}

                            <div className="relative w-full h-full text-lg leading-relaxed font-sans text-gray-800 dark:text-gray-200 min-h-[800px]">
                                {/* Highlight Backdrop */}
                                <div
                                    className="absolute inset-0 pointer-events-none whitespace-pre-wrap break-words text-transparent z-0 p-0 m-0 border-none outline-none overflow-hidden"
                                    aria-hidden="true"
                                    style={{
                                        fontFamily: 'inherit',
                                        fontSize: 'inherit',
                                        lineHeight: 'inherit',
                                        letterSpacing: 'inherit',
                                        boxSizing: 'border-box',
                                        wordBreak: 'break-all',
                                        overflowWrap: 'break-word',
                                    }}
                                >
                                    {renderHighlight(pageContent, offset)}
                                    <span className="invisible">{'\n'}</span>
                                </div>

                                {/* Page Textarea */}
                                <textarea
                                    className="absolute inset-0 w-full h-full bg-transparent outline-none resize-none z-10 m-0 p-0 overflow-hidden whitespace-pre-wrap break-words transition-colors placeholder:text-gray-300 dark:placeholder:text-gray-700"
                                    placeholder={idx === 0 ? t('editor.startWriting') : t('editor.newPagePlaceholder')}
                                    value={pageContent}
                                    onChange={(e) => onPageChange(idx, e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Tab') {
                                            e.preventDefault();
                                            const textarea = e.target;
                                            const start = textarea.selectionStart;
                                            const end = textarea.selectionEnd;
                                            const indent = '    ';
                                            const newContent = pageContent.substring(0, start) + indent + pageContent.substring(end);
                                            onPageChange(idx, newContent);
                                            setTimeout(() => {
                                                textarea.selectionStart = textarea.selectionEnd = start + indent.length;
                                            }, 0);
                                        }
                                    }}
                                    spellCheck={false}
                                    style={{
                                        caretColor: 'currentColor',
                                        fontFamily: 'inherit',
                                        fontSize: 'inherit',
                                        lineHeight: 'inherit',
                                        letterSpacing: 'inherit',
                                        boxSizing: 'border-box',
                                        wordBreak: 'break-all',
                                        overflowWrap: 'break-word',
                                    }}
                                />
                            </div>

                            {/* Visual Footer */}
                            <div className="mt-auto pt-10 border-t border-gray-50 dark:border-gray-800/50 flex justify-between items-center opacity-30 text-[10px] font-medium uppercase tracking-widest text-gray-400">
                                <span>{t('editor.systemName')}</span>
                                <span>{t('editor.pageOf', { current: idx + 1, total: pages.length })}</span>
                            </div>
                        </div>
                    );
                })}

                {/* Add Page Button */}
                <button
                    onClick={onAddPage}
                    className="bg-white dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-800 w-full max-w-[816px] py-16 rounded-3xl flex flex-col items-center justify-center gap-4 text-gray-400 hover:text-[#5B50D6] dark:hover:text-[#8A84E2] hover:border-[#5B50D6] dark:hover:border-[#8A84E2] hover:bg-gray-50 dark:hover:bg-[#5B50D6]/5 transition-all group scale-95 hover:scale-100"
                >
                    <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-50 dark:bg-gray-800 group-hover:bg-[#5B50D6]/10 transition-colors">
                        <Plus size={24} />
                    </div>
                    <span className="font-bold text-sm">{t('editor.addNewPage')}</span>
                </button>
            </div>
        </div>
    );
};

export default Papers;
