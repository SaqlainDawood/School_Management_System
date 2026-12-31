# BACKEND_API_AUDIT_REPORT.md

## 1. Backend & Protected Files Audit
- **Backend Modifications:** **0** (this repository contains frontend source code only; no backend files, database schemas, or API contracts were modified).
- **Endpoints Used in Fees Module (Unchanged):**
  - `GET /api/fees`
  - `GET /api/fees/my-fees`
  - `GET /api/fees/:id/download-pdf`
  - `POST /api/fees`
  - `POST /api/fees/:id/pay`
  - `DELETE /api/fees/:id`
  - `GET /api/students?limit=100`
  - `GET /api/classes` (read-only class list for filtering)
- **Protected Files Status:**
  - `src/context/AuthContext.jsx` — Unchanged
  - `src/components/common/ProtectedRoute.jsx` — Unchanged
  - `.env` — Unchanged
  - `src/utils/api.js` — Unchanged during Phase 7 (previously updated in commit `8730238` for public website routing safety)

---

## 2. Phase 10 — Student Timetable & Exam Paper Submission Audit

### A. Student Timetable API (Verified Existing)
- **Existing Endpoint Discovered:** `GET /api/timetable/my-timetable`
  - Unauthenticated probe against `https://school-management-system-backend-psi.vercel.app/api/timetable/my-timetable` returned `401 Unauthorized` (confirming the route exists and enforces authentication).
  - Used strictly for authenticated `student` sessions by `src/components/dashboard/StudentSchedule.jsx` (rendered in `src/pages/student/Dashboard.jsx` and `src/pages/student/Timetable.jsx`).
  - Expected response fields consumed:
    - `timetable` (or `weekly`) object keyed by lowercase weekday (`monday`..`sunday`), each containing period objects (`periodNumber`, `startTime`, `endTime`, `subject.name`, `teacher.user.name` / `teacher.name`, `room`, `class.name`, `section`).
    - Optional top-level `class` / `section` cohort metadata; if omitted by `/api/timetable/my-timetable`, the frontend falls back strictly to the student's own `/api/students/profile` metadata.
- **Authorization & Isolation:** Student UI never passes `classId` parameters and never calls Admin `/api/timetable` or Teacher `/api/timetable/my-schedule`. Backend must continue deriving the student's class/section exclusively from `req.user` / authenticated student record.

### B. Teacher Exam Paper Submission & Admin Review/Publish (Missing Backend Support — PROPOSALS ONLY)

> **Important:** None of the Exam Paper endpoints below currently exist on the backend (`GET /api/exam-papers`, `GET /api/teacher/exam-papers`, `GET /api/question-papers`, `GET /api/papers` all returned `404 Not Found` on the live backend). The existing `/api/exams` endpoints handle exam schedule records only (`name`, `code`, `type`, `class`, `subjects[]`, `startDate`, `endDate`, `status`) with no file attachment, teacher submission flow, or private review/publish workflow. **All items below are PROPOSED backend contracts, not existing APIs.**

#### 1. Existing Related Endpoints Discovered
- `GET /api/teachers/classes` — Authorized teacher's assigned classes and subjects (used by `src/pages/teacher/ExamPapers.jsx` for strict class-to-subject filtering).
- `GET /api/exams` — Scheduled examination metadata (used only as read-only context).
- `GET /api/classes`, `GET /api/subjects` — Admin read-only metadata filters (used by `src/pages/admin/ExamPapers.jsx`).

#### 2. Proposed Endpoints & Workflows (Not Yet Implemented)
1. **Teacher Upload & Submit Question Paper (PROPOSED):**
   - `POST /api/exam-papers` (Role: `teacher`)
   - Request (`multipart/form-data`):
     - `classId` (ObjectId, verified against logged-in teacher's assigned classes)
     - `sectionId` (optional ObjectId/string where applicable)
     - `subjectId` (ObjectId, verified against logged-in teacher's assigned subjects for `classId`)
     - `examType` (`first_term` | `second_term` | `annual` or aligned with backend exam term enum)
     - `title` (string)
     - `paperFile` (single file upload via Multer `memoryStorage` + private cloud/object storage)
   - Required File Upload Rules (to confirm on backend):
     - Accepted types: `.pdf`, `.doc`, `.docx`, `.jpg`, `.jpeg`, `.png`
     - Enforced max payload size (note: Vercel serverless functions cap total request payloads at ~4.5 MB unless using pre-signed direct upload).
   - Required Response (`201 Created`):
     - Created paper object (`_id`, `title`, `class`, `section`, `subject`, `examType`, `fileName`, `mimeType`, `fileSize`, `status: 'submitted'`, `submittedAt`).

2. **Teacher List Own Papers (PROPOSED):**
   - `GET /api/exam-papers/my-papers` or `GET /api/exam-papers` scoped to `req.user` (Role: `teacher`)
   - Must return only papers submitted by the authenticated teacher; never leak other teachers' papers or storage credentials.

3. **Admin Review Queue (PROPOSED):**
   - `GET /api/exam-papers` (Role: `admin`, `examination` if applicable)
   - Supports query filters: `classId`, `subjectId`, `examType`, `status` (`submitted` | `published` | `rejected`).
   - Returns teacher name, class/section, subject, exam term, file name, MIME type, file size, submission timestamp, and review/publication status.

4. **Authenticated Attachment Preview / Download (PROPOSED):**
   - `GET /api/exam-papers/:id/download` (or short-lived signed URL endpoint)
   - **Security Requirement:** Must verify JWT role + ownership (`teacher` owner or `admin`) on every request; question papers contain confidential exam content and **must never be served via unrestricted public URLs**.

5. **Admin Publish / Audience Policy (PROPOSED):**
   - `PUT /api/exam-papers/:id/publish` (Role: `admin`)
   - Transitions paper `status` from `submitted` to `published` with `publishedBy`, `publishedAt`, and explicit `audience` policy (`admin_only` / `examination_cell` / `class_students` — pending supervisor/business definition).
   - Unpublished (`submitted` / `draft`) papers must strictly return `403 Forbidden` to `student` and `parent` roles at the backend middleware level.

#### 3. Verification Status
- **Student Timetable Frontend:** Implemented (`StudentSchedule.jsx`, `StudentTimetable`, `StudentDashboard`) using verified `GET /api/timetable/my-timetable`. Live authenticated rendering pending Student test credentials.
- **Exam Papers Frontend:** Non-submitting validated UI (`TeacherExamPapers`, `AdminExamPapers`) connected to live `/api/teachers/classes`, `/api/classes`, `/api/subjects`; upload, listing, preview download, and publish remain disabled until proposed backend endpoints are deployed.
- **Backend Modifications:** **0**
