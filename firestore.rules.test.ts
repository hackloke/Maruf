/**
 * Security Rules Specification Test Matrix for Almaruf Organization Exam Platform.
 * Verifies all "Dirty Dozen" adversarial payloads are rejected (PERMISSION_DENIED)
 * and legitimate student submission + verified admin flows succeed.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'ALLOW' | 'PERMISSION_DENIED';
}

const VALID_SUBMISSION_PAYLOAD = {
  studentName: 'أحمد محمد علي',
  studentId: 'ALM-2026-001',
  examTitle: 'اختبار تصميم المواقع الإلكترونية',
  score: 52,
  totalQuestions: 60,
  percentage: 87,
  answeredCount: 60,
  durationSeconds: 2100,
  questionIds: Array.from({ length: 60 }, (_, i) => i + 1),
  answers: { '1': 'A', '2': 'C', '3': 'B' },
  autoSubmitted: false,
  status: 'completed',
  submittedAt: '__SERVER_TIMESTAMP__',
};

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow/Ghost field injection on create',
    operation: 'create',
    path: '/examSubmissions/sub_shadow_01',
    auth: null,
    payload: { ...VALID_SUBMISSION_PAYLOAD, isVerified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Oversized studentName resource poisoning (>120 chars)',
    operation: 'create',
    path: '/examSubmissions/sub_longname_02',
    auth: null,
    payload: { ...VALID_SUBMISSION_PAYLOAD, studentName: 'A'.repeat(250) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Invalid studentId pattern injection',
    operation: 'create',
    path: '/examSubmissions/sub_badid_03',
    auth: null,
    payload: { ...VALID_SUBMISSION_PAYLOAD, studentId: '<script>alert(1)</script>' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Out-of-bounds score manipulation (score > 100)',
    operation: 'create',
    path: '/examSubmissions/sub_score_04',
    auth: null,
    payload: { ...VALID_SUBMISSION_PAYLOAD, score: 150 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Client-forged submittedAt timestamp',
    operation: 'create',
    path: '/examSubmissions/sub_time_05',
    auth: null,
    payload: { ...VALID_SUBMISSION_PAYLOAD, submittedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unauthorized answer key outside 1..100',
    operation: 'create',
    path: '/examSubmissions/sub_ans_06',
    auth: null,
    payload: { ...VALID_SUBMISSION_PAYLOAD, answers: { '101': 'A' } },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Document ID poisoning (>128 chars or illegal chars)',
    operation: 'create',
    path: `/examSubmissions/${'x'.repeat(140)}`,
    auth: null,
    payload: VALID_SUBMISSION_PAYLOAD,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unauthenticated list/read of student exam submissions (PII protection)',
    operation: 'list',
    path: '/examSubmissions',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Post-submission grade tampering via update',
    operation: 'update',
    path: '/examSubmissions/sub_existing_09',
    auth: { uid: 'student1', email: 'student@example.com', email_verified: true },
    payload: { score: 30, percentage: 100 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Admin email spoofing without email_verified == true',
    operation: 'list',
    path: '/examSubmissions',
    auth: { uid: 'spoof1', email: 'aloahkay@gmail.com', email_verified: false },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Self-assigned admin privilege escalation',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      email: 'attacker@example.com',
      displayName: 'Attacker',
      role: 'admin',
      createdAt: '__SERVER_TIMESTAMP__',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Non-admin deletion of exam submission',
    operation: 'delete',
    path: '/examSubmissions/sub_existing_12',
    auth: { uid: 'student2', email: 'student2@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
];
