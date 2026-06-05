import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { documentService } from "../../services/documentService";
import { grammarService } from "../../services/grammarService";
import { userService } from "../../services/userService";
import { toastUtils } from "../../utils/toast-utils";
import useAuthStore from "../../stores/useAuthStore";


const TOKEN_LIMITS = {
  guest: 1000,
  "user-free": 4000,
  "user-pro": 10000,
  admin: 50000,
};

export const useDocumentEditor = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: urlDocId } = useParams();

  // Auth Store
  const { userInfo } = useAuthStore();
  const isGuest = !userInfo;
  const isFree = userInfo?.role === "user-free" || userInfo?.role === "free";
  const isPro = userInfo?.role === "user-pro" || userInfo?.role === "admin";

  // UI States
  const [showDocModal, setShowDocModal] = useState(false);
  const [showToneModal, setShowToneModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [activeTab, setActiveTab] = useState("errors");
  const [isDraftSaved, setIsDraftSaved] = useState(true);

  // Document Data States
  const [currentDocId, setCurrentDocId] = useState(null);
  const [title, setTitle] = useState(t("editor.untitledDoc"));
  const [pages, setPages] = useState([""]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // AI Grammar States
  const [issues, setIssues] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [history, setHistory] = useState([]);
  const [corrections, setCorrections] = useState([]);
  const [autoCorrect, setAutoCorrect] = useState(false);
  const [lastCheckMetadata, setLastCheckMetadata] = useState(null);
  const [selectedTone, setSelectedTone] = useState("strict");

  // Token Usage
  const [remainingTokens, setRemainingTokens] = useState(null);
  const role = userInfo?.role || "guest";
  const tokenLimit = TOKEN_LIMITS[role] ?? 4000;

  // Get localized role name
  let roleKey = role.replace("user-", "user");
  if (roleKey === "userfree") roleKey = "userFree";
  if (roleKey === "userpro") roleKey = "userPro";
  const roleLabel = t(`profile.role.${roleKey}`, {
    defaultValue: t("profile.role.userFree"),
  });

  const fetchTokenStatus = useCallback(async () => {
    if (isGuest) {
      setRemainingTokens(TOKEN_LIMITS.guest);
      return;
    }
    try {
      const data = await userService.checkToken();
      setRemainingTokens(data.remaining_tokens);
    } catch (error) {
      console.error("Failed to fetch tokens:", error);
      setRemainingTokens((prev) => (prev === null ? tokenLimit : prev));
    }
  }, [isGuest, tokenLimit]);

  useEffect(() => {
    fetchTokenStatus();
  }, [userInfo, fetchTokenStatus]);

  // Load Document
  useEffect(() => {
    setIssues([]);
    if (urlDocId && !isGuest) {
      setIsLoadingDoc(true);
      documentService
        .getDocument(urlDocId)
        .then((res) => {
          const doc = res.document || res;
          const docId = doc.id || doc._id;
          setCurrentDocId(docId);
          setTitle(doc.title);

          const contentStr = doc.content || "";
          if (contentStr.includes("[---PAGE_BREAK---]")) {
            setPages(contentStr.split("[---PAGE_BREAK---]"));
          } else {
            setPages([contentStr]);
          }

          const savedIssues = localStorage.getItem(
            `tcheck_cache_issues_${docId}`,
          );
          if (savedIssues) setIssues(JSON.parse(savedIssues));
          const savedCorrections = doc.corrections || [];
          setCorrections(savedCorrections);
          setHistory([...savedCorrections].reverse());
        })
        .catch((err) => {
          console.error("Load error:", err);
          toastUtils.error(err, t("editor.toasts.loadDocFailed"));
          navigate("/docs", { replace: true });
        })
        .finally(() => setIsLoadingDoc(false));
    } else if (!urlDocId) {
      const savedDraft = localStorage.getItem("tcheck_local_draft");
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          setTitle(draft.title || t("editor.untitledDoc"));
          setPages(draft.pages || [""]);
          setIssues(draft.issues || []);
          setLastCheckMetadata(draft.metadata || null);
          if (draft.corrections) {
            setCorrections(draft.corrections);
            setHistory([...draft.corrections].reverse());
          }
        } catch (e) {
          console.error("Failed to parse draft:", e);
        }
      }
    }
  }, [urlDocId, isGuest, navigate, t]);

  // Local Persistence
  useEffect(() => {
    const timeout = setTimeout(() => {
      const draftData = {
        title,
        pages,
        issues,
        metadata: lastCheckMetadata,
        corrections,
        updatedAt: new Date().toISOString(),
      };

      if (currentDocId) {
        localStorage.setItem(
          `tcheck_cache_issues_${currentDocId}`,
          JSON.stringify(issues),
        );
      } else {
        localStorage.setItem("tcheck_local_draft", JSON.stringify(draftData));
      }
      setIsDraftSaved(true);
    }, 1000);

    setIsDraftSaved(false);
    return () => clearTimeout(timeout);
  }, [title, pages, issues, lastCheckMetadata, corrections, currentDocId]);

  const fullContent = pages.join("[---PAGE_BREAK---]");

  const handleContentChange = (index, newContent) => {
    setPages((prevPages) => {
      const newPages = [...prevPages];
      newPages[index] = newContent;
      return newPages;
    });
    if (issues.length > 0) setIssues([]);
  };

  const addPage = () => {
    if (isGuest && pages.length >= 1) {
      return toastUtils.error(t("editor.toasts.guestOnePageLimit"));
    }
    setPages([...pages, ""]);
    toastUtils.success(t("editor.toasts.pageAdded"));
  };

  const removePage = (index) => {
    if (pages.length <= 1) return;
    const newPages = pages.filter((_, i) => i !== index);
    setPages(newPages);
    toastUtils.success(t("editor.toasts.pageRemoved"));
  };

  const handleCheckGrammar = async () => {
    if (!fullContent.trim())
      return toastUtils.error(t("editor.toasts.emptyTextCheck"));
    setIsChecking(true);
    setActiveTab("errors");
    try {
      if (!isGuest) {
        const tokenData = await userService.checkToken();
        if (tokenData.remaining_tokens <= 0) {
          toastUtils.error(t("editor.toasts.insufficientQuotaCheck"));
          setIsChecking(false);
          return;
        }
      }

      const res = await grammarService.checkGrammar(fullContent, "normal");
      let issuesArray = res.issues || [];
      if (!Array.isArray(issuesArray)) issuesArray = issuesArray.issues || [];

      let currentSearchCursor = 0;
      const mappedIssues = issuesArray
        .map((issue, idx) => {
          let pos = fullContent.indexOf(issue.span, currentSearchCursor);
          if (pos === -1) pos = fullContent.indexOf(issue.span);
          if (pos !== -1) {
            currentSearchCursor = pos + issue.span.length;
            return {
              ...issue,
              id: `err-${Date.now()}-${idx}`,
              start: pos,
              end: pos + issue.span.length,
            };
          }
          return null;
        })
        .filter(Boolean);

      if (autoCorrect && mappedIssues.length > 0) {
        let newFullContent = fullContent;
        const newCorrections = [];
        const sortedAsc = [...mappedIssues].sort((a, b) => a.start - b.start);
        let offset = 0;
        for (const issue of sortedAsc) {
          const adjStart = issue.start + offset;
          const adjEnd = issue.end + offset;
          newFullContent =
            newFullContent.substring(0, adjStart) +
            issue.replacement +
            newFullContent.substring(adjEnd);
          const diff = issue.replacement.length - issue.span.length;
          newCorrections.push({
            span: issue.span,
            replacement: issue.replacement,
            reason: issue.reason,
            correctedAt: new Date().toISOString(),
          });
          offset += diff;
        }

        if (newFullContent.includes("[---PAGE_BREAK---]")) {
          setPages(newFullContent.split("[---PAGE_BREAK---]"));
        } else {
          setPages([newFullContent]);
        }

        setIssues([]);
        const allCorrections = [...corrections, ...newCorrections];
        setCorrections(allCorrections);
        setHistory([...newCorrections].reverse().concat(history));
        setActiveTab("history");
        toastUtils.success(
          t("editor.toasts.autoCorrectSuccess", { count: mappedIssues.length }),
        );

        if (currentDocId) {
          documentService
            .updateDocument(currentDocId, {
              content: newFullContent,
              corrections: allCorrections,
            })
            .catch((err) =>
              console.error("Failed to sync auto-corrections:", err),
            );
        }
      } else {
        setIssues(mappedIssues);
        const tokenInfo = res.metadata
          ? t("editor.tokenUsedInfo", { count: res.metadata.tokenUsed })
          : "";
        if (mappedIssues.length > 0) {
          toastUtils.success(
            t("editor.toasts.issuesFound", {
              count: mappedIssues.length,
              tokenInfo,
            }),
          );
        } else {
          toastUtils.success(t("editor.toasts.noIssuesFound", { tokenInfo }));
        }
      }
      setLastCheckMetadata(res.metadata || null);
      fetchTokenStatus();
    } catch (err) {
      console.error(err);
      toastUtils.error(err, t("editor.toasts.aiError"));
    } finally {
      setIsChecking(false);
    }
  };

  const handleAdjustTone = async () => {
    if (!fullContent.trim()) {
      toastUtils.error(t("editor.toasts.emptyTextTone"));
      setShowToneModal(false);
      return;
    }
    setIsChecking(true);
    setActiveTab("errors");
    setShowToneModal(false);
    try {
      const res = await grammarService.checkGrammar(fullContent, selectedTone);
      let issuesArray = res.issues || [];
      if (!Array.isArray(issuesArray)) issuesArray = issuesArray.issues || [];

      let currentSearchCursor = 0;
      const mappedIssues = issuesArray
        .map((issue, idx) => {
          let pos = fullContent.indexOf(issue.span, currentSearchCursor);
          if (pos === -1) pos = fullContent.indexOf(issue.span);
          if (pos !== -1) {
            currentSearchCursor = pos + issue.span.length;
            return {
              ...issue,
              id: `tone-${Date.now()}-${idx}`,
              start: pos,
              end: pos + issue.span.length,
            };
          }
          return null;
        })
        .filter(Boolean);

      setIssues(mappedIssues);
      if (mappedIssues.length > 0) {
        toastUtils.success(
          t("editor.toasts.toneIssuesFound", { count: mappedIssues.length }),
        );
      } else {
        toastUtils.success(t("editor.toasts.tonePerfect"));
      }
      fetchTokenStatus();
    } catch (err) {
      toastUtils.error(err, t("editor.toasts.aiError"));
    } finally {
      setIsChecking(false);
    }
  };

  const handleSave = async () => {
    if (isGuest) return toastUtils.error(t("editor.toasts.guestSaveError"));
    if (!title.trim())
      return toastUtils.error(t("editor.toasts.emptyTitleSave"));
    if (!fullContent.trim())
      return toastUtils.error(t("editor.toasts.emptyContentSave"));
    setIsSaving(true);
    try {
      const data = { title, content: fullContent, corrections };
      if (currentDocId) {
        await documentService.updateDocument(currentDocId, data);
        localStorage.removeItem("tcheck_local_draft");
        sessionStorage.removeItem("tcheck_doclist"); // เคลียร์แคชคลังเอกสารเพื่อให้หน้า Modal โหลดข้อมูลใหม่
        toastUtils.success(t("editor.toasts.saveSuccess"));
      } else {
        const res = await documentService.createDocument(data);
        const doc = res.document || res;
        setCurrentDocId(doc.id || doc._id);
        localStorage.removeItem("tcheck_local_draft");
        sessionStorage.removeItem("tcheck_doclist"); // เคลียร์แคชคลังเอกสารเพื่อให้หน้า Modal โหลดข้อมูลใหม่
        navigate(`/docs/${doc.id || doc._id}`, { replace: true });
        toastUtils.success(t("editor.toasts.createSuccess"));
      }
    } catch (error) {
      console.error(error);
      toastUtils.error(error, t("editor.toasts.saveFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectDocument = async (id) => {
    try {
      const res = await documentService.getDocument(id);
      const doc = res.document || res;
      setCurrentDocId(doc.id || doc._id);
      setTitle(doc.title);
      const contentStr = doc.content || "";
      setPages(
        contentStr.includes("[---PAGE_BREAK---]")
          ? contentStr.split("[---PAGE_BREAK---]")
          : [contentStr],
      );
      setShowDocModal(false);
      setIssues([]);
      navigate(`/docs/${doc.id || doc._id}`, { replace: true });
      const savedCorrections = doc.corrections || [];
      setCorrections(savedCorrections);
      setHistory([...savedCorrections].reverse());
    } catch (error) {
      console.error(error);
      toastUtils.error(error, t("editor.toasts.loadFailed"));
    }
  };

  const applyCorrection = (issue) => {
    if (isGuest)
      return toastUtils.error(t("editor.toasts.autoCorrectMemberOnly"));

    let currentOffset = 0;
    let targetPageIndex = -1;
    for (let i = 0; i < pages.length; i++) {
      const pageEnd = currentOffset + pages[i].length;
      if (issue.start >= currentOffset && issue.start <= pageEnd) {
        targetPageIndex = i;
        break;
      }
      currentOffset += pages[i].length + 18;
    }

    if (targetPageIndex === -1)
      return toastUtils.error(t("editor.toasts.locationError"));

    let accumulated = 0;
    for (let i = 0; i < targetPageIndex; i++)
      accumulated += pages[i].length + 18;

    const localStart = issue.start - accumulated;
    const localEnd = issue.end - accumulated;
    const pContent = pages[targetPageIndex];

    if (pContent.substring(localStart, localEnd) === issue.span) {
      const newPContent =
        pContent.substring(0, localStart) +
        issue.replacement +
        pContent.substring(localEnd);
      handleContentChange(targetPageIndex, newPContent);

      const updatedPages = [...pages];
      updatedPages[targetPageIndex] = newPContent;
      const updatedFullContent = updatedPages.join("[---PAGE_BREAK---]");

      const diff = issue.replacement.length - issue.span.length;
      const updatedIssues = issues
        .map((item) => {
          if (item.id === issue.id) return null;
          if (item.start > issue.start)
            return { ...item, start: item.start + diff, end: item.end + diff };
          return item;
        })
        .filter(Boolean);

      setIssues(updatedIssues);
      const newCorrection = { ...issue, correctedAt: new Date().toISOString() };
      const updatedCorrections = [...corrections, newCorrection];
      setCorrections(updatedCorrections);
      setHistory([newCorrection, ...history]);

      if (currentDocId) {
        documentService
          .updateDocument(currentDocId, {
            content: updatedFullContent,
            corrections: updatedCorrections,
          })
          .catch((err) => console.error("Failed to sync correction:", err));
      }
      toastUtils.success(
        t("editor.toasts.replaceSuccess", {
          span: issue.span,
          replacement: issue.replacement,
        }),
      );
    } else {
      toastUtils.error(t("editor.toasts.originalChanged"));
    }
  };

  const ignoreCorrection = (issueId) =>
    setIssues(issues.filter((item) => item.id !== issueId));

  const handleExport = () => {
    if (!fullContent.trim())
      return toastUtils.error(t("editor.toasts.noContentExport"));
    const element = document.createElement("a");
    const file = new Blob(
      [fullContent.replace(/\[---PAGE_BREAK---\]/g, "\n\n")],
      { type: "text/plain" },
    );
    element.href = URL.createObjectURL(file);
    element.download = `${title || t("editor.untitledDoc")}.txt`;
    document.body.appendChild(element);
    element.click();
    setShowExportModal(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = null;
    setIsImporting(true);
    try {
      const fileName = file.name;
      const fileType = file.type;
      const extension = fileName.split('.').pop().toLowerCase();
      
      let extractedText = '';

      if (extension === 'txt' || fileType === 'text/plain') {
        extractedText = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target.result);
          reader.onerror = (error) => reject(error);
          reader.readAsText(file);
        });
      } else if (extension === 'docx') {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        extractedText = result.value;
      } else if (extension === 'pdf' || fileType === 'application/pdf') {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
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
        toastUtils.error("ไม่พบข้อความในไฟล์ที่นำเข้า");
        setIsImporting(false);
        return;
      }

      const CHARS_PER_PAGE = 3000;
      if (extractedText.length > CHARS_PER_PAGE && !isGuest) {
        const newPages = [];
        for(let i=0; i < extractedText.length; i+=CHARS_PER_PAGE) {
          newPages.push(extractedText.substring(i, i + CHARS_PER_PAGE));
        }
        setPages(newPages);
      } else {
        setPages([extractedText]);
      }

      setTitle(fileName.replace(/\.[^/.]+$/, ""));
      setIssues([]);
      setHistory([]);
      setCorrections([]);
      setLastCheckMetadata(null);
      
      toastUtils.success(t('editor.toasts.importSuccess', { fileName }));
    } catch (error) {
      console.error("Import error:", error);
      toastUtils.error(t('editor.toasts.importError'));
    } finally {
      setIsImporting(false);
    }
  };

  const calculateScore = () => {
    if (!fullContent.trim()) return 0;
    const baseScore = 100;
    const penalty = issues.length * 5;
    return Math.max(0, baseScore - penalty);
  };

  const handleCreateNew = () => {
    setCurrentDocId(null);
    setTitle(t("editor.untitledDoc"));
    setPages([""]);
    setShowDocModal(false);
    setIssues([]);
    setHistory([]);
    setCorrections([]);
    navigate("/docs", { replace: true });
  };

  return {
    // Auth & User State
    isGuest,
    isFree,
    isPro,
    userInfo,
    remainingTokens,
    tokenLimit,
    roleLabel,

    // Modal States
    showDocModal,
    setShowDocModal,
    showToneModal,
    setShowToneModal,
    showExportModal,
    setShowExportModal,

    // Editor States
    activeTab,
    setActiveTab,
    isDraftSaved,
    setIsDraftSaved,
    currentDocId,
    setCurrentDocId,
    title,
    setTitle,
    pages,
    setPages,
    isSaving,
    setIsSaving,
    isLoadingDoc,
    setIsLoadingDoc,
    isImporting,
    setIsImporting,

    // AI States
    issues,
    setIssues,
    isChecking,
    setIsChecking,
    history,
    setHistory,
    corrections,
    setCorrections,
    autoCorrect,
    setAutoCorrect,
    lastCheckMetadata,
    setLastCheckMetadata,
    selectedTone,
    setSelectedTone,

    // Helpers
    fullContent,

    // Handlers
    handleContentChange,
    addPage,
    removePage,
    handleCheckGrammar,
    handleAdjustTone,
    handleSave,
    handleSelectDocument,
    applyCorrection,
    ignoreCorrection,
    handleExport,
    handleFileUpload,
    calculateScore,
    handleCreateNew,
  };
};
