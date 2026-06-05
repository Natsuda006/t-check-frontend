import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, FileDown, Check, Sparkles, Languages } from 'lucide-react';

// Components
import EditorTools from '../../components/documents/EditorTools';
import EditorPaper from '../../components/documents/EditorPaper';
import AnalysisPanel from '../../components/documents/AnalysisPanel';
import DocumentModal from '../../components/documents/DocumentModal';
import { Button } from '../../components/common/Buttons';

// Hooks
import { useDocumentEditor } from './useDocumentEditor';

/* ── Tone option config ─────────────────────────────────────── */
const TONE_OPTIONS = [
    {
        key: 'strict',
        icon: '🏛️',
        gradient: 'from-blue-500/10 to-indigo-500/5',
        activeBorder: 'border-[#5B50D6]',
        activeBg: 'bg-[#5B50D6]/5 dark:bg-[#5B50D6]/10',
    },
    {
        key: 'casual',
        icon: '💬',
        gradient: 'from-purple-500/10 to-pink-500/5',
        activeBorder: 'border-purple-400',
        activeBg: 'bg-purple-50 dark:bg-purple-900/10',
    },
];

const DocsEditorPage = () => {
    const { t } = useTranslation();
    const editor = useDocumentEditor();
    const [isMobileAnalysisOpen, setIsMobileAnalysisOpen] = useState(false);
    const [savedAt, setSavedAt] = useState(null);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            const ctrl = e.ctrlKey || e.metaKey;
            if (ctrl && e.key === 'Enter') {
                e.preventDefault();
                editor.handleCheckGrammar();
            }
            if (ctrl && !e.shiftKey && e.key === 's') {
                e.preventDefault();
                editor.handleSave();
            }
            if (ctrl && e.key === 'o') {
                e.preventDefault();
                editor.setShowDocModal(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [editor]);

    // Track savedAt time
    useEffect(() => {
        if (editor.isDraftSaved) {
            const id = setTimeout(() => {
                setSavedAt(new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }));
            }, 0);
            return () => clearTimeout(id);
        }
    }, [editor.isDraftSaved]);

    const renderHighlight = (pageContent, pageOffset) => {
        if (!pageContent) return null;
        const result = [];
        let cursor = 0;
        const pageEnd = pageOffset + pageContent.length;
        const pageIssues = editor.issues.filter(i => i.start >= pageOffset && i.start < pageEnd);
        const sorted = [...pageIssues].sort((a, b) => a.start - b.start);

        for (const m of sorted) {
            const localStart = m.start - pageOffset;
            let localEnd = m.end - pageOffset;
            if (localEnd > pageContent.length) localEnd = pageContent.length;
            if (localStart > cursor) result.push(<span key={`text-${cursor}`}>{pageContent.substring(cursor, localStart)}</span>);
            // Wavy underline style (simulated with border-bottom)
            result.push(
                <span
                    key={`hl-${m.id}`}
                    className="text-transparent relative"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='4'%3E%3Cpath d='M0 2 Q2 0 4 2 Q6 4 8 2' fill='none' stroke='%23ef4444' stroke-width='1.5'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'repeat-x',
                        backgroundPosition: 'bottom',
                        paddingBottom: '3px',
                    }}
                >
                    {pageContent.substring(localStart, localEnd)}
                </span>
            );
            cursor = localEnd;
        }
        if (cursor < pageContent.length) result.push(<span key="text-end">{pageContent.substring(cursor)}</span>);
        return result;
    };

    return (
        <div className="flex flex-col h-[calc(100vh-57px)] bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200 overflow-hidden">
            <EditorTools
                title={editor.title}
                onTitleChange={editor.setTitle}
                isDraftSaved={editor.isDraftSaved}
                savedAt={savedAt}
                isGuest={editor.isGuest}
                isFree={editor.isFree}
                isPro={editor.isPro}
                isChecking={editor.isChecking}
                isSaving={editor.isSaving}
                isImporting={editor.isImporting}
                autoCorrect={editor.autoCorrect}
                onImportClick={() => document.getElementById('file-upload').click()}
                onFileChange={editor.handleFileUpload}
                onOpenDocModal={() => editor.setShowDocModal(true)}
                onCheckGrammar={editor.handleCheckGrammar}
                onToggleAutoCorrect={() => editor.setAutoCorrect(!editor.autoCorrect)}
                onOpenToneModal={() => editor.setShowToneModal(true)}
                onOpenExportModal={() => editor.setShowExportModal(true)}
                onSave={editor.handleSave}
                onToggleMobileAnalysis={() => setIsMobileAnalysisOpen(!isMobileAnalysisOpen)}
                issuesCount={editor.issues.length}
            />

            <main className="flex-1 flex flex-col lg:flex-row min-h-0 relative min-w-0">
                {/* Document Library Modal */}
                {editor.showDocModal && (
                    <DocumentModal
                        onSelectDocument={editor.handleSelectDocument}
                        onClose={() => editor.setShowDocModal(false)}
                        onCreateNew={editor.handleCreateNew}
                    />
                )}

                {/* ── Tone Adjustment Modal ── */}
                {editor.showToneModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden animate-in fade-in zoom-in duration-200">
                            {/* Modal header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-[#5B50D6]/5 to-transparent dark:from-[#5B50D6]/10">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-gradient-to-br from-[#5B50D6] to-[#7C74E4] rounded-xl flex items-center justify-center shadow-sm">
                                        <Languages size={16} className="text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-gray-900 dark:text-white leading-tight">{t('editor.modals.tone.title')}</h2>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">เลือกโทนภาษาที่ต้องการปรับ</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => editor.setShowToneModal(false)}
                                    className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-400 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Tone options */}
                            <div className="p-6 space-y-3">
                                {TONE_OPTIONS.map(({ key, icon, activeBorder, activeBg }) => {
                                    const isActive = editor.selectedTone === key;
                                    return (
                                        <label
                                            key={key}
                                            className={`flex items-start gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all duration-200 ${isActive
                                                ? `${activeBorder} ${activeBg}`
                                                : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="tone"
                                                value={key}
                                                checked={isActive}
                                                onChange={() => editor.setSelectedTone(key)}
                                                className="sr-only"
                                            />
                                            {/* Radio indicator */}
                                            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 transition-all ${isActive ? 'border-[#5B50D6] bg-[#5B50D6]' : 'border-gray-300 dark:border-gray-600'
                                                }`}>
                                                {isActive && <div className="w-2 h-2 rounded-full bg-white" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg">{icon}</span>
                                                    <span className="font-bold text-gray-900 dark:text-gray-100 text-sm">
                                                        {t(`editor.modals.tone.${key}.title`)}
                                                    </span>
                                                    {isActive && (
                                                        <span className="ml-auto text-[10px] bg-[#5B50D6] text-white px-2 py-0.5 rounded-full font-bold">
                                                            เลือกอยู่
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                                                    {t(`editor.modals.tone.${key}.desc`)}
                                                </p>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>

                            {/* Footer actions */}
                            <div className="flex gap-3 px-6 pb-6">
                                <button
                                    onClick={() => editor.setShowToneModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                >
                                    {t('editor.modals.tone.cancel')}
                                </button>
                                <button
                                    onClick={editor.handleAdjustTone}
                                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#5B50D6] to-[#7C74E4] text-white text-sm font-bold shadow-md shadow-[#5B50D6]/25 hover:shadow-[#5B50D6]/40 transition-all flex items-center justify-center gap-2"
                                >
                                    <Sparkles size={15} />
                                    {t('editor.modals.tone.apply')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Export Modal ── */}
                {editor.showExportModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                                <h2 className="text-base font-bold text-gray-900 dark:text-white">{t('editor.modals.export.title')}</h2>
                                <button
                                    onClick={() => editor.setShowExportModal(false)}
                                    className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-400 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="p-4">
                                <button
                                    onClick={editor.handleExport}
                                    className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-[#5B50D6]/40 hover:bg-[#5B50D6]/5 dark:hover:bg-[#5B50D6]/10 transition-all group text-left"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-gray-800 group-hover:bg-[#5B50D6]/10 flex items-center justify-center transition-colors border border-gray-100 dark:border-gray-700 shrink-0">
                                        <FileDown size={22} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900 dark:text-gray-100">{t('editor.modals.export.txt.title')}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t('editor.modals.export.txt.desc')}</div>
                                    </div>
                                    <Check size={16} className="ml-auto text-[#5B50D6] dark:text-[#8A84E2] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Editor area — single scroll container */}
                <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden min-h-0">
                    <EditorPaper
                        pages={editor.pages}
                        issues={editor.issues}
                        isLoadingDoc={editor.isLoadingDoc}
                        isChecking={editor.isChecking}
                        onPageChange={editor.handleContentChange}
                        onAddPage={editor.addPage}
                        onRemovePage={editor.removePage}
                        renderHighlight={renderHighlight}
                    />
                </div>

                {/* Mobile backdrop */}
                {isMobileAnalysisOpen && (
                    <div
                        className="fixed inset-0 bg-black/30 dark:bg-black/50 z-30 lg:hidden backdrop-blur-sm transition-opacity"
                        onClick={() => setIsMobileAnalysisOpen(false)}
                    />
                )}

                <AnalysisPanel
                    remainingTokens={editor.remainingTokens}
                    tokenLimit={editor.tokenLimit}
                    roleLabel={editor.roleLabel}
                    username={editor.userInfo?.username}
                    activeTab={editor.activeTab}
                    onTabChange={editor.setActiveTab}
                    lastCheckMetadata={editor.lastCheckMetadata}
                    calculateScore={editor.calculateScore}
                    fullContent={editor.fullContent}
                    issues={editor.issues}
                    history={editor.history}
                    isGuest={editor.isGuest}
                    onApply={editor.applyCorrection}
                    onIgnore={editor.ignoreCorrection}
                    isOpenMobile={isMobileAnalysisOpen}
                    onCloseMobile={() => setIsMobileAnalysisOpen(false)}
                    isChecking={editor.isChecking}
                />
            </main>
        </div>
    );
};

export default DocsEditorPage;
