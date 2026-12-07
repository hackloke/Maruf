# Security Specification — Almaruf Organization Exam Platform

## 1. Data Invariants

1. **Immutable Student Exam Submissions (`/examSubmissions/{submissionId}`)**:
   - Every submission MUST conform strictly to the `ExamSubmission` schema (`hasAll` and `hasOnly` of the 11 declared keys — zero shadow/ghost fields allowed).
   - `studentName` MUST be a string with `size() >= 2 && size() <= 120`.
   - `studentId` MUST be a string with `size() >= 1 && size() <= 60` matching `^[a-zA-Z0-9\u0600-\u06FF\s_\-/\.]+$`.
   - `examTitle` MUST be a string with `size() >= 1 && size() <= 120`.
   - `totalQuestions` MUST equal `60`.
   - `score` MUST be an integer between `0` and `60`.
   - `percentage` MUST be an integer between `0` and `100`.
   - `answeredCount` MUST be an integer between `0` and `60`.
   - `durationSeconds` MUST be an integer between `0` and `3600` (40 minutes assigned = 2400s).
   - `questionIds` MUST be a list of exactly `60` integers drawn from `1..100`.
   - `answers` MUST be a map with `answers.size() <= 60` and keys strictly within `'1'`..`'100'` and values strictly in `['A', 'B', 'C', 'D']`.
   - `autoSubmitted` MUST be a boolean.
   - Admin settings (`/settings/{settingId}`) for Google Sheets collation are strictly readable/writable by verified admins (`isAdmin()`).
   - `status` MUST equal `'completed'` (terminal state).
   - `submittedAt` MUST equal `request.time` (server timestamp enforcement).
   - Document ID `submissionId` MUST satisfy `isValidId(submissionId)`.
   - `update` is permanently denied (`false`) so submitted exam grades can never be tampered with.
   - `get`, `list`, and `delete` are strictly restricted to verified administrators (`isAdmin()`), isolating student PII (`studentName`, `studentId`) and grades from unauthorized readers.

2. **Administrator Registry (`/admins/{adminId}`)**:
   - Only verified bootstrap admin (`aloahkay@gmail.com` with `email_verified == true`) or existing registered admins with `email_verified == true` can read, create, update, or delete admin entries.
   - Self-assigned role escalation by non-admins is strictly forbidden.

3. **Default Deny Catch-All**:
   - All unmatched paths under `/databases/{database}/documents` default to `allow read, write: if false;`.

---

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return `PERMISSION_DENIED`)

1. **Ghost/Shadow Field Injection on Create**: Valid submission payload plus `{ isAdmin: true }` or `{ verified: true }`.
2. **Oversized `studentName` Resource Poisoning**: `studentName` string of length `5000` (exceeds `120` max).
3. **Invalid `studentId` Pattern Injection**: `studentId` containing script/injection symbols like `<script>alert(1)</script>`.
4. **Score Out-of-Bounds Manipulation**: `score: 99` or `score: -5` (outside `0..30`).
5. **Client-Forged Timestamp**: `submittedAt` set to a client-chosen past/future date instead of `request.time`.
6. **Oversized `answers` Map (Denial of Wallet)**: `answers` map with 35 entries or unauthorized keys like `"31": "A"`.
7. **ID Poisoning Attack**: Creating a submission with document ID containing invalid characters or length > 128 (`"../admin/hack"`).
8. **Unauthorized Read/List of Student PII**: Unauthenticated user or signed-in non-admin user attempting `get` or `list` on `/examSubmissions`.
9. **Post-Submission Grade Tampering (Update)**: Any user attempting `update` on `/examSubmissions/{id}` to change `score` from `12` to `30`.
10. **Email Spoofing Attack**: User token claiming `email: "aloahkay@gmail.com"` with `email_verified: false` attempting to list `/examSubmissions`.
11. **Self-Assigned Admin Escalation**: Non-admin signed-in user attempting `create` on `/admins/{theirUid}` with `role: "admin"`.
12. **Unauthorized Deletion**: Non-admin attempting `delete` on `/examSubmissions/{id}`.
