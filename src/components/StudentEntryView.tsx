import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, IdCard, User } from 'lucide-react';
import { EXAM_METADATA, VALIDATION_RULES } from '../data/examQuestions';
import { validateStudentIdentity } from '../services/examService';
import { UiLang } from './TopBar';

interface StudentEntryViewProps {
  lang: UiLang;
  onStartExam: (studentName: string, studentId: string) => void;
}

export const StudentEntryView: React.FC<StudentEntryViewProps> = ({
  lang,
  onStartExam,
}) => {
  const isAr = lang === 'ar';
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [idError, setIdError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const result = validateStudentIdentity(studentName, studentId);
    setNameError(result.nameError);
    setIdError(result.idError);

    if (result.valid) {
      onStartExam(studentName.trim(), studentId.trim());
    }
  };

  const handleNameChange = (val: string) => {
    setStudentName(val);
    if (touched) {
      const check = validateStudentIdentity(val, studentId);
      setNameError(check.nameError);
    }
  };

  const handleIdChange = (val: string) => {
    setStudentId(val);
    if (touched) {
      const check = validateStudentIdentity(studentName, val);
      setIdError(check.idError);
    }
  };

  const guidelines = isAr
    ? [
        {
          num: '01.',
          title: 'الدخول المباشر بالاسم ورقم الطالب',
          body: 'أدخل اسمك الكامل ورقم الطالب المدون على بطاقة الهوية للبدء فوراً دون الحاجة إلى كلمة مرور.',
        },
        {
          num: '02.',
          title: '100 سؤال اختيار من متعدد (10 أقسام)',
          body: 'يتكوّن الاختبار من مئة سؤال موضوعي فقط (A, B, C, D) بدرجة واحدة لكل إجابة صحيحة، دون أسئلة نظرية.',
        },
        {
          num: '03.',
          title: 'التنقل والمراجعة المرنة',
          body: 'يمكنك التنقل بحرية بين الأقسام العشرة وجميع الأسئلة، وتمييز أي سؤال للمراجعة قبل تسليم الاختبار.',
        },
        {
          num: '04.',
          title: 'إرسال الإجابات للإدارة بسرية تامة',
          body: 'فور تسليم الاختبار تُحفظ إجاباتك وتُرسل مباشرة إلى سجل إدارة مؤسسة المعروف، وتُعلن النتائج عبر الإدارة فقط.',
        },
      ]
    : [
        {
          num: '01.',
          title: 'Direct Access with Name & ID Card',
          body: 'Enter your full name and student ID card number to start immediately—no password or prior verification required.',
        },
        {
          num: '02.',
          title: '100 Objective Questions (10 Sections)',
          body: 'The exam consists strictly of 100 multiple-choice questions (A, B, C, D), worth 1 mark per correct answer.',
        },
        {
          num: '03.',
          title: 'Flexible Navigation & Review',
          body: 'Move freely across all 10 sections and 100 questions, and flag items for review before final submission.',
        },
        {
          num: '04.',
          title: 'Confidential Submission to Administration',
          body: 'Upon submission, your answers are sent directly to the Almaruf Organization administration. Results are visible to administrators only.',
        },
      ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Editorial Exam Brief Column */}
        <section className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-[#047857] mb-3">
              {isAr
                ? EXAM_METADATA.organizationAr
                : EXAM_METADATA.organizationEn}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-slate-900 leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              {isAr ? EXAM_METADATA.examTitleAr : EXAM_METADATA.examTitleEn}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl mb-6">
              {isAr
                ? 'منصة الاختبار الإلكتروني الرسمية لقسم تصميم المواقع الإلكترونية. يُرجى إدخال بياناتك بدقة كما هي مسجلة في بطاقة الطالب قبل بدء الاختبار.'
                : 'Official digital assessment portal for the Website Design course at Almaruf Organization for Islamic and Human Development. Please enter your exact full name and student ID card number to begin.'}
            </p>

            {/* Unboxed Clean Metadata Strip — Zero Pills */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-600 pb-8 mb-8 border-b border-slate-200">
              <span className="font-semibold text-slate-900 tabular-nums">
                {isAr ? '100 سؤال موضوعي' : '100 Objective Questions'}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="tabular-nums">
                {isAr ? 'الدرجة الكلية: 100 درجة' : 'Total Marks: 100'}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="tabular-nums">
                {isAr ? 'المدة: ساعتان (120 دقيقة)' : 'Duration: 2 Hours (120 min)'}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                {isAr
                  ? '10 أقسام · اختيار من متعدد'
                  : '10 Sections · Multiple Choice'}
              </span>
            </div>

            {/* Guidelines Editorial Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {guidelines.map((item) => (
                <div key={item.num} className="space-y-1.5">
                  <h2 className="text-sm font-bold text-slate-900">
                    <span className="font-mono-tabular text-[#047857] me-1.5">
                      {item.num}
                    </span>
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Institutional Subtitle Footer Note */}
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <span>
              {isAr
                ? EXAM_METADATA.organizationEn
                : EXAM_METADATA.organizationAr}
            </span>
            <span>
              {isAr
                ? 'اللغة المعتمدة للأسئلة: العربية'
                : 'Examination Questions Language: Arabic'}
            </span>
          </div>
        </section>

        {/* Focal Student Entry Card Column */}
        <section className="lg:col-span-5 flex flex-col">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex-1 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                {isAr ? 'تسجيل دخول الطالب للاختبار' : 'Student Examination Entry'}
              </h2>
              <p className="text-sm text-slate-600 mb-7 leading-relaxed">
                {isAr
                  ? 'أدخل اسمك الكامل ورقم الطالب للوصول الفوري إلى ورقة الاختبار.'
                  : 'Provide your full name and student ID card number to unlock the examination.'}
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Student Full Name */}
                <div>
                  <label
                    htmlFor="student-name"
                    className="block text-sm font-semibold text-slate-800 mb-2"
                  >
                    {isAr ? 'الاسم الكامل للطالب' : 'Student Full Name'}
                    <span className="text-red-600 ms-1" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="student-name"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={VALIDATION_RULES.studentNameMaxLength}
                      value={studentName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder={
                        isAr
                          ? 'مثال: أحمد محمد عبد الله'
                          : 'e.g., Ahmad Muhammad Abdullah'
                      }
                      aria-invalid={Boolean(nameError)}
                      className={`w-full min-h-[46px] ps-10 pe-4 py-2.5 rounded-lg border text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857] ${
                        nameError ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                  </div>
                  {nameError && (
                    <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Student ID / Card Number */}
                <div>
                  <label
                    htmlFor="student-id"
                    className="block text-sm font-semibold text-slate-800 mb-2"
                  >
                    {isAr
                      ? 'رقم الطالب / رقم البطاقة'
                      : 'Student Number / ID Card'}
                    <span className="text-red-600 ms-1" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <IdCard
                      className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="student-id"
                      type="text"
                      required
                      maxLength={VALIDATION_RULES.studentIdMaxLength}
                      value={studentId}
                      onChange={(e) => handleIdChange(e.target.value)}
                      placeholder={
                        isAr ? 'مثال: ALM-2026-014' : 'e.g., ALM-2026-014'
                      }
                      aria-invalid={Boolean(idError)}
                      className={`w-full min-h-[46px] ps-10 pe-4 py-2.5 rounded-lg border text-sm font-mono-tabular text-slate-900 placeholder:font-sans placeholder:text-slate-400 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857] ${
                        idError ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                  </div>
                  {idError && (
                    <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                      {idError}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-[#047857] text-white text-sm font-semibold hover:bg-[#065F46] active:scale-[0.99] transition-all flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
                  >
                    <span>
                      {isAr ? 'ابدأ الاختبار الآن' : 'Start Examination Now'}
                    </span>
                    {isAr ? (
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
              <CheckCircle2
                className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                {isAr
                  ? 'يتم حفظ إجاباتك مؤقتاً أثناء الحل لضمان عدم ضياعها، وتُسجّل النتيجة النهائية رسمياً فور الضغط على زر تسليم الاختبار.'
                  : 'Your selected answers are preserved during the session and officially submitted to the organization record once you finish.'}
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
