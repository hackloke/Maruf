import React from 'react';

export type AppView = 'entry' | 'exam' | 'receipt' | 'admin';
export type UiLang = 'ar' | 'en';

interface TopBarProps {
  activeView: AppView;
  lang: UiLang;
  isExamActive: boolean;
  onNavigate: (view: AppView) => void;
  onToggleLang: () => void;
  onOpenSubmitModal?: () => void;
  answeredCount?: number;
  totalQuestions?: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  lang,
  isExamActive,
  onNavigate,
  onToggleLang,
  onOpenSubmitModal,
  answeredCount = 0,
  totalQuestions = 100,
}) => {
  const isAr = lang === 'ar';

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line institutional wordmark */}
        <button
          type="button"
          onClick={() => {
            if (!isExamActive) onNavigate('entry');
          }}
          className={`font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] rounded ${
            isExamActive ? 'cursor-default' : 'hover:text-[#047857] transition-colors'
          }`}
        >
          {isAr ? 'مؤسسة المعروف' : 'Almaruf Organization'}
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        {isExamActive ? (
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
          <nav
            aria-label={isAr ? 'التنقل الرئيسي' : 'Primary Navigation'}
            className="flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => onNavigate('entry')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeView === 'entry' || activeView === 'receipt'
                  ? 'border-[#047857] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {isAr ? 'الاختبار' : 'Examination'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeView === 'admin'
                  ? 'border-[#047857] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {isAr ? 'سجل النتائج' : 'Results Portal'}
            </button>
          </nav>
        )}

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {isExamActive && onOpenSubmitModal ? (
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
