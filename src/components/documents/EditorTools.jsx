import React, { useState } from 'react';
import {
    Search, Languages, Download, LayoutDashboard,
    Save, Loader2, Zap, FileUp, Check, Sparkles, Clock
} from 'lucide-react';
import { Button } from '../common/Buttons';
import { useTranslation } from 'react-i18next';

/* ── Tooltip wrapper ───────────────────────────────────────────── */
const Tooltip = ({ children, label, shortcut }) => {
    const [show, setShow] = useState(false);
    return (
        <div
            className="relative flex items-center"
            onMouseEnter={() => setShow(true)}
            onMouseLeave={() => setShow(false)}
        >
            {children}
            {show && label && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
                    <div className="bg-gray-900 dark:bg-gray-700 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap flex items-center gap-2">
                        <span>{label}</span>
                        {shortcut && (
                            <kbd className="bg-white/20 text-white/90 text-[9px] font-bold px-1.5 py-0.5 rounded border border-white/20">
                                {shortcut}
                            </kbd>
                        )}
                    </div>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-1.5 overflow-hidden">
                        <div className="w-2 h-2 bg-gray-900 dark:bg-gray-700 rotate-45 -translate-y-1 mx-auto" />
                    </div>
                </div>
            )}
        </div>
    );
};

/* ── Divider ───────────────────────────────────────────────────── */
const ToolDivider = () => (
    <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-0.5 shrink-0" />
);

/**
 * EditorTools — Header toolbar for the docs editor
 */
const EditorTools = ({
    title,
    onTitleChange,
    isDraftSaved,
    savedAt,
    isGuest,
    isFree,
    isPro,
    isChecking,
    isSaving,
    isImporting,
    autoCorrect,
    onImportClick,
    onFileChange,
    onOpenDocModal,
    onCheckGrammar,
    onToggleAutoCorrect,
    onOpenToneModal,
    onOpenExportModal,
    onSave,
    onToggleMobileAnalysis,
    issuesCount,
}) => {
    const { t } = useTranslation();

    return (
        <header className="bg-white/98 dark:bg-gray-900/98 backdrop-blur-md border-gray-200 dark:border-gray-800 border-b px-3 sm:px-4 py-2 flex items-center justify-between shadow-sm z-30 transition-colors gap-2 relative">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                {/* Brand badge */}
                <div className="bg-gradient-to-br from-[#5B50D6] to-[#7C74E4] p-1.5 sm:p-2 rounded-lg text-white font-bold text-[10px] sm:text-xs shrink-0 shadow-md shadow-[#5B50D6]/30 select-none">
                    หน้าเอกสาร
                </div>

                {/* Title input */}
                <div className="flex-1 min-w-0 max-w-[180px] sm:max-w-xs">
                    <input
                        className="w-full bg-transparent font-bold text-sm sm:text-base text-gray-900 dark:text-gray-100 outline-none border-b-2 border-transparent focus:border-[#5B50D6] dark:focus:border-[#8A84E2] px-1 transition-all duration-200 truncate placeholder-gray-300 dark:placeholder-gray-600"
                        value={title}
                        onChange={(e) => onTitleChange(e.target.value)}
                        placeholder={t('editor.untitledDoc')}
                    />
                </div>

                {/* Draft save indicator — enhanced */}
                <div className="shrink-0 items-center gap-1 whitespace-nowrap hidden sm:flex">
                    {isDraftSaved ? (
                        <span className="flex items-center gap-1.5 text-[10px] text-green-600 dark:text-green-400 font-semibold bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-full border border-green-100 dark:border-green-800/40 transition-all">
                            <Check size={10} strokeWidth={3} />
                            <span>บันทึกแล้ว</span>
                            {savedAt && (
                                <span className="text-green-500/70 dark:text-green-500/50 font-normal flex items-center gap-0.5">
                                    <Clock size={9} />
                                    {savedAt}
                                </span>
                            )}
                        </span>
                    ) : (
                        <span className="flex items-center gap-1.5 text-[10px] text-[#5B50D6] dark:text-[#8A84E2] font-semibold bg-[#5B50D6]/8 px-2.5 py-1 rounded-full border border-[#5B50D6]/15 animate-pulse">
                            <Loader2 size={10} className="animate-spin" />
                            กำลังบันทึก...
                        </span>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Mobile Analysis Toggle */}
                <Tooltip label={t('editor.recommendations')} >
                    <button
                        onClick={onToggleMobileAnalysis}
                        className="lg:hidden relative flex items-center justify-center w-9 h-9 rounded-xl text-[#5B50D6] dark:text-[#8A84E2] bg-[#5B50D6]/10 dark:bg-[#5B50D6]/15 border border-[#5B50D6]/20 hover:bg-[#5B50D6]/20 transition-all active:scale-95"
                    >
                        <Sparkles size={18} className={issuesCount > 0 ? 'animate-pulse' : ''} />
                        {issuesCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900 shadow-sm">
                                {issuesCount > 99 ? '99+' : issuesCount}
                            </span>
                        )}
                    </button>
                </Tooltip>

                {/* Main toolbar group */}
                <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800/80 shrink-0 shadow-sm">

                    {/* File import */}
                    <input type="file" id="file-upload" accept=".txt,.docx,.pdf" className="hidden" onChange={onFileChange} />
                    <Tooltip label={t('editor.import')} shortcut="Ctrl+I">
                        <button
                            onClick={onImportClick}
                            disabled={isImporting || isChecking}
                            className="flex items-center justify-center px-2.5 sm:px-3 h-9 hover:bg-gray-50 dark:hover:bg-gray-700/80 disabled:opacity-40 transition-colors active:scale-95 group"
                        >
                            {isImporting
                                ? <Loader2 size={17} className="animate-spin text-[#5B50D6]" />
                                : <FileUp size={17} className="text-gray-500 dark:text-gray-400 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors" />
                            }
                            <span className="hidden xl:inline ml-2 text-sm text-gray-600 dark:text-gray-300">{t('editor.import')}</span>
                        </button>
                    </Tooltip>

                    {/* Doc library */}
                    {!isGuest && (
                        <>
                            <ToolDivider />
                            <Tooltip label={t('editor.docLibrary')} shortcut="Ctrl+O">
                                <button
                                    onClick={onOpenDocModal}
                                    className="flex items-center justify-center px-2.5 sm:px-3 h-9 hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors active:scale-95 group"
                                >
                                    <LayoutDashboard size={17} className="text-gray-500 dark:text-gray-400 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors" />
                                    <span className="hidden xl:inline ml-2 text-sm text-gray-600 dark:text-gray-300">{t('editor.docLibrary')}</span>
                                </button>
                            </Tooltip>
                        </>
                    )}

                    <ToolDivider />

                    {/* Grammar check — highlighted */}
                    <Tooltip label={t('editor.check')} shortcut="Ctrl+Enter">
                        <button
                            onClick={onCheckGrammar}
                            disabled={isChecking}
                            className="flex items-center justify-center px-3 sm:px-4 h-9 text-[#5B50D6] dark:text-[#8A84E2] hover:bg-[#5B50D6]/8 dark:hover:bg-[#5B50D6]/15 disabled:opacity-40 transition-all active:scale-95 font-semibold gap-1.5"
                        >
                            {isChecking
                                ? <Loader2 size={17} className="animate-spin" />
                                : <Search size={17} />
                            }
                            <span className="hidden md:inline text-sm">{t('editor.check')}</span>
                        </button>
                    </Tooltip>

                    {/* Auto-correct toggle */}
                    {!isGuest && (
                        <>
                            <ToolDivider />
                            <Tooltip label={autoCorrect ? t('editor.autoCorrectOn') : t('editor.autoCorrectOff')} shortcut="Ctrl+Shift+A">
                                <button
                                    onClick={onToggleAutoCorrect}
                                    className={`relative flex items-center justify-center px-2.5 sm:px-3 h-9 transition-all active:scale-95 ${autoCorrect
                                        ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700/80 text-gray-400 dark:text-gray-500'
                                        }`}
                                >
                                    <Zap size={17} className={autoCorrect ? 'fill-current drop-shadow-sm' : ''} />
                                    {autoCorrect && (
                                        <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    )}
                                </button>
                            </Tooltip>
                        </>
                    )}

                    {/* Tone adjustment (Pro / Admin only) */}
                    {!isGuest && (isPro || !isFree) && (
                        <>
                            <ToolDivider />
                            <Tooltip label={t('editor.tone')}>
                                <button
                                    onClick={onOpenToneModal}
                                    disabled={isChecking}
                                    className="flex items-center justify-center px-2.5 sm:px-3 h-9 hover:bg-gray-50 dark:hover:bg-gray-700/80 disabled:opacity-40 transition-colors active:scale-95 group"
                                >
                                    <Languages size={17} className="text-gray-500 dark:text-gray-400 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors" />
                                    <span className="hidden xl:inline ml-2 text-sm text-gray-600 dark:text-gray-300">{t('editor.tone')}</span>
                                </button>
                            </Tooltip>
                        </>
                    )}

                    <ToolDivider />

                    {/* Export */}
                    <Tooltip label={t('editor.export')} shortcut="Ctrl+E">
                        <button
                            onClick={onOpenExportModal}
                            className="flex items-center justify-center px-2.5 sm:px-3 h-9 hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors active:scale-95 group"
                        >
                            <Download size={17} className="text-gray-500 dark:text-gray-400 group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors" />
                        </button>
                    </Tooltip>
                </div>

                {/* Save button */}
                {!isGuest && (
                    <Tooltip label={t('common.save')} shortcut="Ctrl+S">
                        <button
                            onClick={onSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-3 sm:px-4 h-9 rounded-xl bg-gradient-to-br from-[#5B50D6] to-[#7C74E4] text-white font-semibold text-sm shadow-md shadow-[#5B50D6]/25 hover:shadow-[#5B50D6]/45 hover:from-[#6B60E6] hover:to-[#8C84F4] disabled:opacity-60 transition-all active:scale-95"
                        >
                            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            <span className="hidden sm:inline">{t('common.save')}</span>
                        </button>
                    </Tooltip>
                )}
            </div>
        </header>
    );
};

export default EditorTools;
