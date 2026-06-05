import React from 'react';
import {
    Search, Languages, Download, LayoutDashboard,
    Save, FileText, FileDown, Loader2, Zap, FileUp, Check
} from 'lucide-react';
import { Button } from '../common/Buttons';
import { useTranslation } from 'react-i18next';

/**
 * ToolsBar — Header toolbar for the docs editor
 *
 * Props:
 *   title              {string}
 *   onTitleChange      (val) => void
 *   isDraftSaved       {boolean}
 *   isGuest            {boolean}
 *   isFree             {boolean}
 *   isPro              {boolean}
 *   isChecking         {boolean}
 *   isSaving           {boolean}
 *   isImporting        {boolean}
 *   autoCorrect        {boolean}
 *   onImportClick      () => void
 *   onFileChange       (e) => void
 *   onOpenDocModal     () => void
 *   onCheckGrammar     () => void
 *   onToggleAutoCorrect () => void
 *   onOpenToneModal    () => void
 *   onOpenExportModal  () => void
 *   onSave             () => void
 */
const ToolsBar = ({
    title,
    onTitleChange,
    isDraftSaved,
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
}) => {
    const { t } = useTranslation();

    return (
        <header className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-b px-3 sm:px-4 py-2 flex items-center justify-between shadow-sm z-30 transition-colors gap-2 relative">
            {/* Left: Title */}
            <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                <div className="bg-[#5B50D6] dark:bg-[#4a40b3] p-1.5 sm:p-2 rounded text-white font-bold text-[10px] sm:text-xs transition-colors shrink-0">
                    <span className="hidden xs:inline">หน้าเอกสาร</span>
                    <FileText size={14} className="xs:hidden" />
                </div>
                <div className="flex-1 min-w-0 max-w-[200px] sm:max-w-none flex items-center gap-2">
                    <input
                        className="w-full bg-transparent font-bold text-sm sm:text-base text-gray-900 dark:text-gray-100 outline-none border-b border-transparent focus:border-[#5B50D6] dark:focus:border-[#8A84E2] px-1 transition-colors truncate"
                        value={title}
                        onChange={(e) => onTitleChange(e.target.value)}
                        placeholder="ชื่อเอกสาร..."
                    />
                    <div className="shrink-0 items-center gap-1 opacity-40 hover:opacity-100 transition-opacity whitespace-nowrap hidden sm:flex">
                        {isDraftSaved ? (
                            <span className="flex items-center gap-1 text-[10px] text-green-500">
                                <Check size={10} strokeWidth={3} /> ดราฟต์ล่าสุด
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-[10px] text-[#5B50D6] animate-pulse">
                                <Loader2 size={10} className="animate-spin" /> กำลังบันทึก...
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <div className="flex border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-gray-800/50 transition-colors shrink-0 backdrop-blur-sm">
                    {/* Hidden File Input */}
                    <input
                        type="file"
                        id="file-upload"
                        accept=".txt,.docx,.pdf"
                        className="hidden"
                        onChange={onFileChange}
                    />

                    {/* Import */}
                    <Button
                        variant="toolbar"
                        onClick={onImportClick}
                        disabled={isImporting || isChecking}
                        className="px-2.5 sm:px-4"
                        title={`${t('editor.import')} (.txt, .docx, .pdf)`}
                    >
                        {isImporting ? <Loader2 size={18} className="animate-spin" /> : <FileUp size={18} />}
                        <span className="hidden md:inline ml-2">{t('editor.import')}</span>
                    </Button>

                    {/* Doc Library */}
                    {!isGuest && (
                        <Button
                            variant="toolbar"
                            onClick={onOpenDocModal}
                            className="px-2.5 sm:px-4 border-l border-gray-200 dark:border-gray-700"
                            title={t('editor.docLibrary')}
                        >
                            <LayoutDashboard size={18} />
                            <span className="hidden md:inline ml-2">{t('editor.docLibrary')}</span>
                        </Button>
                    )}

                    {/* Check Grammar */}
                    <Button
                        variant="toolbar"
                        onClick={onCheckGrammar}
                        disabled={isChecking}
                        className="px-2.5 sm:px-4 text-[#5B50D6] dark:text-[#8A84E2]"
                        title={t('editor.check')}
                    >
                        {isChecking ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                        <span className="hidden sm:inline ml-2">{t('editor.check')}</span>
                    </Button>

                    {/* Auto Correct Toggle */}
                    {!isGuest && (
                        <button
                            onClick={onToggleAutoCorrect}
                            title={autoCorrect ? t('editor.autoCorrectOn') : t('editor.autoCorrectOff')}
                            className={`flex items-center gap-2 px-2.5 sm:px-4 border-l border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-all ${autoCorrect ? 'bg-green-50 dark:bg-green-900/10' : ''}`}
                        >
                            <Zap size={18} className={autoCorrect ? 'text-green-500' : 'text-gray-400'} />
                            <span className={`text-xs font-bold hidden lg:inline ${autoCorrect ? 'text-green-500' : 'text-gray-400 dark:text-gray-500'}`}>
                                {t('editor.autoCorrect')}
                            </span>
                        </button>
                    )}

                    {/* Tone Adjustment (Pro / Admin only) */}
                    {!isGuest && (isPro || !isFree) && (
                        <Button
                            variant="toolbar"
                            onClick={onOpenToneModal}
                            disabled={isChecking}
                            className="px-2.5 sm:px-4"
                            title={t('editor.tone')}
                        >
                            <Languages size={18} />
                            <span className="hidden xl:inline ml-2">{t('editor.tone')}</span>
                        </Button>
                    )}

                    {/* Export */}
                    <Button
                        variant="toolbar"
                        onClick={onOpenExportModal}
                        className="px-2.5 sm:px-4"
                        title={t('editor.export')}
                    >
                        <Download size={18} />
                        <span className="hidden sm:inline ml-2">{t('editor.export')}</span>
                    </Button>
                </div>

                {/* Save Button */}
                {!isGuest && (
                    <Button
                        variant="primary"
                        onClick={onSave}
                        disabled={isSaving}
                        className="px-3 sm:px-5 h-9 sm:h-10 rounded-xl shadow-lg shadow-[#5B50D6]/20 transition-all active:scale-95 shrink-0"
                        title={t('common.save')}
                    >
                        {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        <span className="hidden sm:inline ml-2">{isSaving ? t('common.loading') : t('common.save')}</span>
                    </Button>
                )}
            </div>
        </header>
    );
};

export default ToolsBar;
