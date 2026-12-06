import React, { useEffect, useState, useCallback, useMemo } from 'react';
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
  EXAM_QUESTIONS,
  EXAM_SECTIONS,
  OptionLetter,
} from '../data/examQuestions';
import { EXAM_TRANSLATIONS_EN } from '../data/examTranslationsEn';
import { formatDuration } from '../services/examService';
import { UiLang } from './TopBar';

interface ExamWorkspaceProps {
  lang: UiLang;
  studentName: string;
  studentId: string;
  answers: Record<number, OptionLetter>;
  onSelectAnswer: (questionId: number, option: OptionLetter) => void;
  onClearAnswer: (questionId: number) => void;
  onSubmitExam: (durationSeconds: number) => Promise<void>;
  isSubmitting: boolean;
  submitError: string | null;
  submitModalOpen: boolean;
  setSubmitModalOpen: (open: boolean) => void;
}

const TOTAL_DURATION_SECONDS = EXAM_METADATA.durationMinutes * 60;

export const ExamWorkspace: React.FC<ExamWorkspaceProps> = ({
  lang,
  studentName,
  studentId,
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
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [showEnglishQuestion, setShowEnglishQuestion] = useState(false);

  const currentQuestion = EXAM_QUESTIONS[currentIndex];
  const currentTranslation = EXAM_TRANSLATIONS_EN[currentQuestion.id];
  const currentSection = useMemo(
    () =>
      EXAM_SECTIONS.find((s) => s.id === currentQuestion.sectionId) ??
      EXAM_SECTIONS[0],
    [currentQuestion.sectionId],
  );
  const selectedOption = answers[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = EXAM_QUESTIONS.length - answeredCount;
  const remainingSeconds = Math.max(0, TOTAL_DURATION_SECONDS - elapsedSeconds);
  const isLowTime = remainingSeconds <= 600; // <= 10 min

  // Exam timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Auto-submit when timer expires
  useEffect(() => {
    if (remainingSeconds === 0 && !autoSubmitted && !isSubmitting) {
      setAutoSubmitted(true);
      void onSubmitExam(TOTAL_DURATION_SECONDS);
    }
  }, [remainingSeconds, autoSubmitted, isSubmitting, onSubmitExam]);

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
    for (let offset = 1; offset <= EXAM_QUESTIONS.length; offset++) {
      const idx = (currentIndex + offset) % EXAM_QUESTIONS.length;
      if (!answers[EXAM_QUESTIONS[idx].id]) {
        setCurrentIndex(idx);
        return;
      }
    }
  }, [answers, currentIndex]);

  // Keyboard navigation shortcuts (A/B/C/D and Left/Right arrows)
  useEffect(() => {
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
          setCurrentIndex((i) => Math.min(EXAM_QUESTIONS.length - 1, i + 1));
        } else {
          setCurrentIndex((i) => Math.max(0, i - 1));
        }
      } else if (e.key === 'ArrowRight') {
        if (isAr) {
          setCurrentIndex((i) => Math.max(0, i - 1));
        } else {
          setCurrentIndex((i) => Math.min(EXAM_QUESTIONS.length - 1, i + 1));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion.id, isAr, isSubmitting, onSelectAnswer, submitModalOpen]);

  const handleConfirmSubmit = async () => {
    await onSubmitExam(elapsedSeconds);
  };

  const progressPct = Math.round((answeredCount / EXAM_QUESTIONS.length) * 100);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Primary Question Stage (~67% width) */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {/* Question Header Metadata — Unboxed Clean Typography */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-600">
              <span className="font-mono-tabular font-semibold text-slate-900">
                {isAr
                  ? `السؤال ${String(currentQuestion.id).padStart(2, '0')} من ${EXAM_QUESTIONS.length}`
                  : `Question ${String(currentQuestion.id).padStart(2, '0')} of ${EXAM_QUESTIONS.length}`}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-600">
                {isAr ? currentSection.titleAr : currentSection.titleEn}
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
          <div
            dir={showEnglishQuestion ? 'ltr' : 'rtl'}
            className="mb-8"
          >
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed">
              <span className="font-mono-tabular text-[#047857] me-2">
                {currentQuestion.id}.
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
                ? `Options for question ${currentQuestion.id}`
                : `خيارات السؤال ${currentQuestion.id}`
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
                disabled={currentIndex === 0}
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

            {currentIndex < EXAM_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) =>
                    Math.min(EXAM_QUESTIONS.length - 1, i + 1),
                  )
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

        {/* Side Session Deck & 100-Question Sectioned Navigator (~33% width) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {/* Student Identity & Timer */}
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
                <span>{isAr ? 'الوقت المتبقي' : 'Remaining'}</span>
              </p>
              <p
                className={`font-mono-tabular text-lg font-bold ${
                  isLowTime ? 'text-amber-700' : 'text-slate-900'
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
                {answeredCount} / {EXAM_QUESTIONS.length} ({progressPct}%)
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

          {/* 100-Question Navigation Matrix Grouped by 10 Official Sections */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-slate-700">
                {isAr
                  ? 'خريطة الأسئلة (1 – 100)'
                  : 'Question Navigator (1 – 100)'}
              </h2>
              {flaggedIds.size > 0 && (
                <span className="text-xs text-amber-800 font-medium tabular-nums">
                  {isAr
                    ? `مميز: ${flaggedIds.size}`
                    : `Flagged: ${flaggedIds.size}`}
                </span>
              )}
            </div>

            <div className="max-h-[340px] overflow-y-auto pe-1 space-y-4">
              {EXAM_SECTIONS.map((section) => {
                const sectionQuestions = EXAM_QUESTIONS.slice(
                  section.startQuestion - 1,
                  section.endQuestion,
                );
                const sectionAnswered = sectionQuestions.filter((q) =>
                  Boolean(answers[q.id]),
                ).length;

                return (
                  <div key={section.id}>
                    <div className="flex items-center justify-between gap-2 mb-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700 truncate">
                        {isAr ? section.titleAr : section.titleEn}
                      </span>
                      <span className="font-mono-tabular shrink-0">
                        {sectionAnswered}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {sectionQuestions.map((q) => {
                        const idx = q.id - 1;
                        const isCurrent = idx === currentIndex;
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
                            aria-label={`Question ${q.id}${isAnswered ? ' answered' : ''}${isFlagged ? ' flagged' : ''}`}
                            className={`relative h-9 rounded-md border font-mono-tabular text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${cellClass} ${
                              isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                            }`}
                          >
                            {q.id}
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
                  </div>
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

      {/* Confirmation Modal Before Final Submission */}
      {submitModalOpen && (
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
                ? 'بعد التسليم سيتم إرسال إجاباتك مباشرة إلى سجل إدارة مؤسسة المعروف ولا يمكن تعديلها لاحقاً. تُراجع النتائج وتُعلن من قِبل الإدارة فقط.'
                : 'Once submitted, your answers will be sent confidentially to the Almaruf Organization administration and cannot be modified. Results are accessible to administrators only.'}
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
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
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
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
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
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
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
