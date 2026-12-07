import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EXAM_METADATA,
  getQuestionsByIds,
  OptionLetter,
  selectShuffledQuestionIds,
} from './data/examQuestions';
import {
  ExamSubmissionRecord,
  submitExamResult,
} from './services/examService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortalMode, StudentView, TopBar, UiLang } from './components/TopBar';
import {
  AutoLogoutNotice,
  StudentEntryView,
} from './components/StudentEntryView';
import { ExamWorkspace } from './components/ExamWorkspace';
import { StudentResultReceipt } from './components/StudentResultReceipt';
import { AdminResultsPortal } from './components/AdminResultsPortal';

const SESSION_STORAGE_KEY = 'almaruf_active_exam_session_v3';

interface SavedExamSession {
  studentName: string;
  studentId: string;
  questionIds: number[];
  answers: Record<number, OptionLetter>;
  startedAtMs: number;
}

function detectPortalMode(): PortalMode {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);

  if (
    hash === '#/admin' ||
    hash.startsWith('#/admin/') ||
    hash === '#admin' ||
    path === '/admin' ||
    path.endsWith('/admin') ||
    params.get('portal') === 'admin' ||
    params.get('admin') === '1'
  ) {
    return 'admin';
  }
  return 'student';
}

function loadSavedSession(): SavedExamSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedExamSession;
    if (
      parsed &&
      typeof parsed.studentName === 'string' &&
      typeof parsed.studentId === 'string' &&
      Array.isArray(parsed.questionIds) &&
      parsed.questionIds.length === EXAM_METADATA.totalQuestions &&
      typeof parsed.startedAtMs === 'number' &&
      parsed.answers &&
      typeof parsed.answers === 'object'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function clearSavedSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const [portalMode, setPortalMode] = useState<PortalMode>(detectPortalMode);
  const [lang, setLang] = useState<UiLang>('ar');

  const initialSession = useMemo(() => loadSavedSession(), []);

  const [studentView, setStudentView] = useState<StudentView>(() =>
    initialSession ? 'exam' : 'entry',
  );
  const [studentName, setStudentName] = useState<string>(
    () => initialSession?.studentName ?? '',
  );
  const [studentId, setStudentId] = useState<string>(
    () => initialSession?.studentId ?? '',
  );
  const [questionIds, setQuestionIds] = useState<number[]>(
    () => initialSession?.questionIds ?? [],
  );
  const [startedAtMs, setStartedAtMs] = useState<number>(
    () => initialSession?.startedAtMs ?? Date.now(),
  );
  const [answers, setAnswers] = useState<Record<number, OptionLetter>>(
    () => initialSession?.answers ?? {},
  );
  const [submittedRecord, setSubmittedRecord] =
    useState<ExamSubmissionRecord | null>(null);
  const [autoLogoutNotice, setAutoLogoutNotice] =
    useState<AutoLogoutNotice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  const assignedQuestions = useMemo(
    () => getQuestionsByIds(questionIds),
    [questionIds],
  );

  // Listen for hash/path changes so detached #/admin URL works seamlessly
  useEffect(() => {
    const onRouteChange = () => setPortalMode(detectPortalMode());
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  // Sync HTML dir and lang attributes with chosen UI language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Persist active exam session so accidental refresh keeps exact 60 shuffled questions & 40-min timer
  useEffect(() => {
    if (
      portalMode === 'student' &&
      studentView === 'exam' &&
      studentName &&
      studentId &&
      questionIds.length === EXAM_METADATA.totalQuestions
    ) {
      const data: SavedExamSession = {
        studentName,
        studentId,
        questionIds,
        answers,
        startedAtMs,
      };
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [
    portalMode,
    studentView,
    studentName,
    studentId,
    questionIds,
    answers,
    startedAtMs,
  ]);

  const handleStartExam = useCallback((name: string, id: string) => {
    const freshQuestionIds = selectShuffledQuestionIds();
    const now = Date.now();
    setStudentName(name);
    setStudentId(id);
    setQuestionIds(freshQuestionIds);
    setStartedAtMs(now);
    setAnswers({});
    setSubmitError(null);
    setSubmitModalOpen(false);
    setSubmittedRecord(null);
    setAutoLogoutNotice(null);
    setStudentView('exam');
  }, []);

  const handleSelectAnswer = useCallback(
    (questionId: number, option: OptionLetter) => {
      setAnswers((prev) => ({ ...prev, [questionId]: option }));
    },
    [],
  );

  const handleClearAnswer = useCallback((questionId: number) => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }, []);

  const handleSubmitExam = useCallback(
    async (durationSeconds: number, autoSubmitted: boolean) => {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const record = await submitExamResult({
          studentName,
          studentId,
          questionIds,
          answers,
          durationSeconds,
          autoSubmitted,
        });

        // Always clear active student exam session & log out of active exam state
        clearSavedSession();
        setStudentName('');
        setStudentId('');
        setQuestionIds([]);
        setAnswers({});
        setSubmitModalOpen(false);

        if (autoSubmitted) {
          // Time elapsed -> auto-submit & immediately log student out back to entry screen
          setSubmittedRecord(null);
          setAutoLogoutNotice({
            studentName: record.studentName,
            studentId: record.studentId,
            referenceId: record.id,
            answeredCount: record.answeredCount,
            totalQuestions: record.totalQuestions,
          });
          setStudentView('entry');
        } else {
          setSubmittedRecord(record);
          setStudentView('receipt');
        }
      } catch (error) {
        console.error('Exam submission failed:', error);
        setSubmitError(
          lang === 'ar'
            ? 'تعذر إرسال الإجابات إلى قاعدة البيانات. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
            : 'Could not save your submission to the database. Please check your internet connection and try again.',
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [studentName, studentId, questionIds, answers, lang],
  );

  const handleStartNewSession = useCallback(() => {
    clearSavedSession();
    setStudentName('');
    setStudentId('');
    setQuestionIds([]);
    setAnswers({});
    setSubmittedRecord(null);
    setAutoLogoutNotice(null);
    setSubmitError(null);
    setStudentView('entry');
  }, []);

  const handleReturnToStudentPortal = useCallback(() => {
    window.history.replaceState(null, '', '/');
    setPortalMode('student');
  }, []);

  const isAr = lang === 'ar';

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <TopBar
          portalMode={portalMode}
          lang={lang}
          isExamActive={portalMode === 'student' && studentView === 'exam'}
          onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
          onOpenSubmitModal={() => setSubmitModalOpen(true)}
          onReturnToStudentPortal={handleReturnToStudentPortal}
          answeredCount={Object.keys(answers).length}
          totalQuestions={EXAM_METADATA.totalQuestions}
        />

        <div className="flex-1">
          {portalMode === 'admin' ? (
            <AdminResultsPortal lang={lang} />
          ) : (
            <>
              {studentView === 'entry' && (
                <StudentEntryView
                  lang={lang}
                  onStartExam={handleStartExam}
                  autoLogoutNotice={autoLogoutNotice}
                  onDismissNotice={() => setAutoLogoutNotice(null)}
                />
              )}

              {studentView === 'exam' && assignedQuestions.length > 0 && (
                <ExamWorkspace
                  lang={lang}
                  studentName={studentName}
                  studentId={studentId}
                  questions={assignedQuestions}
                  startedAtMs={startedAtMs}
                  answers={answers}
                  onSelectAnswer={handleSelectAnswer}
                  onClearAnswer={handleClearAnswer}
                  onSubmitExam={handleSubmitExam}
                  isSubmitting={isSubmitting}
                  submitError={submitError}
                  submitModalOpen={submitModalOpen}
                  setSubmitModalOpen={setSubmitModalOpen}
                />
              )}

              {studentView === 'receipt' && submittedRecord && (
                <StudentResultReceipt
                  lang={lang}
                  record={submittedRecord}
                  onStartNewSession={handleStartNewSession}
                />
              )}
            </>
          )}
        </div>

        <footer className="no-print border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <span>
              {isAr
                ? EXAM_METADATA.organizationAr
                : EXAM_METADATA.organizationEn}
            </span>
            <span>
              {isAr
                ? 'منصة الاختبارات الإلكترونية — قسم تصميم المواقع'
                : 'Digital Examination Portal — Website Design Department'}
            </span>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
