import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  LogOut,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  EXAM_METADATA,
  EXAM_QUESTIONS,
  EXAM_SECTIONS,
  getQuestionsByIds,
} from '../data/examQuestions';
import { auth, signInAdminWithGoogle, signOutAdmin } from '../lib/firebase';
import {
  deleteSubmission,
  ExamSubmissionRecord,
  exportSubmissionsToCsv,
  fetchAllSubmissions,
  formatDuration,
  subscribeToSubmissions,
} from '../services/examService';
import { UiLang } from './TopBar';

interface AdminResultsPortalProps {
  lang: UiLang;
}

type StatusFilter = 'all' | 'passed' | 'failed';
type SortOption = 'newest' | 'highest' | 'lowest' | 'name';

function GoogleLogoMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function getAuthErrorDetails(
  error: unknown,
  isAr: boolean,
): { message: string; showOpenNewTabHint: boolean } {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error);
  const combined = `${rawCode} ${rawMessage}`.toLowerCase();

  if (
    combined.includes('popup-closed-by-user') ||
    combined.includes('cancelled-popup-request')
  ) {
    return {
      message: isAr
        ? 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية. يرجى المحاولة مرة أخرى.'
        : 'The Google sign-in popup was closed before completing. Please try again.',
      showOpenNewTabHint: false,
    };
  }

  if (combined.includes('popup-blocked')) {
    return {
      message: isAr
        ? 'قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة. افتح بوابة الإدارة في تبويب مستقل أو اسمح بالنوافذ المنبثقة لهذا الموقع.'
        : 'Your browser blocked the Google sign-in popup. Open the Admin Portal directly in a new browser tab or allow popups for this site.',
      showOpenNewTabHint: true,
    };
  }

  if (combined.includes('unauthorized-domain')) {
    return {
      message: isAr
        ? 'نطاق المعاينة الحالي غير مصرح به في إعدادات تسجيل الدخول. افتح رابط التطبيق المنشور أو أضف النطاق إلى Firebase Authentication.'
        : 'This domain is not authorized for Google Sign-In. Open the published app URL or authorize this domain in Firebase Authentication.',
      showOpenNewTabHint: true,
    };
  }

  if (combined.includes('network-request-failed')) {
    return {
      message: isAr
        ? 'تعذر الاتصال بخدمة Google. يرجى التحقق من اتصال الإنترنت والمحاولة مجدداً.'
        : 'Network error while contacting Google. Check your internet connection and try again.',
      showOpenNewTabHint: false,
    };
  }

  const codeSuffix = rawCode ? ` (${rawCode})` : '';
  return {
    message: isAr
      ? `تعذر تسجيل الدخول بحساب Google${codeSuffix}. إذا كنت داخل إطار معاينة، جرب فتح بوابة الإدارة في تبويب جديد.`
      : `Google sign-in failed${codeSuffix}. If you are viewing inside an embedded frame, open the Admin Portal in a standalone tab.`,
    showOpenNewTabHint: true,
  };
}

export const AdminResultsPortal: React.FC<AdminResultsPortalProps> = ({
  lang,
}) => {
  const isAr = lang === 'ar';

  const adminPortalUrl = useMemo(() => {
    if (typeof window === 'undefined') return '/#/admin';
    return `${window.location.origin}/#/admin`;
  }, []);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<{
    message: string;
    showOpenNewTabHint: boolean;
  } | null>(null);

  const [records, setRecords] = useState<ExamSubmissionRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Table filter & modal state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [inspectRecord, setInspectRecord] =
    useState<ExamSubmissionRecord | null>(null);
  const [inspectFilter, setInspectFilter] = useState<
    'all' | 'correct' | 'incorrect'
  >('all');
  const [deleteTarget, setDeleteTarget] =
    useState<ExamSubmissionRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Live Firestore listener for all incoming student submissions (collated in real time on the Admin Portal)
  useEffect(() => {
    if (!authReady || !user) {
      setRecords([]);
      setPermissionDenied(false);
      setFetchError(null);
      setLoadingRecords(false);
      return;
    }

    setLoadingRecords(true);
    setPermissionDenied(false);
    setFetchError(null);

    const unsubscribe = subscribeToSubmissions(
      (liveRecords) => {
        setRecords(liveRecords);
        setPermissionDenied(false);
        setFetchError(null);
        setLoadingRecords(false);
      },
      (error) => {
        const msg = error.message.toLowerCase();
        if (msg.includes('permission') || msg.includes('insufficient')) {
          setPermissionDenied(true);
        } else {
          setFetchError(
            isAr
              ? 'تعذر الاتصال المباشر بسجل النتائج. يرجى الضغط على تحديث.'
              : 'Unable to listen to live submissions. Please click Refresh.',
          );
        }
        setLoadingRecords(false);
      },
      300,
    );

    return unsubscribe;
  }, [authReady, user, isAr]);

  const handleManualRefresh = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoadingRecords(true);
    setFetchError(null);
    try {
      const data = await fetchAllSubmissions(300);
      setRecords(data);
      setPermissionDenied(false);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (
        msg.toLowerCase().includes('permission') ||
        msg.toLowerCase().includes('insufficient')
      ) {
        setPermissionDenied(true);
      } else {
        setFetchError(
          isAr
            ? 'تعذر تحديث النتائج حالياً. يرجى المحاولة مرة أخرى.'
            : 'Unable to refresh results right now. Please try again.',
        );
      }
    } finally {
      setLoadingRecords(false);
    }
  }, [isAr]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInAdminWithGoogle();
    } catch (error) {
      setAuthError(getAuthErrorDetails(error, isAr));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
  };

  const handleCopyAdminLink = async () => {
    try {
      await navigator.clipboard.writeText(adminPortalUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard API may be restricted in some preview iframes
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteSubmission(deleteTarget.id);
      if (inspectRecord?.id === deleteTarget.id) {
        setInspectRecord(null);
      }
      setDeleteTarget(null);
    } catch {
      setFetchError(
        isAr
          ? 'تعذر حذف السجل. يرجى التحقق من الصلاحيات.'
          : 'Failed to delete the submission record.',
      );
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = records.filter((rec) => {
      const matchesQuery =
        !q ||
        rec.studentName.toLowerCase().includes(q) ||
        rec.studentId.toLowerCase().includes(q);
      const passed = rec.percentage >= EXAM_METADATA.passPercentage;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'passed' && passed) ||
        (statusFilter === 'failed' && !passed);
      return matchesQuery && matchesStatus;
    });

    const sorted = [...list];
    if (sortBy === 'highest') {
      sorted.sort((a, b) => b.percentage - a.percentage || b.score - a.score);
    } else if (sortBy === 'lowest') {
      sorted.sort((a, b) => a.percentage - b.percentage || a.score - b.score);
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.studentName.localeCompare(b.studentName));
    } else {
      sorted.sort(
        (a, b) =>
          (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0),
      );
    }
    return sorted;
  }, [records, searchQuery, statusFilter, sortBy]);

  const kpis = useMemo(() => {
    const total = records.length;
    if (total === 0) {
      return {
        total: 0,
        avgScore: '0.0',
        avgPct: 0,
        passRate: 0,
        highestScore: 0,
        highestOutOf: EXAM_METADATA.totalMarks,
      };
    }
    const sumScore = records.reduce((acc, r) => acc + r.score, 0);
    const sumPct = records.reduce((acc, r) => acc + r.percentage, 0);
    const passedCount = records.filter(
      (r) => r.percentage >= EXAM_METADATA.passPercentage,
    ).length;
    const topRecord = records.reduce(
      (best, r) => (r.percentage > best.percentage ? r : best),
      records[0],
    );
    return {
      total,
      avgScore: (sumScore / total).toFixed(1),
      avgPct: Math.round(sumPct / total),
      passRate: Math.round((passedCount / total) * 100),
      highestScore: topRecord.score,
      highestOutOf: topRecord.totalQuestions || EXAM_METADATA.totalMarks,
    };
  }, [records]);

  const inspectQuestions = useMemo(() => {
    if (!inspectRecord) return [];
    if (inspectRecord.questionIds.length > 0) {
      return getQuestionsByIds(inspectRecord.questionIds);
    }
    return EXAM_QUESTIONS;
  }, [inspectRecord]);

  // Waiting for Firebase Auth initialization
  if (!authReady) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin mb-3 text-[#047857]" />
        <p className="text-sm">
          {isAr
            ? 'جاري التحقق من جلسة الإدارة...'
            : 'Checking administrator session...'}
        </p>
      </main>
    );
  }

  // Unauthenticated Detached Admin Gate
  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <p className="text-sm font-medium text-[#047857] mb-2">
            {isAr
              ? EXAM_METADATA.organizationAr
              : EXAM_METADATA.organizationEn}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            {isAr
              ? 'بوابة الإدارة المستقلة وسجل النتائج'
              : 'Standalone Examiner Results Portal'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
            {isAr
              ? 'هذه البوابة منفصلة تماماً عن صفحة اختبار الطلاب. تُجمع نتائج جميع الطلاب تلقائياً وفوراً داخل هذه اللوحة بمجرد انتهاء كل طالب أو انتهاء وقته. سجّل الدخول بحساب Google المعتمد للإدارة لمشاهدة النتائج ومراجعتها وتصديرها.'
              : 'This portal is detached from the student examination page. All student exam submissions are collated here automatically in real time as each participant finishes or times out. Sign in with your authorized administrator Google account to view, inspect, and export all results.'}
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
            <p className="text-xs font-semibold text-slate-700 mb-1.5">
              {isAr
                ? 'الرابط المباشر لبوابة الإدارة:'
                : 'Direct Admin Portal Link:'}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code
                dir="ltr"
                className="font-mono-tabular text-xs text-slate-700 break-all"
              >
                {adminPortalUrl}
              </code>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyAdminLink()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-[#047857]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedLink
                      ? isAr
                        ? 'تم النسخ'
                        : 'Copied'
                      : isAr
                        ? 'نسخ الرابط'
                        : 'Copy Link'}
                  </span>
                </button>
                <a
                  href={adminPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isAr ? 'فتح في تبويب جديد' : 'Open in New Tab'}</span>
                </a>
              </div>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="flex flex-col gap-3 text-sm text-red-900 bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{authError.message}</span>
              </div>
              {authError.showOpenNewTabHint && (
                <div>
                  <a
                    href={adminPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-900 underline underline-offset-2 hover:text-red-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? 'افتح بوابة الإدارة في تبويب متصفح مستقل ثم سجّل الدخول'
                        : 'Open Admin Portal in a standalone browser tab to sign in'}
                    </span>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Official Google Sign-In Button */}
          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignIn}
            className="inline-flex items-center justify-center gap-3 px-5 py-2.5 rounded-md bg-white border border-[#747775] text-[#1F1F1F] text-sm font-medium shadow-2xs hover:bg-slate-50 active:bg-slate-100 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
          >
            {authLoading ? (
              <Loader2
                className="w-4 h-4 animate-spin text-slate-600"
                aria-hidden="true"
              />
            ) : (
              <GoogleLogoMark />
            )}
            <span>
              {isAr ? 'تسجيل الدخول باستخدام Google' : 'Sign in with Google'}
            </span>
          </button>
        </div>
      </main>
    );
  }

  // Signed in, but unauthorized email
  if (permissionDenied) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center mb-4">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            {isAr
              ? 'هذا الحساب غير مصرح له بعرض سجل النتائج'
              : 'Administrator Access Required'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            {isAr
              ? `أنت مسجل الدخول حالياً بالحساب (${user.email ?? ''})، وهو غير مدرج ضمن قائمة المشرفين المصرح لهم بقراءة نتائج الطلاب.`
              : `You are currently signed in as ${user.email ?? ''}, which does not have administrator permissions to view student results.`}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>
              {isAr
                ? 'تسجيل الخروج والتبديل لحساب الإدارة'
                : 'Sign Out & Switch Account'}
            </span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-6 pb-6 mb-8 border-b border-slate-200">
        <div>
          <p className="text-sm font-medium text-[#047857] mb-1.5">
            {isAr
              ? EXAM_METADATA.organizationAr
              : EXAM_METADATA.organizationEn}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {isAr
              ? 'سجل نتائج اختبار تصميم المواقع الإلكترونية'
              : 'Website Design Examination — Collated Results'}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>
              {isAr ? 'المشرف:' : 'Administrator:'}{' '}
              <strong className="font-medium text-slate-700">
                {user.email}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isAr
                ? `${EXAM_METADATA.totalQuestions} سؤالاً عشوائياً لكل طالب (بنك ${EXAM_METADATA.questionPoolSize} سؤال) · ${EXAM_METADATA.durationMinutes} دقيقة · تحديث تلقائي مباشر`
                : `${EXAM_METADATA.totalQuestions} Shuffled MCQs per Student (${EXAM_METADATA.questionPoolSize}-Question Pool) · ${EXAM_METADATA.durationMinutes} Min · Live Collated`}
            </span>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleCopyAdminLink()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {copiedLink ? (
              <Check className="w-4 h-4 text-[#047857]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {copiedLink
                ? isAr
                  ? 'تم نسخ الرابط'
                  : 'Link Copied'
                : isAr
                  ? 'نسخ رابط الإدارة'
                  : 'Copy Admin Link'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowAnswerKey(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'نموذج الإجابة' : 'Answer Key'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleManualRefresh()}
            disabled={loadingRecords}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RefreshCw
              className={`w-4 h-4 ${loadingRecords ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'طباعة' : 'Print'}</span>
          </button>

          <button
            type="button"
            disabled={filteredRecords.length === 0}
            onClick={() => exportSubmissionsToCsv(filteredRecords)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'خروج' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {/* 4-Column Full-Width KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 mb-1.5">
            {isAr ? 'إجمالي الطلاب المختبرين' : 'Total Submissions'}
          </p>
          <p className="font-mono-tabular text-3xl font-bold text-slate-900">
            {kpis.total}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 mb-1.5">
            {isAr ? 'متوسط الدرجات' : 'Average Score'}
          </p>
          <p className="font-mono-tabular text-3xl font-bold text-slate-900">
            {kpis.avgScore}
            <span className="text-base font-medium text-slate-400">
              {' '}
              / {EXAM_METADATA.totalMarks} ({kpis.avgPct}%)
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 mb-1.5">
            {isAr ? 'نسبة النجاح (≥ 50%)' : 'Pass Rate (≥ 50%)'}
          </p>
          <p className="font-mono-tabular text-3xl font-bold text-[#047857]">
            {kpis.passRate}%
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 mb-1.5">
            {isAr ? 'أعلى درجة مسجلة' : 'Highest Score'}
          </p>
          <p className="font-mono-tabular text-3xl font-bold text-slate-900">
            {kpis.highestScore}
            <span className="text-base font-medium text-slate-400">
              {' '}
              / {kpis.highestOutOf}
            </span>
          </p>
        </div>
      </section>

      {fetchError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
          <span>{fetchError}</span>
        </div>
      )}

      {/* Search, Filter & Sort Toolbar */}
      <section className="no-print bg-white border border-slate-200 rounded-t-xl p-4 flex flex-wrap items-center justify-between gap-4 border-b-0">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAr
                ? 'بحث باسم الطالب أو رقم البطاقة...'
                : 'Search by student name or ID card...'
            }
            className="w-full ps-10 pe-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', labelAr: 'الكل', labelEn: 'All' },
                { id: 'passed', labelAr: 'ناجح', labelEn: 'Passed' },
                { id: 'failed', labelAr: 'دون النجاح', labelEn: 'Below Pass' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isAr ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>

          <select
            aria-label={isAr ? 'ترتيب النتائج' : 'Sort results'}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
          >
            <option value="newest">
              {isAr ? 'الأحدث تسليماً' : 'Most Recent'}
            </option>
            <option value="highest">
              {isAr ? 'الأعلى درجة' : 'Highest Score'}
            </option>
            <option value="lowest">
              {isAr ? 'الأقل درجة' : 'Lowest Score'}
            </option>
            <option value="name">
              {isAr ? 'حسب الاسم' : 'Student Name'}
            </option>
          </select>
        </div>
      </section>

      {/* Results Table */}
      <section className="bg-white border border-slate-200 rounded-b-xl overflow-hidden">
        {loadingRecords ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin mb-3 text-[#047857]" />
            <p className="text-sm">
              {isAr ? 'جاري تحميل سجل النتائج...' : 'Loading exam results...'}
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-base font-semibold text-slate-900 mb-1">
              {records.length === 0
                ? isAr
                  ? 'لا توجد نتائج مسجلة حتى الآن'
                  : 'No student submissions yet'
                : isAr
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'No matching results found'}
            </p>
            <p className="text-sm text-slate-500">
              {records.length === 0
                ? isAr
                  ? 'بمجرد أن ينهي أي طالب الاختبار أو ينتهي وقته (40 دقيقة)، ستظهر درجته هنا مباشرة.'
                  : 'As soon as any student submits or reaches the 40-minute limit, their result will stream here automatically.'
                : isAr
                  ? 'جرب تعديل كلمات البحث أو تصفية الحالة.'
                  : 'Try adjusting your search term or status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4 text-start w-12">#</th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'اسم الطالب' : 'Student Name'}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'رقم الطالب / البطاقة' : 'Student ID'}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'الدرجة' : 'Score'}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'النسبة' : 'Percent'}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'الحالة' : 'Status'}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'المدة / التسليم' : 'Duration / Mode'}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {isAr ? 'تاريخ التسليم' : 'Submitted At'}
                  </th>
                  <th className="no-print py-3.5 px-4 text-end">
                    {isAr ? 'إجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec, index) => {
                  const passed = rec.percentage >= EXAM_METADATA.passPercentage;
                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-500">
                        {index + 1}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {rec.studentName}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-slate-700">
                        {rec.studentId}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-slate-900">
                        {rec.score} / {rec.totalQuestions}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-slate-700">
                        {rec.percentage}%
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            passed ? 'text-[#047857]' : 'text-red-700'
                          }`}
                        >
                          {passed ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {passed
                              ? isAr
                                ? 'ناجح'
                                : 'Passed'
                              : isAr
                                ? 'دون النجاح'
                                : 'Below Pass'}
                          </span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono-tabular text-slate-700">
                          {formatDuration(rec.durationSeconds)}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          {rec.autoSubmitted && (
                            <Clock
                              className="w-3 h-3 text-amber-700 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {rec.autoSubmitted
                              ? isAr
                                ? 'تلقائي (انتهاء الوقت)'
                                : 'Auto (Timeout)'
                              : isAr
                                ? 'تسليم يدوي'
                                : 'Manual'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {rec.submittedAt
                          ? rec.submittedAt.toLocaleString(
                              isAr ? 'ar-EG' : 'en-GB',
                              {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )
                          : '—'}
                      </td>
                      <td className="no-print py-3.5 px-4 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectRecord(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isAr ? 'التفاصيل' : 'Answers'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(rec)}
                            aria-label={isAr ? 'حذف النتيجة' : 'Delete result'}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Inspect Student Answer Sheet Modal (Shows Student's Exact Shuffled 60 Questions) */}
      {inspectRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-3xl max-h-[88vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="inspect-modal-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {inspectRecord.studentName}
                </h2>
                <p className="text-xs text-slate-600 mt-1 font-mono-tabular">
                  {isAr ? 'رقم الطالب:' : 'Student ID:'}{' '}
                  {inspectRecord.studentId} · {isAr ? 'الدرجة:' : 'Score:'}{' '}
                  {inspectRecord.score}/{inspectRecord.totalQuestions} (
                  {inspectRecord.percentage}%) ·{' '}
                  {inspectRecord.autoSubmitted
                    ? isAr
                      ? 'تسليم تلقائي عند انتهاء الوقت'
                      : 'Auto-submitted on timeout'
                    : isAr
                      ? 'تسليم يدوي'
                      : 'Manual submission'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { id: 'all', ar: 'الكل', en: 'All' },
                      { id: 'correct', ar: 'الصحيحة', en: 'Correct' },
                      { id: 'incorrect', ar: 'الخاطئة', en: 'Missed' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setInspectFilter(f.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        inspectFilter === f.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isAr ? f.ar : f.en}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInspectRecord(null);
                    setInspectFilter('all');
                  }}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto divide-y divide-slate-100">
              {inspectQuestions
                .map((q, paperIndex) => ({ q, paperNumber: paperIndex + 1 }))
                .filter(({ q }) => {
                  const chosen = inspectRecord.answers[String(q.id)];
                  const isCorrect = chosen === q.correctAnswer;
                  if (inspectFilter === 'correct') return isCorrect;
                  if (inspectFilter === 'incorrect') return !isCorrect;
                  return true;
                })
                .map(({ q, paperNumber }) => {
                  const chosen = inspectRecord.answers[String(q.id)];
                  const isCorrect = chosen === q.correctAnswer;
                  const chosenOpt = q.options.find((o) => o.letter === chosen);
                  const correctOpt = q.options.find(
                    (o) => o.letter === q.correctAnswer,
                  );

                  return (
                    <div key={q.id} dir="rtl" className="py-4 first:pt-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                          <span className="font-mono-tabular text-[#047857] me-1.5">
                            {paperNumber}.
                          </span>
                          <span className="font-mono-tabular text-xs font-normal text-slate-400 me-2">
                            (بنك #{q.id})
                          </span>
                          {q.prompt}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                            isCorrect ? 'text-[#047857]' : 'text-red-700'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          <span>
                            {isCorrect
                              ? 'صحيح'
                              : chosen
                                ? 'خطأ'
                                : 'بدون إجابة'}
                          </span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                        <p>
                          <span className="text-slate-500">إجابة الطالب: </span>
                          <span className="font-semibold text-slate-900">
                            {chosen
                              ? `${chosen} — ${chosenOpt?.text ?? ''}`
                              : 'لم يُجب'}
                          </span>
                        </p>
                        <p>
                          <span className="text-slate-500">
                            الإجابة النموذجية:{' '}
                          </span>
                          <span className="font-semibold text-[#047857]">
                            {q.correctAnswer} — {correctOpt?.text ?? ''}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Official Answer Key Reference Modal (Admin Only — Master Bank of 100 Questions) */}
      {showAnswerKey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="answer-key-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-4xl max-h-[88vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2
                  id="answer-key-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {isAr
                    ? 'مفتاح الإجابات الرسمي (بنك 100 سؤال — خاص بالإدارة فقط)'
                    : 'Official Master Answer Key (100-Question Pool — Admin Only)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isAr
                    ? 'يحصل كل طالب عشوائياً على 60 سؤالاً موزعة بالتساوي على الأقسام العشرة (6 أسئلة من كل قسم).'
                    : 'Each student receives 60 shuffled questions evenly sampled across all 10 sections (6 per section).'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAnswerKey(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              {EXAM_SECTIONS.map((section) => {
                const sectionQuestions = EXAM_QUESTIONS.slice(
                  section.startQuestion - 1,
                  section.endQuestion,
                );
                return (
                  <div key={section.id} dir="rtl">
                    <h3 className="font-display text-sm font-bold text-slate-900 mb-3 pb-2 border-b border-slate-200">
                      {section.titleAr}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {sectionQuestions.map((q) => {
                        const correctOpt = q.options.find(
                          (o) => o.letter === q.correctAnswer,
                        );
                        return (
                          <div
                            key={q.id}
                            className="flex items-start gap-2.5 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                          >
                            <span className="font-mono-tabular font-semibold text-slate-500 shrink-0 w-7">
                              {q.id}.
                            </span>
                            <span className="font-mono-tabular font-bold text-[#047857] shrink-0">
                              {q.correctAnswer}
                            </span>
                            <span className="text-slate-800 leading-relaxed">
                              {correctOpt?.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-xl">
            <h2
              id="delete-modal-title"
              className="font-display text-lg font-bold text-slate-900 mb-2"
            >
              {isAr ? 'تأكيد حذف السجل' : 'Delete Submission Record'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {isAr
                ? `هل تريد حذف نتيجة الطالب "${deleteTarget.studentName}" (${deleteTarget.studentId}) نهائياً من قاعدة البيانات؟`
                : `Permanently delete the exam result for "${deleteTarget.studentName}" (${deleteTarget.studentId})?`}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-60 inline-flex items-center gap-2"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isAr ? 'حذف نهائي' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
