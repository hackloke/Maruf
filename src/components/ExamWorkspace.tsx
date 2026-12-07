import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Languages,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  EXAM_METADATA,
  ExamQuestion,
  OptionLetter,
} from '../data/examQuestions';
import { EXAM_TRANSLATIONS_EN } from '../data/examTranslationsEn';
import { formatDuration } from '../services/examService';
import { UiLang } from './TopBar';

interface ExamWorkspaceProps {
  lang: UiLang;
  studentName: string;
  studentId: string;
  questions: ExamQuestion[];
  startedAtMs: number;
  answers: Record<number, OptionLetter>;
  onSelectAnswer: (questionId: number, option: OptionLetter) => void;
  onClearAnswer: (questionId: number) => void;
  onSubmitExam: (durationSeconds: number, autoSubmitted: boolean) => Promise<void>;
  isSubmitting: boolean;
  submitError: string | null;
  submitModalOpen: boolean;
  setSubmitModalOpen: (open: boolean) => void;
}

const TOTAL_DURATION_SECONDS = EXAM_METADATA.durationMinutes * 60; // 40 min = 2400s

export const ExamWorkspace: React.FC<ExamWorkspaceProps> = ({
  lang,
  studentName,
  studentId,
  questions,
  startedAtMs,
  answers,
  onSelectAnswer,
  onClearAnswer,
  onSubmitExam,
  isSubmitting,
  submitError,
  submitModalOpen,
  setSubmitModalOpen,
}) => {
  const isAr = lang === 'ar';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flaggedIds, setFlaggedIds] = useState<Set<number>>(new Set());
  const [showEnglishQuestion, setShowEnglishQuestion] = useState(false);

  const computeElapsed = useCallback(() => {
    return Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000));
  }, [startedAtMs]);

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(computeElapsed);
  const autoSubmitTriggeredRef = useRef(false);

  const totalCount = questions.length;
  const safeIndex = Math.min(currentIndex, Math.max(0, totalCount - 1));
  const currentQuestion = questions[safeIndex];
  const currentTranslation = currentQuestion
    ? EXAM_TRANSLATIONS_EN[currentQuestion.id]
    : undefined;

  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const answeredCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] ? 1 : 0),
    0,
  );
  const unansweredCount = totalCount - answeredCount;
  const remainingSeconds = Math.max(0, TOTAL_DURATION_SECONDS - elapsedSeconds);
  const isCriticalTime = remainingSeconds <= 60;
  const isLowTime = remainingSeconds <= 300; // <= 5 min

  // Accurate wall-clock exam timer so refreshes or tab switches never grant extra time
  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds(computeElapsed());
    }, 500);
    return () => window.clearInterval(interval);
  }, [computeElapsed]);

  // Auto-submit & auto-logout immediately when 40 minutes elapse
  useEffect(() => {
    if (
      remainingSeconds === 0 &&
      !autoSubmitTriggeredRef.current &&
      !isSubmitting
    ) {
      autoSubmitTriggeredRef.current = true;
      void onSubmitExam(TOTAL_DURATION_SECONDS, true);
    }
  }, [remainingSeconds, isSubmitting, onSubmitExam]);

  const toggleFlag = useCallback((questionId: number) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, []);

  const jumpToNextUnanswered = useCallback(() => {
    for (let offset = 1; offset <= questions.length; offset++) {
      const idx = (safeIndex + offset) % questions.length;
      if (!answers[questions[idx].id]) {
        setCurrentIndex(idx);
        return;
      }
    }
  }, [answers, questions, safeIndex]);

  // Keyboard navigation shortcuts (A/B/C/D and Left/Right arrows)
  useEffect(() => {
    if (!currentQuestion) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (submitModalOpen || isSubmitting) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      if (key === 'A' || key === 'B' || key === 'C' || key === 'D') {
        onSelectAnswer(currentQuestion.id, key as OptionLetter);
      } else if (e.key === 'ArrowLeft') {
        if (isAr) {
          setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
        } else {
          setCurrentIndex((i) => Math.max(0, i - 1));
        }
      } else if (e.key === 'ArrowRight') {
        if (isAr) {
          setCurrentIndex((i) => Math.max(0, i - 1));
        } else {
          setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion, isAr, isSubmitting, onSelectAnswer, questions.length, submitModalOpen]);

  if (!currentQuestion) {
    return null;
  }

  const handleConfirmSubmit = async () => {
    await onSubmitExam(Math.min(elapsedSeconds, TOTAL_DURATION_SECONDS), false);
  };

  const progressPct = Math.round((answeredCount / totalCount) * 100);
  const displayNumber = safeIndex + 1;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {/* Low-Time Warning Banner under 5 Minutes */}
      {isLowTime && (
        <div
          role="alert"
          className={`mb-5 rounded-xl border px-4 py-3 flex items-center justify-between gap-4 text-sm ${
            isCriticalTime
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-medium">
              {isCriticalTime
                ? isAr
                  ? 'أقل من دقيقة متبقية! سيتم تسليم اختبارك تلقائياً وتسجيل خروجك فور انتهاء الوقت.'
                  : 'Less than 1 minute remaining! Your exam will auto-submit and log out when the timer hits 00:00.'
                : isAr
                  ? 'تنبيه: تبقّى أقل من 5 دقائق على نهاية الاختبار. سيتم التسليم والخروج تلقائياً عند انتهاء الوقت.'
                  : 'Notice: Under 5 minutes remaining. The exam will auto-submit and log out automatically at 00:00.'}
            </span>
          </div>
          <span className="font-mono-tabular font-bold shrink-0">
            {formatDuration(remainingSeconds)}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Primary Question Stage (~67% width) */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {/* Question Header Metadata — Unboxed Clean Typography */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-600">
              <span className="font-mono-tabular font-semibold text-slate-900">
                {isAr
                  ? `السؤال ${String(displayNumber).padStart(2, '0')} من ${totalCount}`
                  : `Question ${String(displayNumber).padStart(2, '0')} of ${totalCount}`}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>{isAr ? 'درجة واحدة' : '1 Mark'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEnglishQuestion((prev) => !prev)}
                aria-pressed={showEnglishQuestion}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                  showEnglishQuestion
                    ? 'bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50 hover:border-slate-400'
                }`}
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {showEnglishQuestion
                    ? isAr
                      ? 'عرض السؤال بالعربية'
                      : 'Show in Arabic'
                    : isAr
                      ? 'ترجمة السؤال للإنجليزية'
                      : 'Translate to English'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                  flaggedIds.has(currentQuestion.id)
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {flaggedIds.has(currentQuestion.id)
                    ? isAr
                      ? 'مميز للمراجعة'
                      : 'Flagged for Review'
                    : isAr
                      ? 'تمييز للمراجعة'
                      : 'Flag for Review'}
                </span>
              </button>
            </div>
          </div>

          {/* Question Stem — Switches cleanly between Arabic (RTL) and English (LTR) */}
          <div dir={showEnglishQuestion ? 'ltr' : 'rtl'} className="mb-8">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed">
              <span className="font-mono-tabular text-[#047857] me-2">
                {displayNumber}.
              </span>
              {showEnglishQuestion && currentTranslation
                ? currentTranslation.prompt
                : currentQuestion.prompt}
            </h1>
          </div>

          {/* Four Multiple-Choice Options */}
          <div
            dir={showEnglishQuestion ? 'ltr' : 'rtl'}
            role="radiogroup"
            aria-label={
              showEnglishQuestion
                ? `Options for question ${displayNumber}`
                : `خيارات السؤال ${displayNumber}`
            }
            className="space-y-3"
          >
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedOption === opt.letter;
              const optionText =
                showEnglishQuestion && currentTranslation
                  ? currentTranslation.options[opt.letter]
                  : opt.text;
              const useLtrOption = showEnglishQuestion || Boolean(opt.isLtr);

              return (
                <button
                  key={opt.letter}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectAnswer(currentQuestion.id, opt.letter)}
                  className={`w-full min-h-[58px] px-4 py-3.5 rounded-xl border text-start transition-all duration-150 flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-1 ${
                    isSelected
                      ? 'border-[#047857] bg-[#047857]/[0.06] text-slate-900'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span
                      className={`w-9 h-9 rounded-lg font-mono-tabular text-sm font-semibold flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#047857] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {opt.letter}
                    </span>
                    <span
                      dir={useLtrOption ? 'ltr' : 'rtl'}
                      className={`text-base leading-relaxed flex-1 ${
                        showEnglishQuestion
                          ? 'text-left'
                          : opt.isLtr
                            ? 'text-right font-mono-tabular sm:text-[15px]'
                            : ''
                      } ${isSelected ? 'font-semibold text-slate-900' : 'font-normal text-slate-800'}`}
                    >
                      {optionText}
                    </span>
                  </div>

                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">
                        {showEnglishQuestion
                          ? 'Selected'
                          : isAr
                            ? 'مُختار'
                            : 'Selected'}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Question Footer Navigation Bar */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                {isAr ? (
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isAr ? 'السؤال السابق' : 'Previous'}</span>
              </button>

              {selectedOption && (
                <button
                  type="button"
                  onClick={() => onClearAnswer(currentQuestion.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isAr ? 'مسح الاختيار' : 'Clear'}</span>
                </button>
              )}
            </div>

            {safeIndex < totalCount - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(totalCount - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <span>{isAr ? 'السؤال التالي' : 'Next Question'}</span>
                {isAr ? (
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors whitespace-nowrap"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{isAr ? 'مراجعة وتسليم الاختبار' : 'Review & Submit'}</span>
              </button>
            )}
          </div>
        </section>

        {/* Side Session Deck & 60-Question Navigator (~33% width) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {/* Student Identity & 40-Minute Countdown Timer */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="min-w-0">
              <p className="text-xs text-slate-500 mb-0.5">
                {isAr ? 'بيانات الطالب' : 'Examinee'}
              </p>
              <p className="text-sm font-bold text-slate-900 truncate">
                {studentName}
              </p>
              <p className="text-xs font-mono-tabular text-slate-600 mt-0.5 truncate">
                {isAr ? `رقم البطاقة: ${studentId}` : `ID: ${studentId}`}
              </p>
            </div>

            <div className="text-end shrink-0">
              <p className="text-xs text-slate-500 mb-0.5 flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isAr ? 'الوقت المتبقي' : 'Time Left'}</span>
              </p>
              <p
                className={`font-mono-tabular text-xl font-bold ${
                  isCriticalTime
                    ? 'text-red-700'
                    : isLowTime
                      ? 'text-amber-700'
                      : 'text-slate-900'
                }`}
              >
                {formatDuration(remainingSeconds)}
              </p>
            </div>
          </div>

          {/* Progress Bar + Next Unanswered Shortcut */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
              <span>{isAr ? 'نسبة الإنجاز' : 'Completion Progress'}</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {answeredCount} / {totalCount} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#047857] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {unansweredCount > 0 && (
              <button
                type="button"
                onClick={jumpToNextUnanswered}
                className="mt-2.5 text-xs font-medium text-[#047857] hover:text-[#065F46] hover:underline"
              >
                {isAr
                  ? `الانتقال إلى السؤال غير المُجاب التالي (${unansweredCount} متبقٍ)`
                  : `Jump to next unanswered (${unansweredCount} left)`}
              </button>
            )}
          </div>

          {/* 60-Question Navigation Matrix */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-slate-700">
                {isAr
                  ? `خريطة الأسئلة (1 – ${totalCount})`
                  : `Question Navigator (1 – ${totalCount})`}
              </h2>
              {flaggedIds.size > 0 && (
                <span className="text-xs text-amber-800 font-medium tabular-nums">
                  {isAr
                    ? `مميز: ${flaggedIds.size}`
                    : `Flagged: ${flaggedIds.size}`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-6 gap-1.5 max-h-[340px] overflow-y-auto pe-1">
              {questions.map((q, idx) => {
                const isCurrent = idx === safeIndex;
                const isAnswered = Boolean(answers[q.id]);
                const isFlagged = flaggedIds.has(q.id);

                let cellClass =
                  'bg-white text-slate-700 border-slate-200 hover:border-slate-400';
                if (isAnswered) {
                  cellClass =
                    'bg-[#047857] text-white border-[#047857] hover:bg-[#065F46]';
                }
                if (isFlagged && !isAnswered) {
                  cellClass =
                    'bg-amber-50 text-amber-900 border-amber-400 hover:border-amber-500';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Question ${idx + 1}${isAnswered ? ' answered' : ''}${isFlagged ? ' flagged' : ''}`}
                    className={`relative h-9 rounded-md border font-mono-tabular text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${cellClass} ${
                      isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 end-1 w-1.5 h-1.5 rounded-full bg-amber-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Clean Legend */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#047857] inline-block" />
                {isAr ? 'مُجاب' : 'Answered'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" />
                {isAr ? 'غير مُجاب' : 'Unanswered'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-50 border border-amber-400 inline-block" />
                {isAr ? 'للمراجعة' : 'Flagged'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSubmitModalOpen(true)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'إنهاء وتسليم الاختبار' : 'Finish & Submit Exam'}</span>
          </button>
        </aside>
      </div>

      {/* Auto-Submitting Overlay When Timer Expires */}
      {isSubmitting && autoSubmitTriggeredRef.current && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl p-6 text-center shadow-xl">
            <Loader2 className="w-8 h-8 animate-spin text-[#047857] mx-auto mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
              {isAr
                ? 'انتهى الوقت — جاري التسليم التلقائي'
                : 'Time Expired — Submitting Automatically'}
            </h2>
            <p className="text-sm text-slate-600">
              {isAr
                ? 'يتم الآن حفظ إجاباتك وإغلاق الجلسة...'
                : 'Recording your answers and logging you out...'}
            </p>
          </div>
        </div>
      )}

      {/* Confirmation Modal Before Manual Submission */}
      {submitModalOpen && !autoSubmitTriggeredRef.current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-xl">
            <h2
              id="submit-modal-title"
              className="font-display text-xl font-bold text-slate-900 mb-2"
            >
              {isAr ? 'تأكيد تسليم الاختبار' : 'Confirm Exam Submission'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              {isAr
                ? 'بعد التسليم سيتم إرسال إجاباتك مباشرة إلى سجل إدارة مؤسسة المعروف وتسجيل خروجك من الاختبار. تُراجع النتائج وتُعلن من قِبل الإدارة فقط.'
                : 'Once submitted, your answers will be sent confidentially to the Almaruf Organization administration and your session will end. Results are accessible to administrators only.'}
            </p>

            {/* Summary Stats Grid */}
            <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-200 mb-5 text-center">
              <div>
                <p className="text-xs text-slate-500 mb-1">
                  {isAr ? 'المُجاب' : 'Answered'}
                </p>
                <p className="font-mono-tabular text-lg font-bold text-[#047857]">
                  {answeredCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">
                  {isAr ? 'غير مُجاب' : 'Unanswered'}
                </p>
                <p
                  className={`font-mono-tabular text-lg font-bold ${
                    unansweredCount > 0 ? 'text-amber-700' : 'text-slate-900'
                  }`}
                >
                  {unansweredCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">
                  {isAr ? 'مميز للمراجعة' : 'Flagged'}
                </p>
                <p className="font-mono-tabular text-lg font-bold text-slate-900">
                  {flaggedIds.size}
                </p>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="flex items-start gap-2.5 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5">
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5 text-amber-700"
                  aria-hidden="true"
                />
                <span>
                  {isAr
                    ? `لا يزال لديك ${unansweredCount} سؤالاً بدون إجابة. يمكنك الرجوع لإكمالها أو المتابعة بالتسليم الآن.`
                    : `You still have ${unansweredCount} unanswered question(s). You can return to answer them or submit now.`}
                </span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3 mb-5"
              >
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5 text-red-700"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSubmitModalOpen(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {isAr ? 'العودة للمراجعة' : 'Return to Exam'}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmSubmit}
                className="px-5 py-2.5 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] disabled:opacity-60 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>{isAr ? 'جاري التسليم...' : 'Submitting...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{isAr ? 'تأكيد التسليم' : 'Confirm Submit'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
