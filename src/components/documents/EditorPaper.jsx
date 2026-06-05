import React, { useRef, useEffect, useCallback } from 'react';
import { X, Plus, Loader2, Sparkles, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/* ── A4 page constants (96 dpi) ─────────────────────────────── */
const A4_PAGE_H   = 1056; // px – total page card  (11 in × 96)
const A4_PADDING  = 96;   // px – top/bottom content padding (md:p-[96px])
const A4_CONTENT_H = A4_PAGE_H - A4_PADDING * 2; // 864 px – textarea height

/* ── Word / char count helper ───────────────────────────────── */
const countWords = (text) => {
    if (!text || !text.trim()) return 0;
    const latin = text.replace(/[\u0E00-\u0E7F]+/g, '').trim().split(/\s+/).filter(Boolean).length;
    const thai  = (text.match(/[\u0E00-\u0E7F]+/g) || []).length;
    return latin + thai;
};

/**
 * findSplitPoint – binary-search the largest text prefix that fits
 * inside `maxH` px, then snap backward to a newline or space.
 */
const findSplitPoint = (text, maxH, refEl) => {
    const div = document.createElement('div');
    const cs  = refEl ? window.getComputedStyle(refEl) : null;
    const w   = refEl ? `${refEl.offsetWidth}px` : '624px';
    Object.assign(div.style, {
        position:   'absolute',
        top:        '-99999px',
        left:       '-99999px',
        width:      w,
        whiteSpace: 'pre-wrap',
        wordWrap:   'break-word',
        fontFamily: cs?.fontFamily || 'inherit',
        fontSize:   cs?.fontSize   || '1.125rem',
        lineHeight: cs?.lineHeight || '1.75rem',
        padding:    cs?.padding    || '0',
        border:     cs?.border     || 'none',
        boxSizing:  cs?.boxSizing  || 'border-box',
        visibility: 'hidden',
    });
    document.body.appendChild(div);

    let lo = 0, hi = text.length;
    while (lo < hi - 1) {
        const mid = Math.floor((lo + hi) / 2);
        div.textContent = text.slice(0, mid);
        if (div.getBoundingClientRect().height <= maxH) lo = mid;
        else hi = mid;
    }
    document.body.removeChild(div);

    // Snap to natural break
    const threshold  = Math.floor(lo * 0.5);
    const nlAt       = text.lastIndexOf('\n', lo);
    const spAt       = text.lastIndexOf(' ',  lo);
    if (nlAt >= threshold) return nlAt + 1;
    if (spAt >= threshold) return spAt + 1;
    return lo;
};

/* ── Component ───────────────────────────────────────────────── */
const EditorPaper = ({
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
    const textareaRefs   = useRef([]);
    const pendingOverflow = useRef(null); // { afterIdx, content }

    // After onAddPage() triggers a re-render, fill the new empty page
    useEffect(() => {
        if (!pendingOverflow.current) return;
        const { afterIdx, content } = pendingOverflow.current;
        const newIdx = afterIdx + 1;
        if (pages[newIdx] !== undefined && pages[newIdx] === '') {
            onPageChange(newIdx, content);
            pendingOverflow.current = null;
            setTimeout(() => {
                const el = textareaRefs.current[newIdx];
                if (el) { el.focus(); el.setSelectionRange(0, 0); }
            }, 30);
        }
    }, [pages.length]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleChange = useCallback((idx, value, el) => {
        onPageChange(idx, value);
        if (!el) return;

        // Measure natural height
        el.style.height = 'auto';
        const natural = el.scrollHeight;
        el.style.height = `${A4_CONTENT_H}px`;

        if (natural <= A4_CONTENT_H + 4) return; // fits — done

        // Content overflows → split
        const splitAt  = findSplitPoint(value, A4_CONTENT_H, el);
        const thisPage = value.slice(0, splitAt).trimEnd();
        const overflow = value.slice(splitAt).trimStart();

        onPageChange(idx, thisPage);

        if (!overflow) return;

        if (pages[idx + 1] !== undefined) {
            const sep = pages[idx + 1].length > 0 ? '\n' : '';
            onPageChange(idx + 1, overflow + sep + pages[idx + 1]);
        } else {
            pendingOverflow.current = { afterIdx: idx, content: overflow };
            onAddPage();
        }
    }, [pages, onPageChange, onAddPage]);

    const fullContent = pages.join('\n--- PAGE BREAK ---\n');
    const totalWords  = countWords(fullContent);
    const totalChars  = fullContent.replace(/\n--- PAGE BREAK ---\n/g, '').length;

    return (
        <div className="w-full flex flex-col items-center p-2 sm:p-6 md:p-12 bg-[#F0F0F0] dark:bg-[#0D0D0D] transition-colors relative">
            <div className="w-full flex flex-col items-center gap-6 sm:gap-10 py-4 sm:py-8 lg:py-6 max-w-[100vw]">

                {/* Loading overlay */}
                {isLoadingDoc && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 dark:bg-gray-950/70 backdrop-blur-md">
                        <div className="bg-white dark:bg-gray-900 px-10 py-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 border border-gray-100 dark:border-gray-800">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5B50D6] to-[#7C74E4] flex items-center justify-center shadow-lg shadow-[#5B50D6]/30">
                                <Loader2 size={24} className="animate-spin text-white" />
                            </div>
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">กำลังโหลดเอกสาร...</span>
                        </div>
                    </div>
                )}

                {/* Checking skeleton */}
                {isChecking && issues.length === 0 && (
                    <div
                        className="w-full max-w-full sm:max-w-[816px] bg-white dark:bg-[#1A1A1A]
                            shadow-[0_4px_6px_-1px_rgba(0,0,0,0.07),0_20px_60px_-10px_rgba(0,0,0,0.12)]
                            dark:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3),0_20px_60px_-10px_rgba(0,0,0,0.5)]
                            border border-gray-200/80 dark:border-gray-800
                            p-6 sm:p-12 md:p-[96px] flex flex-col gap-6 relative overflow-hidden sm:rounded-md"
                        style={{ height: `${A4_PAGE_H}px` }}
                    >
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent z-10 pointer-events-none" />
                        <div className="h-7 bg-gray-100 dark:bg-gray-800 rounded-lg w-2/3 animate-pulse" />
                        <div className="space-y-3 mt-2">
                            {[100, 90, 95, 85, 92, 78, 88, 96].map((w, i) => (
                                <div key={i} className="h-4 bg-gray-100 dark:bg-gray-800 rounded-md animate-pulse" style={{ width: `${w}%`, animationDelay: `${i * 80}ms` }} />
                            ))}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center bg-white/20 dark:bg-gray-900/30 backdrop-blur-[2px]">
                            <div className="bg-white/98 dark:bg-gray-900/98 px-8 py-6 rounded-2xl shadow-2xl flex flex-col items-center gap-3 border border-gray-100 dark:border-gray-800">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5B50D6] to-[#7C74E4] flex items-center justify-center shadow-lg shadow-[#5B50D6]/30 animate-pulse">
                                    <Sparkles size={22} className="text-white" />
                                </div>
                                <span className="text-sm font-bold text-gray-900 dark:text-white">{t('editor.aiAnalyzing')}</span>
                                <div className="flex gap-1.5 mt-1">
                                    {[0, 1, 2].map(i => (
                                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#5B50D6] animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Pages */}
                {pages.map((pageContent, idx) => {
                    let offset = 0;
                    for (let i = 0; i < idx; i++) offset += pages[i].length + 18;

                    const isEmpty = !pageContent || !pageContent.trim();

                    return (
                        <div
                            key={idx}
                            id={`page-${idx}`}
                            className="relative w-full max-w-[100vw] sm:max-w-[816px] bg-white dark:bg-[#1A1A1A]
                                shadow-[0_4px_6px_-1px_rgba(0,0,0,0.06),0_20px_60px_-10px_rgba(0,0,0,0.10)]
                                dark:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3),0_20px_60px_-10px_rgba(0,0,0,0.5)]
                                border border-gray-200/70 dark:border-gray-700/50
                                sm:rounded-md flex flex-col
                                transition-all duration-300 group overflow-hidden"
                            style={{ height: `${A4_PAGE_H}px` }}
                        >
                            {/* Page top rule line */}
                            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#5B50D6]/30 via-[#7C74E4]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

                            {/* Remove page button */}
                            {pages.length > 1 && (
                                <button
                                    onClick={() => onRemovePage(idx)}
                                    className="absolute top-3 right-3 z-20 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                                    title="ลบหน้านี้"
                                >
                                    <X size={16} />
                                </button>
                            )}

                            {/* Page number badge */}
                            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-600 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full border border-gray-200 dark:border-gray-700 select-none">
                                    หน้า {idx + 1}
                                </span>
                            </div>

                            {/* Content area — fills remaining space */}
                            <div className="flex-1 p-4 sm:p-12 md:p-[96px] relative w-full min-h-0">
                                <div className="relative w-full h-full text-base sm:text-lg leading-relaxed sm:leading-loose font-sans text-gray-800 dark:text-gray-200">

                                    {/* Empty state */}
                                    {isEmpty && !isChecking && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none select-none">
                                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center opacity-60">
                                                <FileText size={28} className="text-gray-400 dark:text-gray-600" strokeWidth={1.5} />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-semibold text-gray-400 dark:text-gray-600">
                                                    {idx === 0 ? 'เริ่มพิมพ์เพื่อสร้างเอกสาร' : 'หน้าใหม่ว่างเปล่า'}
                                                </p>
                                                <p className="text-xs text-gray-300 dark:text-gray-700 mt-1">
                                                    {idx === 0 ? 'หรือนำเข้าไฟล์จาก Toolbar ด้านบน' : 'เริ่มพิมพ์เนื้อหาที่นี่'}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Highlight layer */}
                                    <div
                                        className="pointer-events-none whitespace-pre-wrap break-words text-transparent z-0 absolute inset-0"
                                        style={{ fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 'inherit', padding: 0 }}
                                    >
                                        {renderHighlight(pageContent, offset)}
                                    </div>

                                    {/* Textarea — fixed to A4 content height, overflow hidden */}
                                    <textarea
                                        ref={el => textareaRefs.current[idx] = el}
                                        className="relative w-full h-full bg-transparent outline-none resize-none z-10 whitespace-pre-wrap break-words overflow-hidden"
                                        style={{
                                            caretColor:  'currentColor',
                                            fontFamily:  'inherit',
                                            fontSize:    'inherit',
                                            lineHeight:  'inherit',
                                            height:      `${A4_CONTENT_H}px`,
                                        }}
                                        value={pageContent}
                                        onChange={(e) => handleChange(idx, e.target.value, e.target)}
                                        spellCheck={false}
                                    />
                                </div>
                            </div>

                            {/* Page footer: word / char count */}
                            <div className="shrink-0 px-4 sm:px-12 py-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <span className="text-[10px] text-gray-400 dark:text-gray-600 select-none">
                                    {countWords(pageContent).toLocaleString()} คำ · {pageContent.length.toLocaleString()} ตัวอักษร
                                </span>
                                {issues.length > 0 && (
                                    <span className="text-[10px] text-red-400 dark:text-red-500 font-semibold flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 dark:bg-red-500 animate-pulse inline-block" />
                                        {issues.length} จุดที่ควรแก้ไข
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Status bar */}
                <div className="w-full max-w-[816px] flex items-center justify-between px-1 -mt-4">
                    <span className="text-xs text-gray-400 dark:text-gray-600 select-none">
                        {pages.length} หน้า · {totalWords.toLocaleString()} คำ · {totalChars.toLocaleString()} ตัวอักษร
                    </span>
                    {issues.length > 0 && (
                        <span className="text-xs text-amber-500 dark:text-amber-400 font-semibold">
                            พบ {issues.length} จุดที่ควรตรวจสอบ
                        </span>
                    )}
                </div>

                {/* Add page button */}
                <button
                    onClick={onAddPage}
                    className="bg-white/60 dark:bg-gray-900/60 hover:bg-white dark:hover:bg-[#1A1A1A] border-2 border-dashed border-gray-300 dark:border-gray-700 w-full max-w-[90vw] sm:max-w-[816px] py-8 sm:py-12 rounded-2xl flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-[#5B50D6] dark:hover:text-[#8A84E2] hover:border-[#5B50D6]/40 dark:hover:border-[#8A84E2]/40 transition-all duration-200 group backdrop-blur-sm"
                >
                    <div className="bg-white dark:bg-gray-800 p-3 rounded-full shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-200 border border-gray-100 dark:border-gray-700">
                        <Plus size={22} className="text-gray-400 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors" />
                    </div>
                    <span className="font-semibold text-sm">{t('editor.addNewPage')}</span>
                </button>

                {/* Bottom spacer */}
                <div className="h-16" />
            </div>
        </div>
    );
};

export default EditorPaper;
