import { useCallback, useEffect, useState } from 'react';
import { EXAM_METADATA, OptionLetter } from './data/examQuestions';
import {
  ExamSubmissionRecord,
  submitExamResult,
} from './services/examService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, TopBar, UiLang } from './components/TopBar';
import { StudentEntryView } from './components/StudentEntryView';
import { ExamWorkspace } from './components/ExamWorkspace';
import { StudentResultReceipt } from './components/StudentResultReceipt';
import { AdminResultsPortal } from './components/AdminResultsPortal';

const SESSION_STORAGE_KEY = 'almaruf_active_exam_session_v2';

interface SavedExamSession {
  studentName: string;
  studentId: string;
  answers: Record<number, OptionLetter>;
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

export default function App() {
  const [lang, setLang] = useState<UiLang>('ar');
  const [activeView, setActiveView] = useState<AppView>(() =>
    loadSavedSession() ? 'exam' : 'entry',
  );
  const [studentName, setStudentName] = useState<string>(
    () => loadSavedSession()?.studentName ?? '',
  );
  const [studentId, setStudentId] = useState<string>(
    () => loadSavedSession()?.studentId ?? '',
  );
  const [answers, setAnswers] = useState<Record<number, OptionLetter>>(
    () => loadSavedSession()?.answers ?? {},
  );
  const [submittedRecord, setSubmittedRecord] =
    useState<ExamSubmissionRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  // Sync HTML dir and lang attributes with chosen UI language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Persist active exam answers in sessionStorage so accidental refresh does not lose progress
  useEffect(() => {
    if (activeView === 'exam' && studentName && studentId) {
      const data: SavedExamSession = { studentName, studentId, answers };
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [activeView, studentName, studentId, answers]);

  const handleStartExam = useCallback((name: string, id: string) => {
    setStudentName(name);
    setStudentId(id);
    setAnswers({});
    setSubmitError(null);
    setSubmitModalOpen(false);
    setSubmittedRecord(null);
    setActiveView('exam');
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
    async (durationSeconds: number) => {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const record = await submitExamResult({
          studentName,
          studentId,
          answers,
          durationSeconds,
        });
        try {
          sessionStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
          // ignore
        }
        setSubmittedRecord(record);
        setSubmitModalOpen(false);
        setActiveView('receipt');
      } catch (error) {
        console.error('Exam submission failed:', error);
        setSubmitError(
          lang === 'ar'
            ? 'تعذر إرسال النتيجة إلى قاعدة البيانات. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
            : 'Could not save your result to the database. Please check your internet connection and try again.',
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [studentName, studentId, answers, lang],
  );

  const handleStartNewSession = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
    setStudentName('');
    setStudentId('');
    setAnswers({});
    setSubmittedRecord(null);
    setSubmitError(null);
    setActiveView('entry');
  }, []);

  const isAr = lang === 'ar';

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <TopBar
          activeView={activeView}
          lang={lang}
          isExamActive={activeView === 'exam'}
          onNavigate={setActiveView}
          onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
          onOpenSubmitModal={() => setSubmitModalOpen(true)}
          answeredCount={Object.keys(answers).length}
          totalQuestions={EXAM_METADATA.totalQuestions}
        />

        <div className="flex-1">
          {activeView === 'entry' && (
            <StudentEntryView lang={lang} onStartExam={handleStartExam} />
          )}

          {activeView === 'exam' && (
            <ExamWorkspace
              lang={lang}
              studentName={studentName}
              studentId={studentId}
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

          {activeView === 'receipt' && submittedRecord && (
            <StudentResultReceipt
              lang={lang}
              record={submittedRecord}
              onStartNewSession={handleStartNewSession}
            />
          )}

          {activeView === 'admin' && <AdminResultsPortal lang={lang} />}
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
