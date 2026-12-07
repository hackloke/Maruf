import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import {
  EXAM_METADATA,
  EXAM_QUESTIONS,
  gradeExam,
  OptionLetter,
  VALIDATION_RULES,
} from '../data/examQuestions';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GoogleSheetConfig } from './googleSheetsService';

export interface ExamSubmissionRecord {
  id: string;
  studentName: string;
  studentId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  answeredCount: number;
  durationSeconds: number;
  questionIds: number[];
  answers: Record<string, OptionLetter>;
  autoSubmitted: boolean;
  status: 'completed';
  submittedAt: Date | null;
}

export interface SubmitExamInput {
  studentName: string;
  studentId: string;
  questionIds: number[];
  answers: Record<number, OptionLetter>;
  durationSeconds: number;
  autoSubmitted: boolean;
}

export function validateStudentIdentity(
  studentName: string,
  studentId: string,
): { valid: boolean; nameError?: string; idError?: string } {
  const trimmedName = studentName.trim();
  const trimmedId = studentId.trim();

  let nameError: string | undefined;
  let idError: string | undefined;

  if (trimmedName.length < VALIDATION_RULES.studentNameMinLength) {
    nameError =
      'يرجى إدخال الاسم الكامل (حرفان على الأقل) / Please enter your full name (at least 2 characters).';
  } else if (trimmedName.length > VALIDATION_RULES.studentNameMaxLength) {
    nameError =
      'الاسم طويل جداً (الحد الأقصى 120 حرفاً) / Name exceeds 120 characters.';
  }

  if (trimmedId.length < VALIDATION_RULES.studentIdMinLength) {
    idError =
      'يرجى إدخال رقم الطالب أو بطاقة الهوية / Please enter your Student ID number.';
  } else if (trimmedId.length > VALIDATION_RULES.studentIdMaxLength) {
    idError =
      'رقم الطالب طويل جداً (الحد الأقصى 60 حرفاً) / Student ID exceeds 60 characters.';
  } else if (!VALIDATION_RULES.studentIdPattern.test(trimmedId)) {
    idError =
      'يُسمح فقط بالحروف والأرقام والرموز (- _ / .) / Only letters, digits, spaces, and (- _ / .) are allowed.';
  }

  return {
    valid: !nameError && !idError,
    nameError,
    idError,
  };
}

function generateSubmissionId(): string {
  const timestamp = Date.now().toString(36);
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `sub_${timestamp}_${rand}`;
}

function mapDocToSubmission(
  id: string,
  data: Record<string, unknown>,
): ExamSubmissionRecord {
  const rawTime = data.submittedAt;
  const submittedAt =
    rawTime instanceof Timestamp
      ? rawTime.toDate()
      : rawTime instanceof Date
        ? rawTime
        : null;

  const rawQuestionIds = Array.isArray(data.questionIds)
    ? (data.questionIds as unknown[])
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= EXAM_QUESTIONS.length)
    : [];

  return {
    id,
    studentName: String(data.studentName ?? ''),
    studentId: String(data.studentId ?? ''),
    examTitle: String(data.examTitle ?? EXAM_METADATA.examTitleAr),
    score: Number(data.score ?? 0),
    totalQuestions: Number(data.totalQuestions ?? EXAM_METADATA.totalQuestions),
    percentage: Number(data.percentage ?? 0),
    answeredCount: Number(data.answeredCount ?? 0),
    durationSeconds: Number(data.durationSeconds ?? 0),
    questionIds: rawQuestionIds,
    answers: ((data.answers ?? {}) as Record<string, OptionLetter>),
    autoSubmitted: Boolean(data.autoSubmitted),
    status: 'completed',
    submittedAt,
  };
}

export async function submitExamResult(
  input: SubmitExamInput,
): Promise<ExamSubmissionRecord> {
  const trimmedName = input.studentName
    .trim()
    .slice(0, VALIDATION_RULES.studentNameMaxLength);
  const trimmedId = input.studentId
    .trim()
    .slice(0, VALIDATION_RULES.studentIdMaxLength);

  const validation = validateStudentIdentity(trimmedName, trimmedId);
  if (!validation.valid) {
    throw new Error(
      validation.nameError || validation.idError || 'Invalid student identity',
    );
  }

  const graded = gradeExam(input.answers, input.questionIds);
  const boundedDuration = Math.max(
    0,
    Math.min(Math.round(input.durationSeconds), VALIDATION_RULES.maxDurationSeconds),
  );

  const submissionId = generateSubmissionId();
  const docPath = `examSubmissions/${submissionId}`;

  const payload = {
    studentName: trimmedName,
    studentId: trimmedId,
    examTitle: EXAM_METADATA.examTitleAr.slice(0, VALIDATION_RULES.examTitleMaxLength),
    score: graded.score,
    totalQuestions: graded.totalQuestions,
    percentage: graded.percentage,
    answeredCount: graded.answeredCount,
    durationSeconds: boundedDuration,
    questionIds: graded.assignedQuestionIds,
    answers: graded.sanitizedAnswers,
    autoSubmitted: Boolean(input.autoSubmitted),
    status: 'completed' as const,
    submittedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'examSubmissions', submissionId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    id: submissionId,
    studentName: payload.studentName,
    studentId: payload.studentId,
    examTitle: payload.examTitle,
    score: payload.score,
    totalQuestions: payload.totalQuestions,
    percentage: payload.percentage,
    answeredCount: payload.answeredCount,
    durationSeconds: payload.durationSeconds,
    questionIds: payload.questionIds,
    answers: payload.answers,
    autoSubmitted: payload.autoSubmitted,
    status: 'completed',
    submittedAt: new Date(),
  };
}

export async function fetchAllSubmissions(
  maxResults = 300,
): Promise<ExamSubmissionRecord[]> {
  const collectionPath = 'examSubmissions';
  try {
    const q = query(
      collection(db, collectionPath),
      orderBy('submittedAt', 'desc'),
      limit(maxResults),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapDocToSubmission(docSnap.id, docSnap.data()),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

/**
 * Live bounded listener for incoming student exam submissions (Admin Portal only).
 */
export function subscribeToSubmissions(
  onUpdate: (records: ExamSubmissionRecord[]) => void,
  onError: (error: Error) => void,
  maxResults = 300,
): Unsubscribe {
  const collectionPath = 'examSubmissions';
  const liveQuery = query(
    collection(db, collectionPath),
    orderBy('submittedAt', 'desc'),
    limit(maxResults),
  );

  return onSnapshot(
    liveQuery,
    (snapshot) => {
      const records = snapshot.docs.map((docSnap) =>
        mapDocToSubmission(docSnap.id, docSnap.data()),
      );
      onUpdate(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, collectionPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function deleteSubmission(submissionId: string): Promise<void> {
  const docPath = `examSubmissions/${submissionId}`;
  try {
    await deleteDoc(doc(db, 'examSubmissions', submissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

const SHEET_SETTINGS_DOC_ID = 'googleSheet';

export async function loadGoogleSheetConfig(): Promise<GoogleSheetConfig | null> {
  const docPath = `settings/${SHEET_SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, 'settings', SHEET_SETTINGS_DOC_ID));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      spreadsheetId: String(data.spreadsheetId ?? ''),
      spreadsheetTitle: String(data.spreadsheetTitle ?? ''),
      spreadsheetUrl: String(data.spreadsheetUrl ?? ''),
      sheetTitle: String(data.sheetTitle ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function saveGoogleSheetConfig(
  config: GoogleSheetConfig,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin authentication required to save Google Sheet configuration.');
  }
  const docPath = `settings/${SHEET_SETTINGS_DOC_ID}`;
  try {
    await setDoc(doc(db, 'settings', SHEET_SETTINGS_DOC_ID), {
      spreadsheetId: config.spreadsheetId.trim().slice(0, 120),
      spreadsheetTitle: config.spreadsheetTitle.trim().slice(0, 160),
      spreadsheetUrl: config.spreadsheetUrl.trim().slice(0, 300),
      sheetTitle: config.sheetTitle.trim().slice(0, 100),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSubmissionsToCsv(records: ExamSubmissionRecord[]): void {
  const questionHeaders = EXAM_QUESTIONS.map(
    (q) => `Q${q.id} (Key: ${q.correctAnswer})`,
  );
  const headers = [
    'Submission ID',
    'Student Name',
    'Student ID',
    'Exam Title',
    'Score',
    'Total Marks',
    'Percentage (%)',
    'Result Status',
    'Answered Questions',
    'Duration (MM:SS)',
    'Submission Mode',
    'Submitted At',
    ...questionHeaders,
  ];

  const rows = records.map((rec) => {
    const passed =
      rec.percentage >= EXAM_METADATA.passPercentage ? 'Passed' : 'Below Pass';
    const submittedStr = rec.submittedAt
      ? rec.submittedAt.toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      : '';

    const assignedSet = new Set(rec.questionIds);
    const questionAnswers = EXAM_QUESTIONS.map((q) => {
      if (rec.answers[String(q.id)]) return rec.answers[String(q.id)];
      if (assignedSet.size > 0 && !assignedSet.has(q.id)) return '—';
      return '';
    });

    return [
      rec.id,
      rec.studentName,
      rec.studentId,
      rec.examTitle,
      rec.score,
      rec.totalQuestions,
      rec.percentage,
      passed,
      rec.answeredCount,
      formatDuration(rec.durationSeconds),
      rec.autoSubmitted ? 'Time Elapsed (Auto)' : 'Manual',
      submittedStr,
      ...questionAnswers,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prepend UTF-8 BOM so Arabic text opens cleanly in Microsoft Excel
  const csvContent =
    '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `Almaruf_Website_Design_Exam_Results_${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
