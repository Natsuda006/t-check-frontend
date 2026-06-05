import React, { useEffect, useState } from 'react';
import { documentService } from '../../services/documentService';
import { X, Plus, FileText, Trash2, Search, AlertTriangle, Loader2 } from 'lucide-react';
import { toastUtils } from '../../utils/toast-utils';
import { Button } from '../common/Buttons';
import { useTranslation } from 'react-i18next';

/* ── Skeleton helpers ───────────────────────────────────────── */
const DocItemSkeleton = () => (
    <div className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden animate-pulse">
        <div className="flex items-center gap-4 p-4">
            <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 shrink-0" />
            <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-gray-100 dark:bg-gray-800 rounded-md w-3/4" />
                <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-md w-1/2" />
            </div>
            <div className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-800 shrink-0" />
        </div>
    </div>
);

// ฟังก์ชันแปลง timestamp เป็น relative time ภาษาไทย
const getRelativeTime = (dateStr, t) => {
    if (!dateStr) return null;
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);
    const diffWeek = Math.floor(diffDay / 7);
    const diffMonth = Math.floor(diffDay / 30);

    if (diffSec < 10) return t('components.document.justNow');
    if (diffSec < 60) return t('components.document.secondsAgo', { count: diffSec });
    if (diffMin < 60) return t('components.document.minutesAgo', { count: diffMin });
    if (diffHr < 24) return t('components.document.hoursAgo', { count: diffHr });
    if (diffDay < 7) return t('components.document.daysAgo', { count: diffDay });
    if (diffWeek < 4) return t('components.document.weeksAgo', { count: diffWeek });
    if (diffMonth < 12) return t('components.document.monthsAgo', { count: diffMonth });
    return date.toLocaleDateString('th-TH');
};

const getFullDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('th-TH', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const DocumentModal = ({ onSelectDocument, onClose, onCreateNew }) => {
    const { t } = useTranslation();
    const [list, setList] = useState([]);
    const [search, setSearch] = useState('');
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const CACHE_KEY = 'tcheck_doclist';

    const fetchList = async () => {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
            setList(JSON.parse(cached));
            setIsLoading(false);
        }

        try {
            const res = await documentService.getDocuments();
            const items = res.items || [];
            setList(items);
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(items));
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchList();
    }, []);

    const handleDelete = async (id) => {
        setIsDeleting(true);
        try {
            await documentService.deleteDocument(id);
            toastUtils.success(t('components.document.deletedSuccess'));
            setConfirmDeleteId(null);
            fetchList();
        } catch (error) {
            toastUtils.error(error, t('components.document.deleteError'));
        } finally {
            setIsDeleting(false);
        }
    };

    const filteredList = list.filter(doc =>
        doc.title?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all">
            <div className="bg-white dark:bg-gray-900 w-[95vw] sm:w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-gray-200 dark:border-gray-800 transition-colors duration-200 animate-in fade-in zoom-in">
                <div className="p-4 sm:p-6 pb-3 sm:pb-4 border-b border-gray-100 dark:border-gray-800 relative bg-white/50 dark:bg-gray-900/50 backdrop-blur-md">
                    <Button variant="ghost" size="none" onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                        <X size={20} />
                    </Button>
                    <h2 className="text-xl font-bold mb-1 text-gray-900 dark:text-white flex items-center gap-2">
                        {t('components.document.manageDocs')}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{t('components.document.manageDocsDesc')}</p>
                </div>
                <div className="p-4 sm:p-6 pt-3 sm:pt-4 overflow-y-auto flex-1 flex flex-col gap-4 custom-scrollbar">
                    <Button variant="primary" fullWidth onClick={onCreateNew} className="py-3 rounded-xl text-base shrink-0 shadow-md shadow-[#5B50D6]/20">
                        <Plus size={18} /> {t('components.document.createNew')}
                    </Button>
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 focus-within:border-[#5B50D6] focus-within:ring-1 focus-within:ring-[#5B50D6] transition-all shrink-0 shadow-sm">
                        <Search size={18} className="text-gray-400 dark:text-gray-500 shrink-0" />
                        <input
                            type="text"
                            placeholder={t('components.document.searchPlaceholder')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-transparent outline-none w-full text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                        {search && (
                            <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <div className="space-y-3 mt-2">
                        {isLoading ? (
                            /* Skeleton loading state */
                            <>
                                {[1, 2, 3].map(i => <DocItemSkeleton key={i} />)}
                            </>
                        ) : filteredList.length === 0 ? (
                            <div className="text-center py-10 flex flex-col items-center text-gray-400 dark:text-gray-500 text-sm">
                                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-3 border border-gray-100 dark:border-gray-700">
                                    <FileText size={28} strokeWidth={1.5} />
                                </div>
                                <p className="font-medium">{search ? t('components.document.noDocsMatch', { search }) : t('components.document.noDocs')}</p>
                            </div>
                        ) : (
                            filteredList.map(doc => {
                                const isConfirming = confirmDeleteId === doc.id;
                                const lastEdited = getRelativeTime(doc.updatedAt, t);
                                const fullDate = getFullDate(doc.updatedAt);
                                return (
                                    <div key={doc.id} className="border border-gray-200 dark:border-gray-700 rounded-xl transition-all overflow-hidden bg-white dark:bg-gray-900 hover:shadow-md hover:border-[#5B50D6]/30 dark:hover:border-[#8A84E2]/30 group">
                                        <div
                                            className="flex flex-row items-center justify-between p-4 cursor-pointer group-hover:bg-[#5B50D6]/5 dark:group-hover:bg-[#5B50D6]/10 transition-colors"
                                            onClick={() => !isConfirming && onSelectDocument(doc.id)}
                                        >
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm shrink-0 group-hover:bg-white dark:group-hover:bg-gray-700 transition-colors">
                                                    <FileText strokeWidth={1.5} size={20} className="group-hover:text-[#5B50D6] dark:group-hover:text-[#8A84E2] transition-colors" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 leading-tight truncate">{doc.title}</h4>
                                                    <div className="flex flex-col xs:flex-row xs:gap-x-3 mt-1.5">
                                                        <p className="text-xs text-[#5B50D6] dark:text-[#8A84E2] font-medium">{t('components.document.lastEdited')}{lastEdited || t('components.document.unknownTime')}</p>
                                                        <p className="text-xs text-gray-400 dark:text-gray-500 hidden sm:block">•</p>
                                                        <p className="text-xs text-gray-400 dark:text-gray-500">{t('components.document.date')}{fullDate || t('components.document.unknownDate')}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="none"
                                                className={`p-2 rounded-lg transition-colors shrink-0 ml-2 ${isConfirming ? 'text-red-500 bg-red-50 dark:bg-red-900/20' : 'text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100'}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setConfirmDeleteId(isConfirming ? null : doc.id);
                                                }}
                                            >
                                                <Trash2 size={18} />
                                            </Button>
                                        </div>
                                        {isConfirming && (
                                            <div className="px-4 pb-4 pt-2 bg-red-50/50 dark:bg-red-900/10 border-t border-red-100 dark:border-red-900/30 animate-in slide-in-from-top-2">
                                                <div className="flex items-start gap-3 mt-2 mb-4">
                                                    <div className="bg-red-100 dark:bg-red-900/30 p-1.5 rounded-lg shrink-0">
                                                        <AlertTriangle size={18} className="text-red-600 dark:text-red-400" />
                                                    </div>
                                                    <p className="text-sm text-red-600 dark:text-red-400 font-medium leading-snug">
                                                        {t('components.document.confirmDelete', { title: doc.title })}
                                                        <span className="block text-xs font-normal text-red-500/80 dark:text-red-400/80 mt-1">{t('components.document.cannotRecover')}</span>
                                                    </p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button variant="ghost" size="none" className="flex-1 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(null); }}>
                                                        {t('components.document.cancel')}
                                                    </Button>
                                                    <button disabled={isDeleting} className="flex-1 py-2 text-sm font-bold rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-60 transition-colors shadow-sm shadow-red-500/20" onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}>
                                                        {isDeleting ? t('components.document.deleting') : t('components.document.confirmDeleteBtn')}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentModal;
