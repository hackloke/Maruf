import React from 'react';

export type PortalMode = 'student' | 'admin';
export type StudentView = 'entry' | 'exam' | 'receipt';
export type UiLang = 'ar' | 'en';

interface TopBarProps {
  portalMode: PortalMode;
  lang: UiLang;
  isExamActive: boolean;
  onToggleLang: () => void;
  onOpenSubmitModal?: () => void;
  onReturnToStudentPortal?: () => void;
  answeredCount?: number;
  totalQuestions?: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  portalMode,
  lang,
  isExamActive,
  onToggleLang,
  onOpenSubmitModal,
  onReturnToStudentPortal,
  answeredCount = 0,
  totalQuestions = 60,
}) => {
  const isAr = lang === 'ar';

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line institutional wordmark */}
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          {isAr ? 'مؤسسة المعروف' : 'Almaruf Organization'}
        </span>

        {/* Zone 2: Contextual single-line center zone (NO Admin link on Student Portal!) */}
        {portalMode === 'admin' ? (
          <nav
            aria-label={isAr ? 'تنقل بوابة الإدارة' : 'Admin Portal Navigation'}
            className="flex items-center gap-6 text-sm font-medium"
          >
            <span className="text-slate-900 border-b-2 border-[#047857] py-1 whitespace-nowrap shrink-0">
              {isAr ? 'بوابة الإدارة والنتائج' : 'Admin Results Portal'}
            </span>
            {onReturnToStudentPortal && (
              <button
                type="button"
                onClick={onReturnToStudentPortal}
                className="py-1 text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                {isAr ? 'صفحة اختبار الطلاب' : 'Student Exam Page'}
              </button>
            )}
          </nav>
        ) : isExamActive ? (
          <div className="hidden md:flex items-center gap-3 text-sm text-slate-600 whitespace-nowrap shrink-0">
            <span className="font-medium text-slate-900">
              {isAr ? 'اختبار تصميم المواقع الإلكترونية' : 'Website Design Exam'}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono-tabular text-slate-600">
              {isAr
                ? `المُجاب: ${answeredCount} / ${totalQuestions}`
                : `Answered: ${answeredCount} / ${totalQuestions}`}
            </span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-3 text-sm text-slate-600 whitespace-nowrap shrink-0">
            <span>
              {isAr
                ? 'منصة الاختبار الإلكتروني الرسمي'
                : 'Official Online Examination Portal'}
            </span>
          </div>
        )}

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {portalMode === 'student' && isExamActive && onOpenSubmitModal ? (
            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="px-4 py-2 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
            >
              {isAr ? 'تسليم الاختبار' : 'Submit Exam'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleLang}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 hover:border-slate-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
            >
              {isAr ? 'English' : 'العربية'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
