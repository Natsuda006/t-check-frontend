import React, { useState, useContext, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Search, Languages, Download, LayoutDashboard, Plus,
    Save, X, FileCheck, FileText, FileDown, Loader2, Sparkles, Check, Zap, FileUp
} from 'lucide-react';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import { useTranslation } from 'react-i18next';

// Configure pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
import Documents from '../components/document';
import { documentService } from '../services/documentService';
import { grammarService } from '../services/grammarService';
import { toastUtils } from '../utils/toast-utils';
import { UserContext } from '../contexts/userContext';
import { Button } from '../components/buttons';
import { DonutChart } from '../components/graph';
import { userService } from '../services/userService';

const TOKEN_LIMITS = {
    guest: 1000,
    'user-free': 4000,
    'user-pro': 10000,
    admin: 50000,
};

const ROLE_LABELS = {
    guest: 'ผู้เยี่ยมชม',
    'user-free': 'สมาชิกธรรมดา',
    'user-pro': 'สมาชิกพิเศษ',
    admin: 'ผู้ดูแลระบบ',
};

const ROLE_COLOR = {
    guest: '#94a3b8',
    'user-free': '#5B50D6',
    'user-pro': '#f59e0b',
    admin: '#10b981',
};

const DocsEditorPage = () => {
    const { t } = useTranslation();
    
    // User Role Context
    const { userInfo } = useContext(UserContext);
    console.log("DocsEditorPage userInfo:", userInfo);

    const isGuest = !userInfo || !userInfo.username;
    // ป้องกันกรณีที่ Role มาเป็นแบบอื่น
    const isFree = userInfo?.role === 'user-free' || userInfo?.role === 'free';
    const isPro = userInfo?.role === 'user-pro' || userInfo?.role === 'admin';

    // URL Params (รองรับ /docs/:id)
    const { id: urlDocId } = useParams();
    const navigate = useNavigate();

    // Modal & UI States
    const [showDocModal, setShowDocModal] = useState(false);
    const [showToneModal, setShowToneModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [showMobileAnalysis, setShowMobileAnalysis] = useState(false);
    const [activeTab, setActiveTab] = useState('errors');
    const [lastCheckMetadata, setLastCheckMetadata] = useState(null);
    const [isDraftSaved, setIsDraftSaved] = useState(true);

    // Document Data States
    const [currentDocId, setCurrentDocId] = useState(null);
    const [title, setTitle] = useState('เอกสารไม่มีชื่อ');
    const [pages, setPages] = useState(['']); // Changed from content string to pages array
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingDoc, setIsLoadingDoc] = useState(false);
    const [isImporting, setIsImporting] = useState(false);

    // AI Grammar States
    const [issues, setIssues] = useState([]);
    const [isChecking, setIsChecking] = useState(false);
    const [history, setHistory] = useState([]); // เก็บรวบรวมประวัติการแก้ไข (สำหรับแสดง UI - newest first)
    const [corrections, setCorrections] = useState([]); // เก็บ corrections ทั้งหมด (ตามลำดับเวลา สำหรับ sync DB)
    const [autoCorrect, setAutoCorrect] = useState(false); // toggle แก้ไขอัตโนมัติ

    // Tone State
    const [selectedTone, setSelectedTone] = useState('strict');

    // Token Usage State
    const [remainingTokens, setRemainingTokens] = useState(null);
    const role = userInfo?.role || (isGuest ? 'guest' : 'user-free');
    const tokenLimit = TOKEN_LIMITS[role] ?? 4000;
    const roleLabel = ROLE_LABELS[role] ?? 'สมาชิก';

    // Refs
    // (backdropRef Removed since paging uses localized overlays)

    const fetchTokenStatus = useCallback(async () => {
        try {
            const data = await userService.checkToken();
            setRemainingTokens(data.remaining_tokens);
        } catch (error) {
            console.error("Failed to fetch tokens:", error);
            // ถ้าเป็น guest หรือ error ให้ใช้ค่า default ของ role นั้นๆ
            if (remainingTokens === null) {
                setRemainingTokens(tokenLimit);
            }
        }
    }, [remainingTokens, tokenLimit]);

    // Load initial token status
    useEffect(() => {
        fetchTokenStatus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userInfo]);

    // โหลดเอกสารจาก URL param เมื่อเปิดหน้า / รีเฟรช
    useEffect(() => {
        // Clear issues ก่อนไปอีกหรือโหลดเอกสารใหม่ ป้องกัน issues ตามมา
        setIssues([]);

        if (urlDocId && !isGuest) {
            setIsLoadingDoc(true);
            documentService.getDocument(urlDocId)
                .then((res) => {
                    const doc = res.document || res;
                    const docId = doc.id;
                    setCurrentDocId(docId);
                    setTitle(doc.title);
                    
                    const contentStr = doc.content || '';
                    if (contentStr.includes('[---PAGE_BREAK---]')) {
                        setPages(contentStr.split('[---PAGE_BREAK---]'));
                    } else {
                        setPages([contentStr]);
                    }

                    // Restore issues จาก cache ถ้ามี
                    const savedIssues = localStorage.getItem(`tcheck_cache_issues_${docId}`);
                    if (savedIssues) setIssues(JSON.parse(savedIssues));
                    const savedCorrections = doc.corrections || [];
                    setCorrections(savedCorrections);
                    setHistory([...savedCorrections].reverse());
                })
                .catch((err) => {
                    console.error("Load error:", err);
                    toastUtils.error(err, t('editor.toasts.loadDocFailed'));
                    navigate('/docs', { replace: true });
                })
                .finally(() => setIsLoadingDoc(false));
        } else if (!urlDocId) {
            // ไม่มี docId (guest หรือเอกสารใหม่): ลองโหลดจาก localStorage draft
            const savedDraft = localStorage.getItem('tcheck_local_draft');
            if (savedDraft) {
                try {
                    const draft = JSON.parse(savedDraft);
                    setTitle(draft.title || 'เอกสารไม่มีชื่อ');
                    setPages(draft.pages || ['']);
                    setIssues(draft.issues || []);
                    setLastCheckMetadata(draft.metadata || null);
                    if (draft.corrections) {
                        setCorrections(draft.corrections);
                        setHistory([...draft.corrections].reverse());
                    }
                    console.log("Draft restored from localStorage");
                } catch (e) {
                    console.error("Failed to parse draft:", e);
                }
            }
        }
    }, [urlDocId, isGuest, navigate]);

    // Local Persistence Logic (Draft Cache)
    useEffect(() => {
        const timeout = setTimeout(() => {
            const draftData = {
                title,
                pages,
                issues,
                metadata: lastCheckMetadata,
                corrections,
                updatedAt: new Date().toISOString()
            };

            if (currentDocId) {
                // บันทึก cache เฉพาะส่วนของ issues/metadata แยกตาม docId
                localStorage.setItem(`tcheck_cache_issues_${currentDocId}`, JSON.stringify(issues));
            } else {
                // บันทึก draft รวม (สำหรับเอกสารใหม่ หรือ Guest)
                localStorage.setItem('tcheck_local_draft', JSON.stringify(draftData));
            }
            setIsDraftSaved(true);
        }, 1000);

        setIsDraftSaved(false);
        return () => clearTimeout(timeout);
    }, [title, pages, issues, lastCheckMetadata, corrections, currentDocId]);

    // Derived full content for AI logic
    const fullContent = pages.join('[---PAGE_BREAK---]');

    const handleContentChange = (index, newContent) => {
        setPages(prevPages => {
            const newPages = [...prevPages];
            newPages[index] = newContent;
            return newPages;
        });
        // Clear issues when content changes to prevent misalignment
        if (issues.length > 0) setIssues([]);
    };

    const addPage = () => {
        if (isGuest) {
            return toastUtils.error(t('editor.toasts.guestOnePageLimit'));
        }
        setPages([...pages, '']);
        toastUtils.success(t('editor.toasts.pageAdded'));
    };

    const removePage = (index) => {
        if (pages.length <= 1) return;
        const newPages = pages.filter((_, i) => i !== index);
        setPages(newPages);
        toastUtils.success(t('editor.toasts.pageRemoved'));
    };

    // --- LOGIC FUNCTIONS ---

    // 1. ตรวจสอบคำผิด
    const handleCheckGrammar = async () => {
        if (!fullContent.trim()) return toastUtils.error(t('editor.toasts.emptyTextCheck'));
        setIsChecking(true);
        setActiveTab('errors');
        try {
            // Check tokens
            if (!isGuest) {
                const tokenData = await userService.checkToken();
                if (tokenData.remaining_tokens <= 0) {
                    toastUtils.error(t('editor.toasts.insufficientQuotaCheck'));
                    setIsChecking(false);
                    return;
                }
            }

            const res = await grammarService.checkGrammar(fullContent, 'normal');

            let issuesArray = [];
            if (Array.isArray(res.issues)) {
                issuesArray = res.issues;
            } else if (res.issues && Array.isArray(res.issues.issues)) {
                issuesArray = res.issues.issues;
            } else if (Array.isArray(res)) {
                issuesArray = res;
            }

            let currentSearchCursor = 0;
            const mappedIssues = issuesArray.map((issue, idx) => {
                let pos = fullContent.indexOf(issue.span, currentSearchCursor);
                if (pos === -1) {
                    pos = fullContent.indexOf(issue.span);
                }
                if (pos !== -1) {
                    currentSearchCursor = pos + issue.span.length;
                    return { ...issue, id: `err-${Date.now()}-${idx}`, start: pos, end: pos + issue.span.length };
                }
                return null;
            }).filter(Boolean);

            // --- โหมดแก้ไขอัตโนมัติ ---
            if (autoCorrect && mappedIssues.length > 0) {
                let newFullContent = fullContent;
                const newCorrections = [];

                // ประมวลจากหน้าไปหลัง
                const sortedAsc = [...mappedIssues].sort((a, b) => a.start - b.start);
                let offset = 0;
                for (const issue of sortedAsc) {
                    const adjStart = issue.start + offset;
                    const adjEnd = issue.end + offset;
                    newFullContent = newFullContent.substring(0, adjStart) + issue.replacement + newFullContent.substring(adjEnd);
                    const diff = issue.replacement.length - issue.span.length;
                    
                    newCorrections.push({
                        span: issue.span,
                        replacement: issue.replacement,
                        reason: issue.reason,
                        correctedAt: new Date().toISOString(),
                    });
                    offset += diff;
                }

                // Update pages from newFullContent
                if (newFullContent.includes('[---PAGE_BREAK---]')) {
                    setPages(newFullContent.split('[---PAGE_BREAK---]'));
                } else {
                    setPages([newFullContent]);
                }
                
                setIssues([]);
                const allCorrections = [...corrections, ...newCorrections];
                setCorrections(allCorrections);
                setHistory([...newCorrections].reverse().concat(history));
                setActiveTab('history');
                toastUtils.success(t('editor.toasts.autoCorrectSuccess', { count: mappedIssues.length }));

                // sync กับ backend ถ้ามี doc อยู่
                if (currentDocId) {
                    documentService.updateDocument(currentDocId, {
                        content: newFullContent,
                        corrections: allCorrections,
                    }).catch(err => console.error('Failed to sync auto-corrections:', err));
                }
            } else {
                // โหมดปกติ
                setIssues(mappedIssues);
                const tokenInfo = res.metadata ? ` (ใช้ไป ${res.metadata.tokenUsed} โทเค็น)` : '';
                if (mappedIssues.length > 0) {
                    toastUtils.success(t('editor.toasts.issuesFound', { count: mappedIssues.length, tokenInfo }));
                } else {
                    toastUtils.success(t('editor.toasts.noIssuesFound', { tokenInfo }));
                }
            }
            setLastCheckMetadata(res.metadata || null);
            // อัปเดตโควต้าหลังใช้งาน
            fetchTokenStatus();
        } catch (err) {
            console.error(err);
            toastUtils.error(err, t('editor.toasts.aiError'));
        } finally {
            setIsChecking(false);
        }
    };

    // 1.1 ปรับโทนภาษา
    const handleAdjustTone = async () => {
        if (!fullContent.trim()) {
            toastUtils.error(t('editor.toasts.emptyTextTone'));
            setShowToneModal(false);
            return;
        }
        
        // 1.1.1 Check tokens for tone adjustment
        if (!isGuest) {
            try {
                const tokenData = await userService.checkToken();
                if (tokenData.remaining_tokens <= 0) {
                    toastUtils.error(t('editor.toasts.insufficientQuotaTone'));
                    setShowToneModal(false);
                    return;
                }
            } catch (err) {
                console.error("Token check failed:", err);
            }
        }
        setIsChecking(true);
        setActiveTab('errors');
        setShowToneModal(false);
        try {
            const res = await grammarService.checkGrammar(fullContent, selectedTone);

            let issuesArray = [];
            if (Array.isArray(res.issues)) {
                issuesArray = res.issues;
            } else if (res.issues && Array.isArray(res.issues.issues)) {
                issuesArray = res.issues.issues;
            } else if (Array.isArray(res)) {
                issuesArray = res;
            }

            let currentSearchCursor = 0;
            const mappedIssues = issuesArray.map((issue, idx) => {
                let pos = fullContent.indexOf(issue.span, currentSearchCursor);
                if (pos === -1) pos = fullContent.indexOf(issue.span);

                if (pos !== -1) {
                    currentSearchCursor = pos + issue.span.length;
                    return { ...issue, id: `tone-${Date.now()}-${idx}`, start: pos, end: pos + issue.span.length };
                }
                return null;
            }).filter(Boolean);

            setIssues(mappedIssues);
            if (mappedIssues.length > 0) {
                toastUtils.success(t('editor.toasts.toneIssuesFound', { count: mappedIssues.length }));
            } else {
                toastUtils.success(t('editor.toasts.tonePerfect'));
            }
            fetchTokenStatus();
        } catch (err) {
            toastUtils.error(err, t('editor.toasts.aiError'));
        } finally {
            setIsChecking(false);
        }
    };

    // 2. บันทึกเอกสาร
    const handleSave = async () => {
        if (isGuest) return toastUtils.error(t('editor.toasts.guestSaveError'));
        if (!title.trim()) return toastUtils.error(t('editor.toasts.emptyTitleSave'));
        if (!fullContent.trim()) return toastUtils.error(t('editor.toasts.emptyContentSave'));
        setIsSaving(true);
        try {
            const data = { title, content: fullContent, corrections };
            if (currentDocId) {
                await documentService.updateDocument(currentDocId, data);
                localStorage.removeItem('tcheck_local_draft'); // Clear draft after successful persistent save
                toastUtils.success(t('editor.toasts.saveSuccess'));
            } else {
                const res = await documentService.createDocument(data);
                const doc = res.document || res;
                setCurrentDocId(doc.id);
                localStorage.removeItem('tcheck_local_draft'); // Clear draft after successful persistent save
                navigate(`/docs/${doc.id}`, { replace: true });
                toastUtils.success(t('editor.toasts.createSuccess'));
            }
        } catch (error) {
            console.error(error);
            toastUtils.error(error, t('editor.toasts.saveFailed'));
        } finally {
            setIsSaving(false);
        }
    };

    // 3. เลือกเอกสารจาก Modal
    const handleSelectDocument = async (id) => {
        try {
            const res = await documentService.getDocument(id);
            const doc = res.document || res;
            setCurrentDocId(doc.id);
            setTitle(doc.title);
            
            const contentStr = doc.content || '';
            if (contentStr.includes('[---PAGE_BREAK---]')) {
                setPages(contentStr.split('[---PAGE_BREAK---]'));
            } else {
                setPages([contentStr]);
            }

            setShowDocModal(false);
            setIssues([]);
            navigate(`/docs/${doc.id}`, { replace: true });

            const savedCorrections = doc.corrections || [];
            setCorrections(savedCorrections);
            setHistory([...savedCorrections].reverse());
        } catch (error) {
            console.error(error);
            toastUtils.error(error, t('editor.toasts.loadFailed'));
        }
    };

    // 4. นำข้อเสนอแนะไปใช้
    const applyCorrection = (issue) => {
        if (isGuest) return toastUtils.error(t('editor.toasts.autoCorrectMemberOnly'));
        
        // Find page
        let currentOffset = 0;
        let targetPageIndex = -1;
        
        for (let i = 0; i < pages.length; i++) {
            const pageEnd = currentOffset + pages[i].length;
            if (issue.start >= currentOffset && issue.start <= pageEnd) {
                targetPageIndex = i;
                break;
            }
            currentOffset += pages[i].length + 18; // separator
        }

        if (targetPageIndex === -1) {
            toastUtils.error(t('editor.toasts.locationError'));
            return;
        }

        // Calculate accumulated offset manually for target page
        let accumulated = 0;
        for (let i = 0; i < targetPageIndex; i++) {
            accumulated += pages[i].length + 18;
        }

        const actualLocalStart = issue.start - accumulated;
        const actualLocalEnd = issue.end - accumulated;

        const pContent = pages[targetPageIndex];
        if (pContent.substring(actualLocalStart, actualLocalEnd) === issue.span) {
            const newPContent = pContent.substring(0, actualLocalStart) + issue.replacement + pContent.substring(actualLocalEnd);
            handleContentChange(targetPageIndex, newPContent);

            const updatedPages = [...pages];
            updatedPages[targetPageIndex] = newPContent;
            const updatedFullContent = updatedPages.join('[---PAGE_BREAK---]');

            const diff = issue.replacement.length - issue.span.length;
            const updatedIssues = issues.map(item => {
                if (item.id === issue.id) return null;
                if (item.start > issue.start) {
                    return { ...item, start: item.start + diff, end: item.end + diff };
                }
                return item;
            }).filter(Boolean);

            setIssues(updatedIssues);
            const newCorrection = { ...issue, correctedAt: new Date().toISOString() };
            const updatedCorrections = [...corrections, newCorrection];
            setCorrections(updatedCorrections);
            setHistory([newCorrection, ...history]);

            // Sync with backend immediately if currentDocId exists
            if (currentDocId) {
                documentService.updateDocument(currentDocId, {
                    content: updatedFullContent,
                    corrections: updatedCorrections,
                }).catch(err => console.error('Failed to sync correction:', err));
            }

            toastUtils.success(t('editor.toasts.replaceSuccess', { span: issue.span, replacement: issue.replacement }));
        } else {
            toastUtils.error(t('editor.toasts.originalChanged'));
        }
    };

    // 4.1 ละเว้นข้อเสนอแนะ (Ignore)
    const ignoreCorrection = (issueId) => {
        setIssues(issues.filter(item => item.id !== issueId));
    };

    // 5. ส่งออกไฟล์
    const handleExport = () => {
        if (!fullContent.trim()) return toastUtils.error(t('editor.toasts.noContentExport'));
        const element = document.createElement("a");
        const file = new Blob([fullContent.replace(/\[---PAGE_BREAK---\]/g, '\n\n')], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${title || 'เอกสาร'}.txt`;
        document.body.appendChild(element);
        element.click();
        setShowExportModal(false);
    };

    // 6. นำเข้าไฟล์ (Import)
    const triggerFileInput = () => {
        const fileInput = document.getElementById('file-upload');
        if (fileInput) fileInput.click();
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Reset input immediately so same file can be selected again
        e.target.value = null;

        setIsImporting(true);
        try {
            const fileName = file.name;
            const fileType = file.type;
            const extension = fileName.split('.').pop().toLowerCase();
            
            let extractedText = '';

            if (extension === 'txt' || fileType === 'text/plain') {
                // Read TXT
                extractedText = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (event) => resolve(event.target.result);
                    reader.onerror = (error) => reject(error);
                    reader.readAsText(file);
                });
            } else if (extension === 'docx') {
                // Read DOCX using Mammoth
                const arrayBuffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({ arrayBuffer });
                extractedText = result.value;
            } else if (extension === 'pdf' || fileType === 'application/pdf') {
                // Read PDF using PDF.js
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                const maxPages = pdf.numPages;
                const pageTexts = [];
                for (let i = 1; i <= maxPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const strings = textContent.items.map(item => item.str);
                    pageTexts.push(strings.join(' '));
                }
                extractedText = pageTexts.join('\n\n');
            } else {
                toastUtils.error(t('editor.toasts.unsupportedFile'));
                setIsImporting(false);
                return;
            }

            if (!extractedText.trim()) {
                toastUtils.info("ไม่พบข้อความในไฟล์ที่นำเข้า");
                setIsImporting(false);
                return;
            }

            // Replace current content with imported text. Provide option to break pages if it's too long?
            // For simplicity, we put it all in one page or split roughly by character count:
            const CHARS_PER_PAGE = 3000;
            if (extractedText.length > CHARS_PER_PAGE && !isGuest) {
                // Auto split
                const newPages = [];
                for(let i=0; i < extractedText.length; i+=CHARS_PER_PAGE) {
                    newPages.push(extractedText.substring(i, i + CHARS_PER_PAGE));
                }
                setPages(newPages);
            } else {
                setPages([extractedText]);
            }
            
            // Set Title to filename without extension
            const titleWithoutExt = fileName.replace(/\.[^/.]+$/, "");
            setTitle(titleWithoutExt);
            
            setIssues([]);
            setHistory([]);
            setCorrections([]);
            setLastCheckMetadata(null);
            if (currentDocId) {
                // If it was an existing doc, let's keep it but overwrite content (or force new? Let's keep it for now)
            }
            
            toastUtils.success(t('editor.toasts.importSuccess', { fileName }));

        } catch (error) {
            console.error("Import error:", error);
            toastUtils.error(t('editor.toasts.importError'));
        } finally {
            setIsImporting(false);
        }
    };

    // 6.1 คำนวณคะแนนเอกสาร (Health Score)
    const calculateScore = () => {
        if (!fullContent.trim()) return 0;
        const baseScore = 100;
        const penalty = issues.length * 5;
        return Math.max(0, baseScore - penalty);
    };

    // 7. Highlight Renderer for each page
    const renderHighlightedPageText = (pageContent, pageOffset) => {
        if (!pageContent) return null;
        const result = [];
        let cursor = 0;

        const pageEnd = pageOffset + pageContent.length;
        const pageIssues = issues.filter(i => i.start >= pageOffset && i.start < pageEnd && i.start !== -1);
        const sorted = [...pageIssues].sort((a, b) => a.start - b.start);

        for (const m of sorted) {
            const localStart = m.start - pageOffset;
            let localEnd = m.end - pageOffset;

            // Cap localEnd to page length if it spills over (multi-page issues)
            if (localEnd > pageContent.length) localEnd = pageContent.length;
            if (localStart >= pageContent.length) continue;

            if (localStart > cursor) {
                result.push(<span key={`text-${cursor}`}>{pageContent.substring(cursor, localStart)}</span>);
            }

            const highlightedText = pageContent.substring(localStart, localEnd);
            if (highlightedText) {
                result.push(
                    <span key={`hl-${m.id}`} className="bg-error/30 border-b-2 border-error text-transparent opacity-100! inline">
                        {highlightedText}
                    </span>
                );
            }
            cursor = localEnd;
        }

        if (cursor < pageContent.length) {
            result.push(<span key="text-end">{pageContent.substring(cursor)}</span>);
        }
        return result;
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
            {/* Header / Toolbar */}
            <header className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-b px-3 sm:px-4 py-2 flex items-center justify-between shadow-sm z-30 transition-colors gap-2 relative">
                <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                    <div className="bg-[#5B50D6] dark:bg-[#4a40b3] p-1.5 sm:p-2 rounded text-white font-bold text-[10px] sm:text-xs transition-colors shrink-0">
                        <span className="hidden xs:inline">หน้าเอกสาร</span>
                        <FileText size={14} className="xs:hidden" />
                    </div>
                    <div className="flex-1 min-w-0 max-w-[200px] sm:max-w-none flex items-center gap-2">
                        <input
                            className="w-full bg-transparent font-bold text-sm sm:text-base text-gray-900 dark:text-gray-100 outline-none border-b border-transparent focus:border-[#5B50D6] dark:focus:border-[#8A84E2] px-1 transition-colors truncate"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="ชื่อเอกสาร..."
                        />
                        <div className="shrink-0 items-center gap-1 opacity-40 hover:opacity-100 transition-opacity whitespace-nowrap hidden sm:flex">
                            {isDraftSaved ? (
                                <span className="flex items-center gap-1 text-[10px] text-success">
                                    <Check size={10} strokeWidth={3} /> ดราฟต์ล่าสุด
                                </span>
                            ) : (
                                <span className="flex items-center gap-1 text-[10px] text-primary animate-pulse">
                                    <Loader2 size={10} className="animate-spin" /> กำลังบันทึก...
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                    <div className="flex border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-gray-800/50 transition-colors shrink-0 backdrop-blur-sm">
                        {/* Hidden File Input */}
                        <input
                            type="file"
                            id="file-upload"
                            accept=".txt,.docx,.pdf"
                            className="hidden"
                            onChange={handleFileUpload}
                        />
                        <Button
                            variant="toolbar"
                            onClick={triggerFileInput}
                            disabled={isImporting || isChecking}
                            className="px-2.5 sm:px-4"
                            title={`${t('editor.import')} (.txt, .docx, .pdf)`}
                        >
                            {isImporting ? <Loader2 size={18} className="animate-spin" /> : <FileUp size={18} />}
                            <span className="hidden md:inline ml-2">{t('editor.import')}</span>
                        </Button>
                        {!isGuest && (
                            <Button 
                                variant="toolbar" 
                                onClick={() => setShowDocModal(true)}
                                className="px-2.5 sm:px-4 border-l border-gray-200 dark:border-gray-700"
                                title={t('editor.docLibrary')}
                            >
                                <LayoutDashboard size={18} />
                                <span className="hidden md:inline ml-2">{t('editor.docLibrary')}</span>
                            </Button>
                        )}
                        <Button 
                            variant="toolbar" 
                            onClick={handleCheckGrammar} 
                            disabled={isChecking} 
                            className="px-2.5 sm:px-4 text-[#5B50D6] dark:text-[#8A84E2]"
                            title={t('editor.check')}
                        >
                            {isChecking ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                            <span className="hidden sm:inline ml-2">{t('editor.check')}</span>
                        </Button>
                        {!isGuest && (
                            <button
                                onClick={() => setAutoCorrect(v => !v)}
                                title={autoCorrect ? t('editor.autoCorrectOn') : t('editor.autoCorrectOff')}
                                className={`flex items-center gap-2 px-2.5 sm:px-4 border-l border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-all ${autoCorrect ? 'bg-success/5' : ''}`}
                            >
                                <Zap size={18} className={autoCorrect ? 'text-success' : 'text-gray-400'} />
                                <span className={`text-xs font-bold hidden lg:inline ${autoCorrect ? 'text-success' : 'text-gray-400 dark:text-gray-500'}`}>
                                    {t('editor.autoCorrect')}
                                </span>
                            </button>
                        )}
                        {!isGuest && (isPro || !isFree) && (
                            <Button 
                                variant="toolbar" 
                                onClick={() => setShowToneModal(true)} 
                                disabled={isChecking}
                                className="px-2.5 sm:px-4"
                                title={t('editor.tone')}
                            >
                                <Languages size={18} />
                                <span className="hidden xl:inline ml-2">{t('editor.tone')}</span>
                            </Button>
                        )}
                        <Button 
                            variant="toolbar" 
                            onClick={() => setShowExportModal(true)}
                            className="px-2.5 sm:px-4"
                            title={t('editor.export')}
                        >
                            <Download size={18} />
                            <span className="hidden sm:inline ml-2">{t('editor.export')}</span>
                        </Button>
                    </div>
                    
                    {!isGuest && (
                        <Button 
                            variant="primary" 
                            onClick={handleSave} 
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

            <main className="flex-1 flex flex-col lg:flex-row overflow-y-auto relative items-start">
                {/* Modals */}
                {showDocModal && (
                    <Documents
                        onSelectDocument={handleSelectDocument}
                        onClose={() => setShowDocModal(false)}
                        onCreateNew={() => {
                            setCurrentDocId(null); setTitle('เอกสารไม่มีชื่อ'); setPages(['']); setShowDocModal(false); setIssues([]); setHistory([]); setCorrections([]);
                            navigate('/docs', { replace: true }); // ล้าง URL param
                        }}
                    />
                )}

                {/* Tone Modal */}
                {showToneModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-2xl shadow-xl p-6 transition-colors border border-gray-200 dark:border-gray-800">
                            <div className="flex justify-between mb-6">
                                <h2 className="text-xl font-bold dark:text-white">{t('editor.modals.tone.title')}</h2>
                                <Button variant="ghost" size="none" onClick={() => setShowToneModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-500 dark:text-gray-400"><X size={20} /></Button>
                            </div>
                            <div className="space-y-4 mb-8">
                                <label className="flex items-start gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <input
                                        type="radio"
                                        name="tone"
                                        value="strict"
                                        checked={selectedTone === 'strict'}
                                        onChange={() => setSelectedTone('strict')}
                                        className="radio radio-primary mt-1"
                                    />
                                    <div>
                                        <div className="font-semibold dark:text-gray-200">{t('editor.modals.tone.strict.title')}</div>
                                        <div className="text-sm opacity-60 dark:text-gray-400">{t('editor.modals.tone.strict.desc')}</div>
                                    </div>
                                </label>
                                <label className="flex items-start gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <input
                                        type="radio"
                                        name="tone"
                                        value="casual"
                                        checked={selectedTone === 'casual'}
                                        onChange={() => setSelectedTone('casual')}
                                        className="radio radio-primary mt-1"
                                    />
                                    <div>
                                        <div className="font-semibold dark:text-gray-200">{t('editor.modals.tone.casual.title')}</div>
                                        <div className="text-sm opacity-60 dark:text-gray-400">{t('editor.modals.tone.casual.desc')}</div>
                                    </div>
                                </label>
                            </div>
                            <div className="flex justify-end gap-3">
                                <Button variant="ghost" onClick={() => setShowToneModal(false)}>{t('editor.modals.tone.cancel')}</Button>
                                <Button variant="primary" onClick={handleAdjustTone}>{t('editor.modals.tone.apply')}</Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Export Modal */}
                {showExportModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-2xl shadow-xl p-6 transition-colors border border-gray-200 dark:border-gray-800">
                            <div className="flex justify-between mb-6">
                                <h2 className="text-xl font-bold dark:text-white">{t('editor.modals.export.title')}</h2>
                                <Button variant="ghost" size="none" onClick={() => setShowExportModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-500 dark:text-gray-400"><X size={20} /></Button>
                            </div>
                            <div className="space-y-4 mb-8">
                                <Button variant="outline" fullWidth onClick={handleExport} className="justify-start gap-4 p-4 rounded-xl text-left border-gray-200 dark:border-gray-700 font-normal hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    <FileDown size={20} className="text-[#5B50D6] dark:text-[#8A84E2]" />
                                    <div className="flex flex-col items-start leading-tight">
                                        <div className="font-semibold text-gray-900 dark:text-gray-100">{t('editor.modals.export.txt.title')}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{t('editor.modals.export.txt.desc')}</div>
                                    </div>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Editor Area (Multi-Page Paper Style) */}
                <div className="flex-1 w-full flex flex-col items-center p-4 sm:p-6 md:p-12 bg-[#F8F9FA] dark:bg-gray-950/80 transition-colors custom-scrollbar scroll-smooth relative min-h-[calc(100vh-57px)]">
                    
                    {/* Transformation Wrapper for Mobile Scalability */}
                    <div className="w-full flex flex-col items-center gap-10 origin-top transform scale-[0.95] sm:scale-100 md:scale-100 py-8 lg:py-4 transition-transform duration-500">
                        
                        {isLoadingDoc && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm">
                                <Loader2 size={48} className="animate-spin text-[#5B50D6]" />
                            </div>
                        )}

                        {isChecking && issues.length === 0 && (
                            <div className="w-full max-w-[816px] min-h-[1056px] bg-white dark:bg-gray-900 shadow-xl border border-gray-100 dark:border-gray-800 p-20 flex flex-col gap-8 animate-pulse">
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

                        {pages.map((pageContent, idx) => {
                            // Calculate global offset for this page
                            let offset = 0;
                            for (let i = 0; i < idx; i++) {
                                offset += pages[i].length + 18; // length of '[---PAGE_BREAK---]'
                            }

                            return (
                                <div key={idx} id={`page-${idx}`} className="relative w-full max-w-[816px] min-h-[1056px] bg-white dark:bg-gray-900 shadow-2xl dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] border border-[#C7C7C7] dark:border-gray-800 p-6 sm:p-16 md:p-[96px] flex flex-col transition-all duration-300 group hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)]">
                                    
                                    {/* Page Number Badge */}
                                    <div className="absolute -left-12 top-0 h-full hidden xl:flex flex-col items-center py-10 opacity-20 group-hover:opacity-100 transition-opacity">
                                        <div className="sticky top-20 flex flex-col items-center gap-2">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#5B50D6] dark:text-[#8A84E2] vertical-text">{t('editor.page')}</span>
                                            <span className="text-2xl font-black text-gray-300 dark:text-gray-700">{idx + 1}</span>
                                        </div>
                                    </div>

                                    {/* Remove Page Button */}
                                    {pages.length > 1 && (
                                        <button 
                                            onClick={() => removePage(idx)}
                                            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all opacity-100 sm:opacity-40 sm:group-hover:opacity-100 bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm border border-gray-100 dark:border-gray-800"
                                            title={t('editor.removePage')}
                                        >
                                            <X size={18} />
                                        </button>
                                    )}

                                    <div className="relative w-full h-full text-lg leading-relaxed font-sans text-gray-800 dark:text-gray-200 min-h-[800px]">
                                        {/* Backdrop for Highlights */}
                                        <div
                                            className="absolute inset-0 pointer-events-none whitespace-pre-wrap break-words text-transparent z-0 p-0 m-0 border-none outline-none overflow-hidden"
                                            aria-hidden="true"
                                            style={{
                                                fontFamily: "inherit",
                                                fontSize: "inherit",
                                                lineHeight: "inherit",
                                                letterSpacing: "inherit",
                                                boxSizing: 'border-box',
                                                wordBreak: 'break-all',
                                                overflowWrap: 'break-word',
                                            }}
                                        >
                                            {renderHighlightedPageText(pageContent, offset)}
                                            {/* Extra character to match textarea's scroll height/rendering behavior */}
                                            <span className="invisible">{"\n"}</span>
                                        </div>

                                        {/* Page Textarea */}
                                        <textarea
                                            className="absolute inset-0 w-full h-full bg-transparent outline-none resize-none z-10 m-0 p-0 overflow-hidden whitespace-pre-wrap break-words transition-colors placeholder:text-gray-300 dark:placeholder:text-gray-700"
                                            placeholder={idx === 0 ? t('editor.startWriting') : t('editor.newPagePlaceholder')}
                                            value={pageContent}
                                            onChange={(e) => handleContentChange(idx, e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Tab') {
                                                    e.preventDefault();
                                                    const textarea = e.target;
                                                    const start = textarea.selectionStart;
                                                    const end = textarea.selectionEnd;
                                                    const indent = "    "; // 4 spaces for indent
                                                    
                                                    const newContent = pageContent.substring(0, start) + indent + pageContent.substring(end);
                                                    handleContentChange(idx, newContent);
                                                    
                                                    setTimeout(() => {
                                                        textarea.selectionStart = textarea.selectionEnd = start + indent.length;
                                                    }, 0);
                                                }
                                            }}
                                            spellCheck={false}
                                            style={{ 
                                                caretColor: 'currentColor',
                                                fontFamily: "inherit",
                                                fontSize: "inherit",
                                                lineHeight: "inherit",
                                                letterSpacing: "inherit",
                                                boxSizing: 'border-box',
                                                wordBreak: 'break-all',
                                                overflowWrap: 'break-word',
                                            }}
                                        />
                                    </div>
                                    
                                    {/* Visual Footer/Margin */}
                                    <div className="mt-auto pt-10 border-t border-gray-50 dark:border-gray-800/50 flex justify-between items-center opacity-30 text-[10px] font-medium uppercase tracking-widest text-gray-400">
                                        <span>{t('editor.systemName')}</span>
                                        <span>{t('editor.pageOf', { current: idx + 1, total: pages.length })}</span>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Add Page Button */}
                        <button 
                            onClick={addPage}
                            className="bg-white dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-800 w-full max-w-[816px] py-16 rounded-3xl flex flex-col items-center justify-center gap-4 text-gray-400 hover:text-[#5B50D6] dark:hover:text-[#8A84E2] hover:border-[#5B50D6] dark:hover:border-[#8A84E2] hover:bg-gray-50 dark:hover:bg-[#5B50D6]/5 transition-all group scale-95 hover:scale-100"
                        >
                            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-50 dark:bg-gray-800 group-hover:bg-[#5B50D6]/10 transition-colors">
                                <Plus size={24} />
                            </div>
                            <span className="font-bold text-sm">{t('editor.addNewPage')}</span>
                        </button>
                    </div>
                </div>

                {/* Mobile Bottom Action Bar */}
                <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[400px]">
                    <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] rounded-2xl p-2 flex items-center justify-between gap-1">
                        <Button 
                            variant="toolbar" 
                            onClick={handleCheckGrammar} 
                            disabled={isChecking}
                            className={`flex-1 flex-col gap-1! py-3 rounded-xl transition-all ${isChecking ? 'opacity-50' : 'active:scale-95'}`}
                        >
                            {isChecking ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} className="text-[#5B50D6] dark:text-[#8A84E2]" />}
                            <span className="text-[10px] font-bold">{t('editor.check')}</span>
                        </Button>
                        
                        <Button 
                            variant="toolbar" 
                            onClick={() => setShowMobileAnalysis(!showMobileAnalysis)}
                            className={`flex-1 flex-col gap-1! py-3 rounded-xl transition-all ${showMobileAnalysis ? 'bg-[#5B50D6]/10 text-[#5B50D6] dark:text-[#8A84E2]' : ''}`}
                        >
                            <FileText size={20} />
                            <span className="text-[10px] font-bold">{t('editor.analysis')}</span>
                        </Button>

                        <div className="w-px h-8 bg-gray-200 dark:bg-gray-800 mx-1"></div>

                        <Button 
                            variant="toolbar" 
                            onClick={addPage}
                            className="flex-1 flex-col gap-1! py-3 rounded-xl active:scale-95 transition-all text-gray-500"
                        >
                            <Plus size={20} />
                            <span className="text-[10px] font-bold">{t('editor.addPage')}</span>
                        </Button>

                        {!isGuest && (
                            <Button 
                                variant="toolbar" 
                                onClick={handleSave} 
                                disabled={isSaving}
                                className={`flex-1 flex-col gap-1! py-3 rounded-xl active:scale-95 transition-all ${isSaving ? 'opacity-50' : 'text-[#5B50D6]'}`}
                            >
                                <Save size={20} />
                                <span className="text-[10px] font-bold">{t('common.save')}</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Mobile Page Selector (Floating Mini-Widget) */}
                {pages.length > 1 && (
                    <div className="lg:hidden fixed bottom-28 right-6 z-40">
                        <div className="flex flex-col items-center gap-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-gray-200 dark:border-gray-800 p-2 rounded-2xl shadow-xl">
                            {pages.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        const pageElement = document.getElementById(`page-${i}`);
                                        if (pageElement) pageElement.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                                        // Simple active state logic based on scroll would be better, but for now we'll just use numbering
                                        'bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-[#5B50D6]'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Mobile Analysis Bottom Sheet */}
                <div 
                    className={`lg:hidden fixed inset-x-0 bottom-0 z-60 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 rounded-t-[32px] shadow-[0_-8px_32px_rgba(0,0,0,0.1)] transition-transform duration-500 transform ${showMobileAnalysis ? 'translate-y-0' : 'translate-y-full'}`}
                    style={{ height: '70vh' }}
                >
                    <div className="w-full flex flex-col h-full">
                        {/* Drag Handle */}
                        <div className="w-full py-4 flex justify-center" onClick={() => setShowMobileAnalysis(false)}>
                            <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                        </div>

                        <div className="flex border-b border-gray-100 dark:border-gray-800 p-2 gap-2 px-4 shrink-0">
                            <Button variant="tab" onClick={() => setActiveTab('errors')} className={`flex-1 transition-all ${activeTab === 'errors' ? 'bg-gray-100 dark:bg-gray-800 text-[#5B50D6] dark:text-[#8A84E2]' : 'text-gray-400'}`}>
                                {t('editor.recommendations')} ({issues.length})
                            </Button>
                            <Button variant="tab" onClick={() => setActiveTab('history')} className={`flex-1 transition-all ${activeTab === 'history' ? 'bg-gray-100 dark:bg-gray-800 text-[#5B50D6] dark:text-[#8A84E2]' : 'text-gray-400'}`}>
                                {t('editor.history')} ({history.length})
                            </Button>
                            <div className="flex items-center gap-2">
                                {lastCheckMetadata && (
                                    <div className="hidden sm:flex flex-col items-end mr-1">
                                        <span className="text-[8px] font-bold text-gray-400 uppercase leading-none">{t('editor.latest')}</span>
                                        <span className="text-[10px] font-bold text-[#5B50D6] leading-tight">{lastCheckMetadata.tokenUsed} T</span>
                                    </div>
                                )}
                                <Button variant="ghost" size="none" onClick={() => setShowMobileAnalysis(false)} className="p-2 text-gray-400">
                                    <X size={20} />
                                </Button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 pb-24">
                            {/* Re-using the same tab logic */}
                            {activeTab === 'errors' ? (
                                issues.length > 0 ? (
                                    <div className="space-y-4">
                                        {issues.map((issue, idx) => (
                                            <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm relative group">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex flex-col gap-1 w-full relative">
                                                        <span className="text-error line-through text-xs font-medium bg-error/10 px-2 py-1 rounded w-fit">{issue.span}</span>
                                                        <span className="text-success font-bold text-sm bg-success/10 px-2 py-1 rounded w-fit mt-1 shadow-sm">{issue.replacement}</span>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4 leading-relaxed">{issue.reason}</p>
                                                {!isGuest && (
                                                    <div className="flex gap-2">
                                                        <Button variant="outline" onClick={() => ignoreCorrection(issue.id)} className="flex-1 py-3 text-xs font-bold rounded-xl shadow-sm border-error/50 text-error hover:bg-error/10 hover:border-error">
                                                            <X size={14} strokeWidth={3} className="mr-2" /> {t('common.ignore')}
                                                        </Button>
                                                        <Button variant="success" onClick={() => applyCorrection(issue)} className="flex-1 py-3 text-xs font-bold rounded-xl shadow-sm">
                                                            <Check size={14} strokeWidth={3} className="mr-2" /> {t('common.apply')}
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="h-40 flex flex-col items-center justify-center text-center text-gray-400">
                                        <Sparkles size={40} className="mb-4 text-[#5B50D6]" />
                                        <p className="text-sm">{t('editor.noErrors')}</p>
                                    </div>
                                )
                            ) : (
                                <div className="space-y-4">
                                    {history.map((item, idx) => (
                                        <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{new Date(item.correctedAt || item.timestamp).toLocaleTimeString()}</span>
                                                <span className="text-[10px] bg-success/10 text-success px-2 py-0.5 rounded-full font-bold">แก้ไขแล้ว</span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-2 bg-white dark:bg-gray-900 p-2 rounded-lg">
                                                <span className="text-error line-through text-xs font-medium">{item.span}</span>
                                                <span className="text-gray-300">→</span>
                                                <span className="text-success font-bold text-sm">{item.replacement}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {history.length === 0 && (
                                        <div className="h-40 flex flex-col items-center justify-center text-center text-gray-400">
                                            <FileText size={40} className="mb-4" />
                                            <p className="text-sm">{t('editor.noHistory')}</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Mobile Quota Display - Moved to top of content */}
                            <div className="p-4 bg-[#5B50D6]/5 dark:bg-[#5B50D6]/10 rounded-2xl border border-[#5B50D6]/10 mb-4 transition-all">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-[#5B50D6] dark:text-[#8A84E2]">
                                        <Zap size={14} className="fill-current" />
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider">{t('editor.quota')}</span>
                                    </div>
                                    <span className="text-[11px] font-bold text-[#5B50D6] dark:text-[#8A84E2]">
                                        {remainingTokens?.toLocaleString()} / {tokenLimit.toLocaleString()}
                                    </span>
                                </div>
                                <div className="h-2 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div 
                                        className="bg-linear-to-r from-[#5B50D6] to-[#7C74E4] h-full transition-all duration-1000" 
                                        style={{ width: `${Math.min(100, (remainingTokens / tokenLimit) * 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar (Analysis) - Hide on mobile if preferred, or keep as is */}
                <aside className="hidden lg:flex w-[340px] shrink-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex-col z-20 shadow-[-4px_0_15px_-5px_rgba(0,0,0,0.05)] transition-colors sticky top-0 h-[calc(100vh-57px)]">
                    {/* ⚡ NEW QUOTA SECTION (Top) */}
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
                                    className="h-full bg-linear-to-r from-[#5B50D6] to-[#7C74E4] rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(91,80,214,0.3)]"
                                    style={{ width: `${Math.min(100, (remainingTokens / tokenLimit) * 100)}%` }}
                                ></div>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">
                                    {roleLabel}
                                </span>
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">
                                    {userInfo?.username || 'ผู้เยี่ยมชม'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex border-b border-gray-200 dark:border-gray-800 p-2 gap-2 bg-gray-50 dark:bg-gray-950 transition-colors shrink-0">
                        <Button variant="tab" onClick={() => setActiveTab('errors')} className={`flex-1 transition-all ${activeTab === 'errors' ? 'bg-white dark:bg-gray-800 shadow-sm text-[#5B50D6] dark:text-[#8A84E2]' : 'bg-transparent shadow-none text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                            {t('editor.recommendations')} ({issues.length})
                        </Button>
                        <Button variant="tab" onClick={() => setActiveTab('history')} className={`flex-1 transition-all ${activeTab === 'history' ? 'bg-white dark:bg-gray-800 shadow-sm text-[#5B50D6] dark:text-[#8A84E2]' : 'bg-transparent shadow-none text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                            {t('editor.history')} ({history.length})
                        </Button>
                    </div>

                    {lastCheckMetadata && (
                        <div className="flex flex-col p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 transition-colors">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('editor.docStatus', 'สถานะเอกสาร')}</span>
                                <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${calculateScore() > 80 ? 'bg-success/10 text-success' : calculateScore() > 50 ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'}`}>
                                    {calculateScore() > 80 ? t('editor.excellent') : calculateScore() > 50 ? t('editor.needsImprovement') : t('editor.urgentFix')}
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{t('editor.qualityScore')}</span>
                                        <span className={`text-xl font-black ${calculateScore() > 80 ? 'text-success' : calculateScore() > 50 ? 'text-warning' : 'text-error'}`}>
                                            {calculateScore()}<span className="text-[10px] text-gray-400 font-bold ml-0.5">/100</span>
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full transition-all duration-1000 ${calculateScore() > 80 ? 'bg-success' : calculateScore() > 50 ? 'bg-warning' : 'bg-error'}`}
                                            style={{ width: `${calculateScore()}%` }}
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

                    <div className="flex-1 p-4 overflow-y-auto pb-8">
                        {activeTab === 'errors' ? (
                            issues.length > 0 ? (
                                <div className="space-y-4">
                                    {issues.map((issue, idx) => (
                                        <div key={idx} className="p-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative group">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex flex-col gap-1 w-full relative">
                                                    <span className="text-error line-through text-xs font-medium bg-error/10 px-2 py-1 rounded w-fit">{issue.span}</span>
                                                    <span className="text-success font-bold text-sm bg-success/10 px-2 py-1 rounded w-fit mt-1 shadow-sm">{issue.replacement}</span>
                                                    <div className="absolute left-[38px] top-[14px] w-px h-[24px] bg-gray-200 dark:bg-gray-700 -z-10 transition-colors"></div>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4 leading-relaxed transition-colors">{issue.reason}</p>

                                            {!isGuest && (
                                                <div className="flex gap-2 w-full mt-2">
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => ignoreCorrection(issue.id)}
                                                        className="flex-1 py-2 text-xs font-bold rounded-lg border-error/50 text-error hover:bg-error/10 hover:border-error group-hover:shadow-md"
                                                    >
                                                        <X size={14} strokeWidth={3} className="mr-1" /> {t('common.ignore')}
                                                    </Button>
                                                    <Button
                                                        variant="success"
                                                        onClick={() => applyCorrection(issue)}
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
                                    <p className="font-medium text-sm">{t('editor.noErrors')?.split('\n').map((line, i) => <React.Fragment key={i}>{line}<br/></React.Fragment>) || 'No errors'}</p>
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
                                                    <span className="text-[10px] bg-success/15 text-success px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><Check size={10} strokeWidth={3} /> แก้ไขแล้ว</span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-2 bg-gray-50 dark:bg-gray-900/50 p-2 rounded-lg transition-colors">
                                                    <span className="text-error line-through text-xs font-medium">{item.span}</span>
                                                    <span className="text-gray-400 dark:text-gray-600 text-xs">→</span>
                                                    <span className="text-success font-bold text-sm">{item.replacement}</span>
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
            </main>
        </div>
    );
};

export default DocsEditorPage;