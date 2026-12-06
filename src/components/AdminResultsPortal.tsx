import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  LogIn,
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
} from '../data/examQuestions';
import {
  auth,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import {
  deleteSubmission,
  ExamSubmissionRecord,
  exportSubmissionsToCsv,
  fetchAllSubmissions,
  formatDuration,
} from '../services/examService';
import { UiLang } from './TopBar';

interface AdminResultsPortalProps {
  lang: UiLang;
}

type StatusFilter = 'all' | 'passed' | 'failed';
type SortOption = 'newest' | 'highest' | 'lowest' | 'name';

export const AdminResultsPortal: React.FC<AdminResultsPortalProps> = ({
  lang,
}) => {
  const isAr = lang === 'ar';

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [records, setRecords] = useState<ExamSubmissionRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadResults = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoadingRecords(true);
    setPermissionDenied(false);
    setFetchError(null);
    try {
      const data = await fetchAllSubmissions(300);
      setRecords(data);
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
            ? 'تعذر تحميل النتائج حالياً. يرجى المحاولة مرة أخرى.'
            : 'Unable to load results right now. Please try again.',
        );
      }
    } finally {
      setLoadingRecords(false);
    }
  }, [isAr]);

  useEffect(() => {
    if (authReady && user) {
      void loadResults();
    } else if (authReady && !user) {
      setRecords([]);
      setPermissionDenied(false);
      setFetchError(null);
    }
  }, [authReady, user, loadResults]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInAdminWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(
          isAr
            ? 'تعذر تسجيل الدخول بحساب Google. يرجى المحاولة مجدداً.'
            : 'Google sign-in failed. Please try again.',
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteSubmission(deleteTarget.id);
      setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id));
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
      sorted.sort((a, b) => b.score - a.score);
    } else if (sortBy === 'lowest') {
      sorted.sort((a, b) => a.score - b.score);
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
      };
    }
    const sumScore = records.reduce((acc, r) => acc + r.score, 0);
    const sumPct = records.reduce((acc, r) => acc + r.percentage, 0);
    const passedCount = records.filter(
      (r) => r.percentage >= EXAM_METADATA.passPercentage,
    ).length;
    const highestScore = records.reduce((max, r) => Math.max(max, r.score), 0);
    return {
      total,
      avgScore: (sumScore / total).toFixed(1),
      avgPct: Math.round(sumPct / total),
      passRate: Math.round((passedCount / total) * 100),
      highestScore,
    };
  }, [records]);

  // Waiting for Firebase Auth initialization
  if (!authReady) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin mb-3 text-[#047857]" />
        <p className="text-sm">
          {isAr ? 'جاري التحقق من الجلسة...' : 'Checking session...'}
        </p>
      </main>
    );
  }

  // Unauthenticated Admin Gate
  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <p className="text-sm font-medium text-[#047857] mb-2">
            {isAr
              ? EXAM_METADATA.organizationAr
              : EXAM_METADATA.organizationEn}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            {isAr ? 'بوابة إدارة وسجل نتائج الطلاب' : 'Examiner Results Portal'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
            {isAr
              ? 'تُحفظ نتائج جميع الطلاب تلقائياً في قاعدة البيانات فور إتمام الاختبار. لحماية خصوصية بيانات الطلاب ودرجاتهم، يرجى تسجيل الدخول بحساب الإدارة المعتمد لعرض جميع النتائج وتصديرها إلى ملف CSV / Excel.'
              : 'All student examination submissions are saved automatically upon completion. To protect student records and scores, please sign in with your authorized organization administrator Google account to view, inspect, and export all results.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg p-3.5 mb-6"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignIn}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {isAr
                ? 'تسجيل الدخول بحساب Google للإدارة'
                : 'Sign in with Google (Administrator)'}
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
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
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
              : 'Website Design Examination — Student Results'}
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
                ? `100 سؤال اختيار من متعدد (${EXAM_METADATA.totalMarks} درجة)`
                : `100 Objective MCQs (${EXAM_METADATA.totalMarks} Marks)`}
            </span>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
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
            onClick={() => void loadResults()}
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
              / {EXAM_METADATA.totalMarks}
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
          {/* Segmented Filter Control */}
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
                  ? 'بمجرد أن ينهي أي طالب الاختبار ستظهر درجته وبياناته هنا تلقائياً.'
                  : 'Once students complete and submit the exam, their scores will appear here automatically.'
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
                    {isAr ? 'المدة' : 'Duration'}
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
                      <td className="py-3.5 px-4 font-mono-tabular text-slate-600">
                        {formatDuration(rec.durationSeconds)}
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

      {/* Inspect Student Answer Sheet Modal */}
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
                  {inspectRecord.percentage}%)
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
              {EXAM_QUESTIONS.filter((q) => {
                const chosen = inspectRecord.answers[String(q.id)];
                const isCorrect = chosen === q.correctAnswer;
                if (inspectFilter === 'correct') return isCorrect;
                if (inspectFilter === 'incorrect') return !isCorrect;
                return true;
              }).map((q) => {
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
                          {q.id}.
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

      {/* Official Answer Key Reference Modal (Admin Only — 100 Questions across 10 Sections) */}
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
                    ? 'مفتاح الإجابات الرسمي (100 سؤال — خاص بالإدارة فقط)'
                    : 'Official Objective Answer Key (100 Questions — Admin Only)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isAr
                    ? 'اختبار تصميم المواقع الإلكترونية — 10 أقسام · 100 درجة'
                    : 'Website Design Examination — 10 Sections · 100 Marks'}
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
