import React, { useEffect, useState } from 'react';
import { documentService } from '../services/documentService';
import { X, Plus, FileText, Trash2, Search, AlertTriangle } from 'lucide-react';
import toastUtils from '../utils/toast-utils';
import { Button } from './buttons';
import { useTranslation } from 'react-i18next';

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

const Documents = ({ onSelectDocument, onClose, onCreateNew }) => {
    const { t } = useTranslation();
    const [list, setList] = useState([]);
    const [search, setSearch] = useState('');
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const CACHE_KEY = 'tcheck_doclist';

    const fetchList = async () => {
        // โหลด cache ก่อนทันที (ถ้ามี) เพื่อไม่ให้หน้าว่าง
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) setList(JSON.parse(cached));

        try {
            const res = await documentService.getDocuments();
            const items = res.items || [];
            setList(items);
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(items));
        } catch (error) {
            console.error(error);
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
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 w-[95vw] sm:w-full max-w-xl rounded-[20px] shadow-xl overflow-hidden flex flex-col max-h-[85vh] border border-gray-200 dark:border-gray-800 transition-colors duration-200">

                {/* Header */}
                <div className="p-4 sm:p-6 pb-3 sm:pb-4 border-b border-gray-100 dark:border-gray-800 relative">
                    <Button variant="ghost" size="none" onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-6 p-1 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full">
                        <X size={20} />
                    </Button>
                    <h2 className="text-xl font-bold mb-1 text-gray-900 dark:text-white">{t('components.document.manageDocs')}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{t('components.document.manageDocsDesc')}</p>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-6 pt-3 sm:pt-4 overflow-y-auto flex-1 flex flex-col gap-4">

                    {/* Create New */}
                    <Button variant="primary" fullWidth onClick={onCreateNew} className="py-3 rounded-xl text-base shrink-0">
                        <Plus size={18} /> {t('components.document.createNew')}
                    </Button>

                    {/* Search Bar */}
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#5B50D6]/40 transition shrink-0">
                        <Search size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                        <input
                            type="text"
                            placeholder={t('components.document.searchPlaceholder')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-transparent outline-none w-full text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
                        />
                        {search && (
                            <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    {/* Document List */}
                    <div className="space-y-3">
                        {filteredList.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                                {search ? t('components.document.noDocsMatch', { search }) : t('components.document.noDocs')}
                            </div>
                        ) : (
                            filteredList.map(doc => {
                                const isConfirming = confirmDeleteId === doc.id;
                                const lastEdited = getRelativeTime(doc.updatedAt, t);
                                const fullDate = getFullDate(doc.updatedAt); // ใช้ updatedAt เป็นตัวแทน "วันล่าสุด"

                                return (
                                    <div key={doc.id} className="border border-gray-200 dark:border-gray-700 rounded-xl transition overflow-hidden">
                                        {/* Document Row */}
                                        <div
                                            className="flex flex-row items-center justify-between p-4 cursor-pointer group hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                                            onClick={() => !isConfirming && onSelectDocument(doc.id)}
                                        >
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 p-2 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm shrink-0">
                                                    <FileText strokeWidth={1.5} size={22} />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-medium text-gray-900 dark:text-gray-100 leading-tight truncate">{doc.title}</h4>
                                                    <div className="flex flex-col xs:flex-row xs:gap-x-3 mt-1">
                                                        <p className="text-[11px] text-[#5B50D6] dark:text-[#8A84E2] font-medium">{t('components.document.lastEdited')}{lastEdited || t('components.document.unknownTime')}</p>
                                                        <p className="text-[11px] text-gray-400 dark:text-gray-500">{t('components.document.date')}{fullDate || t('components.document.unknownDate')}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="none"
                                                className={`p-2 rounded-lg transition shrink-0 ml-2 ${isConfirming ? 'text-error bg-error/10' : 'text-gray-300 hover:text-error hover:bg-error/10'}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setConfirmDeleteId(isConfirming ? null : doc.id);
                                                }}
                                            >
                                                <Trash2 size={18} />
                                            </Button>
                                        </div>

                                        {/* Inline Delete Confirmation */}
                                        {isConfirming && (
                                            <div className="px-4 pb-4 bg-error/5 dark:bg-error/10 border-t border-error/20">
                                                <div className="flex items-start gap-2 mt-3 mb-3">
                                                    <AlertTriangle size={16} className="text-error shrink-0 mt-0.5" />
                                                    <p className="text-sm text-error font-medium">
                                                        {t('components.document.confirmDelete', { title: doc.title })}
                                                        <span className="block text-xs font-normal text-error/70 mt-0.5">{t('components.document.cannotRecover')}</span>
                                                    </p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="none"
                                                        className="flex-1 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                                                        onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(null); }}
                                                    >
                                                        {t('components.document.cancel')}
                                                    </Button>
                                                    <button
                                                        disabled={isDeleting}
                                                        className="flex-1 py-2 text-sm font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-60 transition-colors"
                                                        onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
                                                    >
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

export default Documents;

