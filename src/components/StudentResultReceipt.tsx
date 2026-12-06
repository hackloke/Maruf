import React from 'react';
import {
  CheckCircle2,
  Lock,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { EXAM_METADATA } from '../data/examQuestions';
import { ExamSubmissionRecord, formatDuration } from '../services/examService';
import { UiLang } from './TopBar';

interface StudentResultReceiptProps {
  lang: UiLang;
  record: ExamSubmissionRecord;
  onStartNewSession: () => void;
}

export const StudentResultReceipt: React.FC<StudentResultReceiptProps> = ({
  lang,
  record,
  onStartNewSession,
}) => {
  const isAr = lang === 'ar';

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
        {/* Official Submission Confirmation Header — No Scores or Answers Revealed */}
        <div className="pb-8 mb-8 border-b border-slate-200">
          <p className="text-sm font-medium text-[#047857] mb-3">
            {isAr
              ? EXAM_METADATA.organizationAr
              : EXAM_METADATA.organizationEn}
          </p>
          <div className="flex items-start gap-3.5">
            <CheckCircle2
              className="w-7 h-7 text-[#047857] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                {isAr
                  ? 'تم تسليم اختبارك بنجاح'
                  : 'Your Examination Has Been Submitted'}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {isAr
                  ? 'شكراً لك على إتمام اختبار تصميم المواقع الإلكترونية. تم إرسال إجاباتك وحفظها رسمياً في سجل إدارة مؤسسة المعروف.'
                  : 'Thank you for completing the Website Design Examination. Your answers have been recorded officially with the Almaruf Organization administration.'}
              </p>
            </div>
          </div>
        </div>

        {/* Confidentiality Notice */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 sm:p-5 mb-8 flex items-start gap-3">
          <Lock
            className="w-5 h-5 text-slate-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm text-slate-700 leading-relaxed">
            <p className="font-semibold text-slate-900 mb-1">
              {isAr
                ? 'النتائج محفوظة لدى الإدارة فقط'
                : 'Results Are Restricted to Administration'}
            </p>
            <p>
              {isAr
                ? 'لا تُعرض الدرجات أو نموذج الإجابة للطلاب بعد التسليم. ستقوم إدارة مؤسسة المعروف بمراجعة النتائج وإعلانها في الوقت المحدد.'
                : 'Scores and answer keys are confidential and are not shown to students after submission. The Almaruf Organization administration will review and release results officially.'}
            </p>
          </div>
        </div>

        {/* Submission Receipt Metadata (Strictly Non-Score Information) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 pb-8 mb-8 border-b border-slate-200 text-sm">
          <div>
            <span className="text-slate-500 block text-xs mb-1">
              {isAr ? 'اسم الطالب' : 'Student Name'}
            </span>
            <span className="font-semibold text-slate-900">
              {record.studentName}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-xs mb-1">
              {isAr ? 'رقم الطالب / البطاقة' : 'Student ID Card'}
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {record.studentId}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-xs mb-1">
              {isAr ? 'الاختبار' : 'Examination'}
            </span>
            <span className="font-medium text-slate-900">
              {record.examTitle}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-xs mb-1">
              {isAr ? 'الأسئلة المُجاب عنها' : 'Questions Answered'}
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {record.answeredCount} / {record.totalQuestions}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-xs mb-1">
              {isAr ? 'المدة المستغرقة' : 'Time Taken'}
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {formatDuration(record.durationSeconds)}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-xs mb-1">
              {isAr ? 'رقم إيصال التسليم' : 'Submission Reference ID'}
            </span>
            <span
              dir="ltr"
              className="font-mono-tabular text-slate-700 inline-block"
            >
              {record.id}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{isAr ? 'طباعة إيصال التسليم' : 'Print Confirmation'}</span>
          </button>

          <button
            type="button"
            onClick={onStartNewSession}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>
              {isAr ? 'بدء اختبار لطالب جديد' : 'Start Exam for Next Student'}
            </span>
          </button>
        </div>
      </div>
    </main>
  );
};
