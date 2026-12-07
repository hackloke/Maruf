export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface ExamOption {
  letter: OptionLetter;
  text: string;
  isLtr?: boolean;
}

export interface ExamSection {
  id: number;
  titleAr: string;
  titleEn: string;
  startQuestion: number;
  endQuestion: number;
}

export interface ExamQuestion {
  id: number;
  sectionId: number;
  topic: string;
  prompt: string;
  options: ExamOption[];
  correctAnswer: OptionLetter;
}

export const EXAM_METADATA = {
  organizationAr: 'مؤسسة المعروف للتنمية الإسلامية والإنسانية',
  organizationEn: 'Almaruf Organization for Islamic and Human Development',
  examTitleAr: 'اختبار تصميم المواقع الإلكترونية',
  examTitleEn: 'Website Design Examination',
  sectionLabelAr: '60 سؤالاً عشوائياً من أصل 100 سؤال اختيار من متعدد',
  questionPoolSize: 100,
  totalQuestions: 60,
  totalMarks: 60,
  durationMinutes: 40,
  passPercentage: 50,
} as const;

export const EXAM_SECTIONS: ExamSection[] = [
  {
    id: 1,
    titleAr: 'القسم الأول: أساسيات WordPress',
    titleEn: 'Section 1: WordPress Fundamentals',
    startQuestion: 1,
    endQuestion: 10,
  },
  {
    id: 2,
    titleAr: 'القسم الثاني: Elementor وتصميم الصفحات',
    titleEn: 'Section 2: Elementor & Page Design',
    startQuestion: 11,
    endQuestion: 20,
  },
  {
    id: 3,
    titleAr: 'القسم الثالث: Domain وDNS',
    titleEn: 'Section 3: Domain & DNS',
    startQuestion: 21,
    endQuestion: 30,
  },
  {
    id: 4,
    titleAr: 'القسم الرابع: Web Hosting وcPanel',
    titleEn: 'Section 4: Web Hosting & cPanel',
    startQuestion: 31,
    endQuestion: 40,
  },
  {
    id: 5,
    titleAr: 'القسم الخامس: Elementor Widgets',
    titleEn: 'Section 5: Elementor Widgets',
    startQuestion: 41,
    endQuestion: 50,
  },
  {
    id: 6,
    titleAr: 'القسم السادس: Landing Page وتجربة المستخدم',
    titleEn: 'Section 6: Landing Pages & UX/UI',
    startQuestion: 51,
    endQuestion: 60,
  },
  {
    id: 7,
    titleAr: 'القسم السابع: Vibe Coding وAI Website Builders',
    titleEn: 'Section 7: Vibe Coding & AI Builders',
    startQuestion: 61,
    endQuestion: 70,
  },
  {
    id: 8,
    titleAr: 'القسم الثامن: Website Design وSEO',
    titleEn: 'Section 8: Website Design & SEO',
    startQuestion: 71,
    endQuestion: 80,
  },
  {
    id: 9,
    titleAr: 'القسم التاسع: Website Management',
    titleEn: 'Section 9: Website Management',
    startQuestion: 81,
    endQuestion: 90,
  },
  {
    id: 10,
    titleAr: 'القسم العاشر: سيناريوهات عملية ومراجعة شاملة',
    titleEn: 'Section 10: Practical Scenarios & Review',
    startQuestion: 91,
    endQuestion: 100,
  },
];

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_RULES = {
  studentNameMinLength: 2,
  studentNameMaxLength: 120,
  studentIdMinLength: 1,
  studentIdMaxLength: 60,
  studentIdPattern: /^[a-zA-Z0-9ء-ي٠-٩ _\-./]+$/,
  examTitleMaxLength: 120,
  maxDurationSeconds: 3600,
} as const;

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // القسم الأول: أساسيات WordPress (1 - 10)
  {
    id: 1,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما الغرض الأساسي من WordPress؟',
    options: [
      { letter: 'A', text: 'إنشاء وإدارة المواقع الإلكترونية' },
      { letter: 'B', text: 'تحرير مقاطع الفيديو' },
      { letter: 'C', text: 'إدارة شبكات الإنترنت' },
      { letter: 'D', text: 'تصميم مكونات الحاسوب' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 2,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ماذا يعني الاختصار CMS؟',
    options: [
      { letter: 'A', text: 'Computer Management System', isLtr: true },
      { letter: 'B', text: 'Creative Marketing Software', isLtr: true },
      { letter: 'C', text: 'Content Management System', isLtr: true },
      { letter: 'D', text: 'Content Monitoring Service', isLtr: true },
    ],
    correctAnswer: 'C',
  },
  {
    id: 3,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما وظيفة Theme في WordPress؟',
    options: [
      { letter: 'A', text: 'تسجيل Domain' },
      { letter: 'B', text: 'التحكم في مظهر الموقع وتخطيطه' },
      { letter: 'C', text: 'زيادة مساحة Hosting' },
      { letter: 'D', text: 'إنشاء حسابات البريد الإلكتروني' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 4,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما الذي يُستخدم لإضافة وظائف جديدة إلى موقع WordPress؟',
    options: [
      { letter: 'A', text: 'Domain', isLtr: true },
      { letter: 'B', text: 'Browser', isLtr: true },
      { letter: 'C', text: 'Hosting', isLtr: true },
      { letter: 'D', text: 'Plugin', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 5,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما الفرق بين Page وPost في WordPress؟',
    options: [
      { letter: 'A', text: 'Page للمحتوى الثابت غالباً، وPost للمقالات والمنشورات المتجددة' },
      { letter: 'B', text: 'Page للصور فقط وPost للنصوص فقط' },
      { letter: 'C', text: 'Post لا يمكن تعديله' },
      { letter: 'D', text: 'لا يوجد أي فرق' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 6,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما المسار الشائع للدخول إلى لوحة إدارة WordPress؟',
    options: [
      { letter: 'A', text: '/wp-design', isLtr: true },
      { letter: 'B', text: '/wp-host', isLtr: true },
      { letter: 'C', text: '/wp-admin', isLtr: true },
      { letter: 'D', text: '/wp-website', isLtr: true },
    ],
    correctAnswer: 'C',
  },
  {
    id: 7,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'أي مما يلي يُعد مثالاً على CMS؟',
    options: [
      { letter: 'A', text: 'VLC', isLtr: true },
      { letter: 'B', text: 'WordPress', isLtr: true },
      { letter: 'C', text: 'Calculator', isLtr: true },
      { letter: 'D', text: 'Photoshop', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 8,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما المقصود بـ Dashboard في WordPress؟',
    options: [
      { letter: 'A', text: 'عنوان الموقع' },
      { letter: 'B', text: 'اسم القالب' },
      { letter: 'C', text: 'مساحة تخزين الصور' },
      { letter: 'D', text: 'لوحة التحكم لإدارة الموقع' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 9,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'لماذا يجب تحديث WordPress بانتظام؟',
    options: [
      { letter: 'A', text: 'لتحسين الأمان وإصلاح الأخطاء والحصول على ميزات جديدة' },
      { letter: 'B', text: 'لتغيير Domain تلقائياً' },
      { letter: 'C', text: 'لحذف جميع الصفحات' },
      { letter: 'D', text: 'لإيقاف الموقع' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 10,
    sectionId: 1,
    topic: 'أساسيات WordPress',
    prompt: 'ما وظيفة Media Library في WordPress؟',
    options: [
      { letter: 'A', text: 'إدارة الزوار' },
      { letter: 'B', text: 'إدارة Domains' },
      { letter: 'C', text: 'إدارة الصور والملفات والوسائط' },
      { letter: 'D', text: 'إدارة حسابات Hosting' },
    ],
    correctAnswer: 'C',
  },

  // القسم الثاني: Elementor وتصميم الصفحات (11 - 20)
  {
    id: 11,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما هو Elementor؟',
    options: [
      { letter: 'A', text: 'شركة تسجيل Domains' },
      { letter: 'B', text: 'أداة بناء صفحات مرئية لمواقع WordPress' },
      { letter: 'C', text: 'متصفح إنترنت' },
      { letter: 'D', text: 'برنامج مضاد للفيروسات' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 12,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما الميزة الأساسية في واجهة Elementor؟',
    options: [
      { letter: 'A', text: 'File Transfer', isLtr: true },
      { letter: 'B', text: 'Domain Registration', isLtr: true },
      { letter: 'C', text: 'Database Management', isLtr: true },
      { letter: 'D', text: 'Drag and Drop', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 13,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما المقصود بـ Responsive Design؟',
    options: [
      { letter: 'A', text: 'تصميم يتكيف مع أحجام الشاشات المختلفة' },
      { letter: 'B', text: 'تصميم يعمل على جهاز واحد فقط' },
      { letter: 'C', text: 'تصميم بدون صور' },
      { letter: 'D', text: 'تصميم لا يحتاج إلى اختبار' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 14,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما وظيفة Container في Elementor؟',
    options: [
      { letter: 'A', text: 'شراء Hosting' },
      { letter: 'B', text: 'تسجيل Domain' },
      { letter: 'C', text: 'تجميع العناصر وتنظيمها داخل التخطيط' },
      { letter: 'D', text: 'إرسال رسائل البريد' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 15,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما الفرق بين Padding وMargin؟',
    options: [
      { letter: 'A', text: 'كلاهما لتغيير لون النص' },
      { letter: 'B', text: 'Padding مساحة داخلية وMargin مساحة خارجية' },
      { letter: 'C', text: 'Padding مساحة خارجية وMargin مساحة داخلية' },
      { letter: 'D', text: 'كلاهما لإضافة الصور' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 16,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما فائدة Global Colors وGlobal Fonts؟',
    options: [
      { letter: 'A', text: 'زيادة سرعة الإنترنت' },
      { letter: 'B', text: 'تسجيل Domain' },
      { letter: 'C', text: 'إنشاء قاعدة بيانات' },
      { letter: 'D', text: 'الحفاظ على اتساق الألوان والخطوط في الموقع' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 17,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما وظيفة Navigator في Elementor؟',
    options: [
      { letter: 'A', text: 'عرض بنية العناصر وتسهيل تحديدها' },
      { letter: 'B', text: 'إدارة Hosting' },
      { letter: 'C', text: 'شراء Widgets' },
      { letter: 'D', text: 'تغيير DNS' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 18,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'ما المقصود بـ Template في Elementor؟',
    options: [
      { letter: 'A', text: 'عنوان البريد الإلكتروني' },
      { letter: 'B', text: 'نوع Hosting' },
      { letter: 'C', text: 'تصميم جاهز يمكن إعادة استخدامه' },
      { letter: 'D', text: 'اسم قاعدة البيانات' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 19,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'لماذا نستخدم Preview في Elementor؟',
    options: [
      { letter: 'A', text: 'لحذف جميع Widgets' },
      { letter: 'B', text: 'لمراجعة شكل الصفحة قبل نشرها' },
      { letter: 'C', text: 'لتغيير اسم Hosting' },
      { letter: 'D', text: 'لإيقاف WordPress' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 20,
    sectionId: 2,
    topic: 'Elementor وتصميم الصفحات',
    prompt: 'كيف يمكن اختبار تصميم Elementor على الهاتف؟',
    options: [
      { letter: 'A', text: 'الاعتماد على عرض الكمبيوتر فقط' },
      { letter: 'B', text: 'حذف نسخة الهاتف' },
      { letter: 'C', text: 'إيقاف الموقع' },
      { letter: 'D', text: 'استخدام معاينة الهاتف واختبار الموقع على جهاز فعلي إن أمكن' },
    ],
    correctAnswer: 'D',
  },

  // القسم الثالث: Domain وDNS (21 - 30)
  {
    id: 21,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'ما هو Domain Name؟',
    options: [
      { letter: 'A', text: 'عنوان مقروء يستخدمه الناس للوصول إلى الموقع' },
      { letter: 'B', text: 'ملف تصميم' },
      { letter: 'C', text: 'مساحة تخزين' },
      { letter: 'D', text: 'أداة تحرير الصور' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 22,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'أي مما يلي يُعد Domain Extension؟',
    options: [
      { letter: 'A', text: 'www', isLtr: true },
      { letter: 'B', text: 'https', isLtr: true },
      { letter: 'C', text: '.com', isLtr: true },
      { letter: 'D', text: 'index', isLtr: true },
    ],
    correctAnswer: 'C',
  },
  {
    id: 23,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'ماذا يعني DNS؟',
    options: [
      { letter: 'A', text: 'Digital Network Software', isLtr: true },
      { letter: 'B', text: 'Domain Name System', isLtr: true },
      { letter: 'C', text: 'Data Name Storage', isLtr: true },
      { letter: 'D', text: 'Domain Navigation Service', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 24,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'ما الوظيفة الأساسية لـ DNS؟',
    options: [
      { letter: 'A', text: 'تصميم شعار الموقع' },
      { letter: 'B', text: 'كتابة المقالات' },
      { letter: 'C', text: 'ضغط الصور' },
      { letter: 'D', text: 'ربط اسم Domain بالخادم أو الخدمة المناسبة' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 25,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'ماذا قد يحدث إذا انتهت صلاحية Domain ولم يتم تجديده؟',
    options: [
      { letter: 'A', text: 'قد يتوقف الوصول إلى الموقع عبر ذلك Domain' },
      { letter: 'B', text: 'تزداد سرعة الموقع تلقائياً' },
      { letter: 'C', text: 'يتغير تصميم الموقع' },
      { letter: 'D', text: 'يتحول Domain إلى Hosting' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 26,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'ما أفضل ممارسة عند اختيار Domain؟',
    options: [
      { letter: 'A', text: 'أن يكون طويلاً ومعقداً' },
      { letter: 'B', text: 'أن يحتوي على رموز كثيرة' },
      { letter: 'C', text: 'أن يكون قصيراً وسهل التذكر ومرتبطاً بالعلامة التجارية' },
      { letter: 'D', text: 'أن يصعب نطقه' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 27,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'أي Domain Extension يرتبط غالباً بالمؤسسات غير الربحية؟',
    options: [
      { letter: 'A', text: '.com', isLtr: true },
      { letter: 'B', text: '.org', isLtr: true },
      { letter: 'C', text: '.jpg', isLtr: true },
      { letter: 'D', text: '.mp3', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 28,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'أي Domain Extension يرتبط غالباً بالمؤسسات التعليمية في بعض الدول؟',
    options: [
      { letter: 'A', text: '.net', isLtr: true },
      { letter: 'B', text: '.com', isLtr: true },
      { letter: 'C', text: '.org', isLtr: true },
      { letter: 'D', text: '.edu', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 29,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'ما المقصود بـ Subdomain؟',
    options: [
      { letter: 'A', text: 'جزء فرعي من Domain الرئيسي، مثل blog.example.com' },
      { letter: 'B', text: 'نسخة احتياطية من Hosting' },
      { letter: 'C', text: 'نوع من الصور' },
      { letter: 'D', text: 'قالب WordPress' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 30,
    sectionId: 3,
    topic: 'Domain وDNS',
    prompt: 'من المسؤول عادةً عن تسجيل Domain للمستخدم؟',
    options: [
      { letter: 'A', text: 'متصفح الإنترنت' },
      { letter: 'B', text: 'محرر النصوص' },
      { letter: 'C', text: 'Domain Registrar', isLtr: true },
      { letter: 'D', text: 'برنامج الصور' },
    ],
    correctAnswer: 'C',
  },

  // القسم الرابع: Web Hosting وcPanel (31 - 40)
  {
    id: 31,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما هو Web Hosting؟',
    options: [
      { letter: 'A', text: 'اسم لقالب WordPress' },
      { letter: 'B', text: 'خدمة تخزّن ملفات الموقع وتجعلها متاحة عبر الإنترنت' },
      { letter: 'C', text: 'امتداد Domain' },
      { letter: 'D', text: 'برنامج رسم' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 32,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما الاستخدام الشائع لـ cPanel؟',
    options: [
      { letter: 'A', text: 'تصميم الشعارات' },
      { letter: 'B', text: 'كتابة المقالات' },
      { letter: 'C', text: 'إدارة حسابات التواصل الاجتماعي' },
      { letter: 'D', text: 'إدارة حساب Hosting وملفاته وقواعد بياناته' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 33,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما المقصود بـ Shared Hosting؟',
    options: [
      { letter: 'A', text: 'عدة مواقع تشترك في موارد خادم واحد' },
      { letter: 'B', text: 'خادم مخصص لموقع واحد فقط دائماً' },
      { letter: 'C', text: 'استضافة بدون خادم' },
      { letter: 'D', text: 'Domain مجاني مدى الحياة' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 34,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما الوظيفة الأساسية لـ SSL Certificate؟',
    options: [
      { letter: 'A', text: 'تغيير تصميم الصفحة' },
      { letter: 'B', text: 'تسجيل Domain' },
      { letter: 'C', text: 'تشفير الاتصال بين الموقع والزائر' },
      { letter: 'D', text: 'زيادة عدد Widgets' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 35,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'لماذا نحتاج إلى Backup للموقع؟',
    options: [
      { letter: 'A', text: 'لزيادة عدد الزوار تلقائياً' },
      { letter: 'B', text: 'لاستعادة الملفات والبيانات عند حدوث مشكلة' },
      { letter: 'C', text: 'لتغيير اسم الموقع' },
      { letter: 'D', text: 'لإلغاء كلمة المرور' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 36,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما المقصود بـ Storage في خطة Hosting؟',
    options: [
      { letter: 'A', text: 'عدد Domains فقط' },
      { letter: 'B', text: 'لون Theme' },
      { letter: 'C', text: 'عدد Widgets' },
      { letter: 'D', text: 'المساحة المتاحة لحفظ ملفات الموقع وبياناته' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 37,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما المقصود بـ Bandwidth في Hosting؟',
    options: [
      { letter: 'A', text: 'كمية البيانات التي يمكن نقلها خلال فترة معينة' },
      { letter: 'B', text: 'عدد صفحات الموقع' },
      { letter: 'C', text: 'حجم الشعار' },
      { letter: 'D', text: 'عدد كلمات المرور' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 38,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما وظيفة File Manager في cPanel؟',
    options: [
      { letter: 'A', text: 'إنشاء Landing Page' },
      { letter: 'B', text: 'شراء Domain' },
      { letter: 'C', text: 'إدارة ملفات الموقع ومجلداته' },
      { letter: 'D', text: 'تغيير ألوان الموقع' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 39,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما الاستخدام الشائع لـ phpMyAdmin؟',
    options: [
      { letter: 'A', text: 'تصميم الصور' },
      { letter: 'B', text: 'إدارة قواعد بيانات MySQL أو MariaDB' },
      { letter: 'C', text: 'إنشاء فيديو' },
      { letter: 'D', text: 'إدارة البريد على الهاتف فقط' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 40,
    sectionId: 4,
    topic: 'Web Hosting وcPanel',
    prompt: 'ما المقصود بـ Uptime؟',
    options: [
      { letter: 'A', text: 'سرعة كتابة المقالات' },
      { letter: 'B', text: 'عدد الصور' },
      { letter: 'C', text: 'مدة صلاحية Theme' },
      { letter: 'D', text: 'نسبة الوقت الذي يكون فيه الموقع أو الخادم متاحاً' },
    ],
    correctAnswer: 'D',
  },

  // القسم الخامس: Elementor Widgets (41 - 50)
  {
    id: 41,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'ما المقصود بـ Widget في Elementor؟',
    options: [
      { letter: 'A', text: 'عنصر يضيف محتوى أو وظيفة إلى الصفحة' },
      { letter: 'B', text: 'خطة Hosting' },
      { letter: 'C', text: 'نوع Domain' },
      { letter: 'D', text: 'شهادة أمان' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 42,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget يُستخدم لإضافة عنوان إلى الصفحة؟',
    options: [
      { letter: 'A', text: 'Spacer', isLtr: true },
      { letter: 'B', text: 'Divider', isLtr: true },
      { letter: 'C', text: 'Heading', isLtr: true },
      { letter: 'D', text: 'Icon', isLtr: true },
    ],
    correctAnswer: 'C',
  },
  {
    id: 43,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget يُستخدم لإضافة فقرة نصية؟',
    options: [
      { letter: 'A', text: 'Image Carousel', isLtr: true },
      { letter: 'B', text: 'Text Editor', isLtr: true },
      { letter: 'C', text: 'Google Maps', isLtr: true },
      { letter: 'D', text: 'Spacer', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 44,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget يُستخدم لإضافة صورة واحدة؟',
    options: [
      { letter: 'A', text: 'Accordion', isLtr: true },
      { letter: 'B', text: 'Counter', isLtr: true },
      { letter: 'C', text: 'Menu Anchor', isLtr: true },
      { letter: 'D', text: 'Image', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 45,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget مناسب لعرض صور متعددة في عرض متحرك؟',
    options: [
      { letter: 'A', text: 'Image Carousel', isLtr: true },
      { letter: 'B', text: 'Heading', isLtr: true },
      { letter: 'C', text: 'Spacer', isLtr: true },
      { letter: 'D', text: 'Text Editor', isLtr: true },
    ],
    correctAnswer: 'A',
  },
  {
    id: 46,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget مناسب لعرض الأسئلة الشائعة القابلة للفتح والإغلاق؟',
    options: [
      { letter: 'A', text: 'Image', isLtr: true },
      { letter: 'B', text: 'Divider', isLtr: true },
      { letter: 'C', text: 'Accordion', isLtr: true },
      { letter: 'D', text: 'Icon', isLtr: true },
    ],
    correctAnswer: 'C',
  },
  {
    id: 47,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget يُستخدم لإنشاء زر قابل للنقر؟',
    options: [
      { letter: 'A', text: 'Spacer', isLtr: true },
      { letter: 'B', text: 'Button', isLtr: true },
      { letter: 'C', text: 'Heading', isLtr: true },
      { letter: 'D', text: 'Divider', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 48,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget يُستخدم لإضافة أيقونة؟',
    options: [
      { letter: 'A', text: 'Text Editor', isLtr: true },
      { letter: 'B', text: 'Video', isLtr: true },
      { letter: 'C', text: 'Form', isLtr: true },
      { letter: 'D', text: 'Icon', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 49,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'ما الوظيفة الأساسية لـ Form Widget؟',
    options: [
      { letter: 'A', text: 'جمع بيانات يرسلها الزائر مثل الاسم والبريد الإلكتروني' },
      { letter: 'B', text: 'تغيير Domain' },
      { letter: 'C', text: 'زيادة مساحة Hosting' },
      { letter: 'D', text: 'حذف الصفحة' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 50,
    sectionId: 5,
    topic: 'Elementor Widgets',
    prompt: 'أي Widget مناسب لعرض موقع النشاط التجاري على خريطة؟',
    options: [
      { letter: 'A', text: 'Spacer', isLtr: true },
      { letter: 'B', text: 'Heading', isLtr: true },
      { letter: 'C', text: 'Google Maps', isLtr: true },
      { letter: 'D', text: 'Divider', isLtr: true },
    ],
    correctAnswer: 'C',
  },

  // القسم السادس: Landing Page وتجربة المستخدم (51 - 60)
  {
    id: 51,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ما الهدف الأساسي من Landing Page؟',
    options: [
      { letter: 'A', text: 'عرض ملفات Hosting' },
      { letter: 'B', text: 'توجيه الزائر نحو إجراء محدد مثل التسجيل أو الشراء' },
      { letter: 'C', text: 'إدارة DNS' },
      { letter: 'D', text: 'استبدال Domain' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 52,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ماذا يعني الاختصار CTA؟',
    options: [
      { letter: 'A', text: 'Computer Theme Application', isLtr: true },
      { letter: 'B', text: 'Content Transfer Address', isLtr: true },
      { letter: 'C', text: 'Customer Text Area', isLtr: true },
      { letter: 'D', text: 'Call To Action', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 53,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'أي مثال يُعد CTA واضحاً؟',
    options: [
      { letter: 'A', text: 'سجّل الآن' },
      { letter: 'B', text: 'مرحباً بكم فقط' },
      { letter: 'C', text: 'صورة بدون رابط' },
      { letter: 'D', text: 'نص غير مرتبط بالهدف' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 54,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ما العنصر الذي يجب أن يوضح للزائر موضوع الصفحة بسرعة؟',
    options: [
      { letter: 'A', text: 'قائمة ملفات Hosting' },
      { letter: 'B', text: 'رمز DNS' },
      { letter: 'C', text: 'عنوان رئيسي واضح' },
      { letter: 'D', text: 'اسم قاعدة البيانات' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 55,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'لماذا نضع معلومات الاتصال في Landing Page؟',
    options: [
      { letter: 'A', text: 'لتغيير Domain' },
      { letter: 'B', text: 'لتسهيل تواصل الزائر مع النشاط التجاري' },
      { letter: 'C', text: 'لزيادة عدد Widgets فقط' },
      { letter: 'D', text: 'لإخفاء هوية النشاط' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 56,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ما فائدة Social Proof في Landing Page؟',
    options: [
      { letter: 'A', text: 'إخفاء الخدمات' },
      { letter: 'B', text: 'إبطاء الموقع' },
      { letter: 'C', text: 'استبدال CTA' },
      { letter: 'D', text: 'تعزيز الثقة من خلال تقييمات العملاء وشهاداتهم' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 57,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ما الذي يجعل نموذج الاتصال جيداً؟',
    options: [
      { letter: 'A', text: 'طلب المعلومات الضرورية فقط وبشكل واضح' },
      { letter: 'B', text: 'طلب أكبر عدد ممكن من البيانات دون سبب' },
      { letter: 'C', text: 'إخفاء زر الإرسال' },
      { letter: 'D', text: 'استخدام حقول غير مفهومة' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 58,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'لماذا يجب أن يكون CTA بارزاً؟',
    options: [
      { letter: 'A', text: 'حتى يحل محل كل محتوى الصفحة' },
      { letter: 'B', text: 'لإخفاء العنوان' },
      { letter: 'C', text: 'حتى يعرف الزائر الإجراء التالي بسهولة' },
      { letter: 'D', text: 'لإبطاء تحميل الصفحة' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 59,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ما المقصود بـ User Experience (UX)؟',
    options: [
      { letter: 'A', text: 'نوع من Domain' },
      { letter: 'B', text: 'تجربة المستخدم أثناء التفاعل مع الموقع' },
      { letter: 'C', text: 'خطة Hosting' },
      { letter: 'D', text: 'اسم Widget' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 60,
    sectionId: 6,
    topic: 'Landing Page وتجربة المستخدم',
    prompt: 'ما المقصود بـ User Interface (UI)؟',
    options: [
      { letter: 'A', text: 'قاعدة بيانات الموقع' },
      { letter: 'B', text: 'اسم شركة Hosting' },
      { letter: 'C', text: 'نسخة Backup' },
      { letter: 'D', text: 'العناصر المرئية والتفاعلية التي يتعامل معها المستخدم' },
    ],
    correctAnswer: 'D',
  },

  // القسم السابع: Vibe Coding وAI Website Builders (61 - 70)
  {
    id: 61,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'ما المقصود بـ Vibe Coding؟',
    options: [
      { letter: 'A', text: 'إنشاء أو تعديل البرمجيات باستخدام تعليمات باللغة الطبيعية بمساعدة AI' },
      { letter: 'B', text: 'تسجيل Domain يدوياً' },
      { letter: 'C', text: 'تصميم الصور فقط' },
      { letter: 'D', text: 'إدارة البريد الإلكتروني' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 62,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'أي من الأدوات التالية يمكن أن تساعد في Vibe Coding؟',
    options: [
      { letter: 'A', text: 'VLC Media Player', isLtr: true },
      { letter: 'B', text: 'Windows Calculator', isLtr: true },
      { letter: 'C', text: 'ChatGPT / Gemini', isLtr: true },
      { letter: 'D', text: 'Adobe Lightroom', isLtr: true },
    ],
    correctAnswer: 'C',
  },
  {
    id: 63,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'أي Prompt هو الأكثر وضوحاً لإنشاء موقع إلكتروني؟',
    options: [
      { letter: 'A', text: 'اصنع شيئاً جميلاً' },
      {
        letter: 'B',
        text: 'أنشئ موقعاً متجاوباً لمتجر أزياء يتضمن صفحة رئيسية ومعرض منتجات ونموذج اتصال وألواناً محددة',
      },
      { letter: 'C', text: 'أنشئ أي شيء' },
      { letter: 'D', text: 'صمم موقعاً بطريقة ما' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 64,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'ما المقصود بـ Prompt في أدوات AI؟',
    options: [
      { letter: 'A', text: 'اسم Domain' },
      { letter: 'B', text: 'ملف Hosting' },
      { letter: 'C', text: 'نوع Widget' },
      { letter: 'D', text: 'التعليمات أو الوصف الذي يقدمه المستخدم للأداة' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 65,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'لماذا يجب أن يكون Prompt محدداً؟',
    options: [
      { letter: 'A', text: 'للحصول على نتيجة أقرب إلى المتطلبات' },
      { letter: 'B', text: 'لمنع AI من فهم المطلوب' },
      { letter: 'C', text: 'لإلغاء الحاجة إلى الاختبار' },
      { letter: 'D', text: 'لتغيير Domain تلقائياً' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 66,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'ما المقصود بـ AI Website Builder؟',
    options: [
      { letter: 'A', text: 'نوع من شهادات SSL' },
      { letter: 'B', text: 'لوحة تحكم DNS' },
      { letter: 'C', text: 'أداة تستخدم AI للمساعدة في إنشاء موقع إلكتروني' },
      { letter: 'D', text: 'خدمة بريد إلكتروني فقط' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 67,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'أي مما يلي مثال على AI Website Builder؟',
    options: [
      { letter: 'A', text: 'VLC', isLtr: true },
      { letter: 'B', text: 'Wix AI', isLtr: true },
      { letter: 'C', text: 'Notepad', isLtr: true },
      { letter: 'D', text: 'Calculator', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 68,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'ما الذي يجب فعله قبل نشر كود أنشأه AI؟',
    options: [
      { letter: 'A', text: 'افتراض أن الكود صحيح دائماً' },
      { letter: 'B', text: 'حذف جميع ملفات الموقع' },
      { letter: 'C', text: 'نشره دون اختبار' },
      { letter: 'D', text: 'مراجعته واختباره والتحقق من الأمان والاستجابة' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 69,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'هل يمكن أن يحتوي الكود الذي يولده AI على أخطاء؟',
    options: [
      { letter: 'A', text: 'نعم، لذلك يجب مراجعته واختباره' },
      { letter: 'B', text: 'لا، فهو صحيح دائماً' },
      { letter: 'C', text: 'فقط إذا كان الموقع باللون الأزرق' },
      { letter: 'D', text: 'لا يمكن تشغيل أي كود من AI' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 70,
    sectionId: 7,
    topic: 'Vibe Coding وAI Website Builders',
    prompt: 'ما أفضل طريقة لتحسين نتيجة AI إذا لم تكن مطابقة للمطلوب؟',
    options: [
      { letter: 'A', text: 'إعادة تسمية Domain فقط' },
      { letter: 'B', text: 'إيقاف Hosting' },
      { letter: 'C', text: 'تقديم ملاحظات دقيقة وطلب تعديلات محددة' },
      { letter: 'D', text: 'حذف المتصفح' },
    ],
    correctAnswer: 'C',
  },

  // القسم الثامن: Website Design وSEO (71 - 80)
  {
    id: 71,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'ماذا يعني SEO؟',
    options: [
      { letter: 'A', text: 'إدارة حساب Hosting' },
      { letter: 'B', text: 'تحسين ظهور الموقع في نتائج محركات البحث' },
      { letter: 'C', text: 'تسجيل Domain' },
      { letter: 'D', text: 'تصميم الأيقونات' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 72,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'ما فائدة Title Tag؟',
    options: [
      { letter: 'A', text: 'زيادة مساحة Hosting' },
      { letter: 'B', text: 'تغيير DNS' },
      { letter: 'C', text: 'إضافة Widget' },
      { letter: 'D', text: 'مساعدة محركات البحث والزوار على فهم موضوع الصفحة' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 73,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'ما فائدة Alt Text للصورة؟',
    options: [
      { letter: 'A', text: 'وصف الصورة لمحركات البحث وتقنيات الوصول' },
      { letter: 'B', text: 'تغيير حجم Domain' },
      { letter: 'C', text: 'إخفاء الصورة عن الجميع' },
      { letter: 'D', text: 'إضافة كلمة مرور' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 74,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'لماذا يجب ضغط الصور قبل رفعها إلى الموقع؟',
    options: [
      { letter: 'A', text: 'لزيادة حجم الصفحة' },
      { letter: 'B', text: 'لتغيير امتداد Domain' },
      { letter: 'C', text: 'لتقليل حجم الملفات وتحسين سرعة التحميل' },
      { letter: 'D', text: 'لإلغاء Backup' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 75,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'ما المقصود بـ Cache؟',
    options: [
      { letter: 'A', text: 'نوع من Domain' },
      { letter: 'B', text: 'تخزين مؤقت لبعض البيانات لتسريع تحميل الموقع' },
      { letter: 'C', text: 'اسم Theme' },
      { letter: 'D', text: 'نموذج اتصال' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 76,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'أي مما يلي قد يسبب بطء الموقع؟',
    options: [
      { letter: 'A', text: 'عنوان قصير' },
      { letter: 'B', text: 'استخدام CTA واضح' },
      { letter: 'C', text: 'وجود صفحة اتصال' },
      { letter: 'D', text: 'صور كبيرة جداً أو إضافات كثيرة أو Hosting محدود' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 77,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'لماذا نستخدم كلمات مرور قوية؟',
    options: [
      { letter: 'A', text: 'لتقليل احتمال الوصول غير المصرح به' },
      { letter: 'B', text: 'لتسريع الصور' },
      { letter: 'C', text: 'لتحسين ألوان الموقع' },
      { letter: 'D', text: 'لزيادة عدد الصفحات' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 78,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'ما أفضل ممارسة عند تثبيت Plugin؟',
    options: [
      { letter: 'A', text: 'تثبيت كل Plugin متاح' },
      { letter: 'B', text: 'استخدام Plugins مجهولة' },
      { letter: 'C', text: 'اختيار Plugin موثوق ومحدّث وضروري للموقع' },
      { letter: 'D', text: 'تجاهل التوافق والتحديثات' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 79,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'لماذا يجب تحديث Plugins وThemes؟',
    options: [
      { letter: 'A', text: 'لتغيير Domain' },
      { letter: 'B', text: 'لتحسين الأمان والتوافق وإصلاح الأخطاء' },
      { letter: 'C', text: 'لحذف المحتوى تلقائياً' },
      { letter: 'D', text: 'لإيقاف الموقع' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 80,
    sectionId: 8,
    topic: 'Website Design وSEO',
    prompt: 'لماذا يجب اختبار الموقع على متصفحات مختلفة؟',
    options: [
      { letter: 'A', text: 'لتغيير اسم الشركة' },
      { letter: 'B', text: 'لزيادة مساحة القرص' },
      { letter: 'C', text: 'لتسجيل Domain جديد' },
      { letter: 'D', text: 'للتأكد من أن الموقع يعمل بشكل سليم لدى المستخدمين' },
    ],
    correctAnswer: 'D',
  },

  // القسم التاسع: Website Management (81 - 90)
  {
    id: 81,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'عميل يريد موقعاً جديداً لنشاطه التجاري. ما الخطوة الأولى الأفضل؟',
    options: [
      { letter: 'A', text: 'فهم أهداف العميل والجمهور والمحتوى والوظائف المطلوبة' },
      { letter: 'B', text: 'شراء أي Theme فوراً' },
      { letter: 'C', text: 'نشر صفحة فارغة' },
      { letter: 'D', text: 'اختيار الألوان دون سؤال العميل' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 82,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'بعد شراء Domain وHosting، ما الخطوة المنطقية التالية لموقع WordPress جديد؟',
    options: [
      { letter: 'A', text: 'حذف حساب Hosting' },
      { letter: 'B', text: 'إلغاء DNS' },
      { letter: 'C', text: 'ربط Domain بـ Hosting ثم تثبيت WordPress وإعداد الموقع' },
      { letter: 'D', text: 'إنشاء منشور دون إعداد الموقع' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 83,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا كان الموقع يظهر بشكل جيد على الكمبيوتر لكنه غير مرتب على الهاتف، فما الذي يجب مراجعته؟',
    options: [
      { letter: 'A', text: 'اسم Domain فقط' },
      { letter: 'B', text: 'إعدادات Responsive والأحجام والمسافات وترتيب العناصر' },
      { letter: 'C', text: 'كلمة مرور Hosting' },
      { letter: 'D', text: 'عدد المقالات' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 84,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا لم تصل رسائل نموذج الاتصال، فما الذي يجب فحصه؟',
    options: [
      { letter: 'A', text: 'لون الشعار' },
      { letter: 'B', text: 'امتداد الصور' },
      { letter: 'C', text: 'اسم Theme فقط' },
      { letter: 'D', text: 'إعدادات النموذج والبريد ووسيلة الإرسال' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 85,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا كان الموقع يعرض تحذيراً أمنياً عند فتحه، فما الذي يجب التحقق منه؟',
    options: [
      { letter: 'A', text: 'إعداد SSL وشهادة HTTPS وإعدادات Domain' },
      { letter: 'B', text: 'عدد Widgets' },
      { letter: 'C', text: 'لون زر CTA' },
      { letter: 'D', text: 'حجم العنوان' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 86,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا طلب العميل تغيير لون الأزرار في كل صفحات الموقع، فما الذي قد يساعد على ذلك؟',
    options: [
      { letter: 'A', text: 'تغيير DNS' },
      { letter: 'B', text: 'إعادة شراء Domain' },
      { letter: 'C', text: 'استخدام Global Styles' },
      { letter: 'D', text: 'حذف Media Library' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 87,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا أردت إنشاء صفحة خدمات وصفحة من نحن وصفحة اتصال، فأي عنصر في WordPress تستخدم غالباً؟',
    options: [
      { letter: 'A', text: 'Comments', isLtr: true },
      { letter: 'B', text: 'Pages', isLtr: true },
      { letter: 'C', text: 'Plugins', isLtr: true },
      { letter: 'D', text: 'Updates', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 88,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا أردت نشر مقالات وأخبار بشكل متكرر، فأي نوع محتوى يناسب ذلك غالباً؟',
    options: [
      { letter: 'A', text: 'Domains', isLtr: true },
      { letter: 'B', text: 'Widgets', isLtr: true },
      { letter: 'C', text: 'Backups', isLtr: true },
      { letter: 'D', text: 'Posts', isLtr: true },
    ],
    correctAnswer: 'D',
  },
  {
    id: 89,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'إذا كانت الصفحة تحتوي على نصوص كثيرة دون تقسيم، فما التحسين الأفضل؟',
    options: [
      { letter: 'A', text: 'استخدام عناوين فرعية وفقرات قصيرة ومسافات واضحة' },
      { letter: 'B', text: 'تصغير النص حتى يصعب قراءته' },
      { letter: 'C', text: 'إزالة جميع العناوين' },
      { letter: 'D', text: 'إضافة روابط غير مرتبطة' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 90,
    sectionId: 9,
    topic: 'Website Management',
    prompt: 'ما الخطوة المناسبة بعد الانتهاء من تصميم الموقع وقبل تسليمه للعميل؟',
    options: [
      { letter: 'A', text: 'إخفاء الموقع عن العميل' },
      { letter: 'B', text: 'حذف Backup' },
      { letter: 'C', text: 'اختبار الروابط والنماذج والاستجابة والأداء والمحتوى' },
      { letter: 'D', text: 'إلغاء SSL' },
    ],
    correctAnswer: 'C',
  },

  // القسم العاشر: سيناريوهات عملية ومراجعة شاملة (91 - 100)
  {
    id: 91,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'إذا كانت مساحة Hosting ممتلئة، فما الإجراء الأول المناسب؟',
    options: [
      { letter: 'A', text: 'شراء Widgets إضافية' },
      { letter: 'B', text: 'مراجعة الملفات والنسخ الاحتياطية واستهلاك المساحة' },
      { letter: 'C', text: 'تغيير لون الموقع' },
      { letter: 'D', text: 'إلغاء Domain' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 92,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'إذا اكتشفت أن Plugin يسبب تعارضاً بعد تحديثه، ماذا تفعل؟',
    options: [
      { letter: 'A', text: 'تجاهل المشكلة' },
      { letter: 'B', text: 'حذف قاعدة البيانات' },
      { letter: 'C', text: 'مشاركة بيانات الدخول' },
      { letter: 'D', text: 'تحديد التعارض وتعطيل الإضافة بأمان أو استعادة Backup وفحص البدائل' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 93,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'ما أفضل طريقة لحماية بيانات دخول الموقع؟',
    options: [
      { letter: 'A', text: 'استخدام كلمات مرور قوية وعدم مشاركتها إلا مع المخولين وبطريقة آمنة' },
      { letter: 'B', text: 'كتابتها في صفحة عامة' },
      { letter: 'C', text: 'استخدام كلمة مرور واحدة سهلة للجميع' },
      { letter: 'D', text: 'نشرها في التعليقات' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 94,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'ما الذي يجعل الموقع احترافياً إلى جانب جمال التصميم؟',
    options: [
      { letter: 'A', text: 'كثرة المؤثرات فقط' },
      { letter: 'B', text: 'استخدام أكبر عدد من الألوان' },
      { letter: 'C', text: 'وضوح المحتوى وسهولة الاستخدام والأداء والأمان وعمل الوظائف' },
      { letter: 'D', text: 'وجود صور كثيرة دون هدف' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 95,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'ما وظيفة Contact Page؟',
    options: [
      { letter: 'A', text: 'عرض كلمات مرور الموقع' },
      { letter: 'B', text: 'توفير معلومات ووسائل للتواصل مع النشاط التجاري' },
      { letter: 'C', text: 'إدارة DNS' },
      { letter: 'D', text: 'حذف الصفحات' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 96,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'ما الذي ينبغي تضمينه غالباً في Footer؟',
    options: [
      { letter: 'A', text: 'كلمات مرور المدير' },
      { letter: 'B', text: 'بيانات الدخول إلى Hosting' },
      { letter: 'C', text: 'ملفات قاعدة البيانات' },
      { letter: 'D', text: 'معلومات أساسية وروابط مهمة وحقوق النشر' },
    ],
    correctAnswer: 'D',
  },
  {
    id: 97,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'ما فائدة Google Analytics أو أدوات التحليلات المشابهة؟',
    options: [
      { letter: 'A', text: 'فهم الزيارات وسلوك المستخدمين وأداء الموقع' },
      { letter: 'B', text: 'تسجيل Domain' },
      { letter: 'C', text: 'تغيير Theme تلقائياً' },
      { letter: 'D', text: 'إنشاء SSL' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 98,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'إذا طلب العميل إضافة خاصية حجز المواعيد إلى موقعه، فما الحل الأنسب؟',
    options: [
      { letter: 'A', text: 'إضافة صورة خلفية فقط' },
      { letter: 'B', text: 'استخدام Divider فقط' },
      { letter: 'C', text: 'إضافة نموذج أو نظام حجز مناسب' },
      { letter: 'D', text: 'تغيير Domain Extension' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 99,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'إذا كان الموقع يحتوي على روابط لا تعمل، فما المصطلح المستخدم لوصف هذه الروابط؟',
    options: [
      { letter: 'A', text: 'Global Styles', isLtr: true },
      { letter: 'B', text: 'Broken Links', isLtr: true },
      { letter: 'C', text: 'Responsive Design', isLtr: true },
      { letter: 'D', text: 'Social Proof', isLtr: true },
    ],
    correctAnswer: 'B',
  },
  {
    id: 100,
    sectionId: 10,
    topic: 'سيناريوهات عملية ومراجعة شاملة',
    prompt: 'ما أهم شيء يجب القيام به بعد نشر الموقع الإلكتروني؟',
    options: [
      { letter: 'A', text: 'عدم فتح الموقع مرة أخرى' },
      { letter: 'B', text: 'حذف جميع Plugins' },
      { letter: 'C', text: 'إلغاء Hosting' },
      { letter: 'D', text: 'متابعة الموقع واختبار وظائفه وتحديث محتواه وحمايته بانتظام' },
    ],
    correctAnswer: 'D',
  },
];

export interface GradingSummary {
  score: number;
  totalQuestions: number;
  percentage: number;
  answeredCount: number;
  unansweredCount: number;
  passed: boolean;
  assignedQuestionIds: number[];
  sanitizedAnswers: Record<string, OptionLetter>;
}

const QUESTIONS_BY_ID = new Map<number, ExamQuestion>(
  EXAM_QUESTIONS.map((q) => [q.id, q]),
);

function cryptoRandomInt(maxExclusive: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % maxExclusive;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Generates a unique, balanced, shuffled set of 60 question IDs per participant:
 * selects 6 random questions from each of the 10 sections (6 × 10 = 60),
 * then shuffles the full 60-question sequence so no two participants share the same paper.
 */
export function selectShuffledQuestionIds(): number[] {
  const picked: number[] = [];
  for (const section of EXAM_SECTIONS) {
    const sectionIds: number[] = [];
    for (let id = section.startQuestion; id <= section.endQuestion; id++) {
      sectionIds.push(id);
    }
    const shuffledSection = shuffleArray(sectionIds);
    picked.push(...shuffledSection.slice(0, 6));
  }
  return shuffleArray(picked);
}

export function getQuestionsByIds(questionIds: number[]): ExamQuestion[] {
  const resolved: ExamQuestion[] = [];
  for (const id of questionIds) {
    const q = QUESTIONS_BY_ID.get(id);
    if (q) resolved.push(q);
  }
  return resolved;
}

export function gradeExam(
  answers: Record<number, OptionLetter>,
  assignedQuestionIds: number[],
): GradingSummary {
  const validIds = assignedQuestionIds.filter((id) => QUESTIONS_BY_ID.has(id));
  const idsToGrade =
    validIds.length === EXAM_METADATA.totalQuestions
      ? validIds
      : selectShuffledQuestionIds();

  let score = 0;
  let answeredCount = 0;
  const sanitizedAnswers: Record<string, OptionLetter> = {};

  for (const id of idsToGrade) {
    const q = QUESTIONS_BY_ID.get(id);
    if (!q) continue;
    const selected = answers[id];
    if (selected === 'A' || selected === 'B' || selected === 'C' || selected === 'D') {
      sanitizedAnswers[String(id)] = selected;
      answeredCount += 1;
      if (selected === q.correctAnswer) {
        score += 1;
      }
    }
  }

  const totalQuestions = idsToGrade.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  return {
    score,
    totalQuestions,
    percentage,
    answeredCount,
    unansweredCount: totalQuestions - answeredCount,
    passed: percentage >= EXAM_METADATA.passPercentage,
    assignedQuestionIds: idsToGrade,
    sanitizedAnswers,
  };
}
