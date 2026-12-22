# AULA-3: Student confirms their timetable as an enrollment

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | L (about two days: backend slice, migration, frontend) |
| **Slice** | `ConfirmEnrollment` (backend), plus a "Confirm enrollment" step in the `timetable` feature |
| **Depends on** | AULA-1 (eligibility), AULA-2 (the draft timetable) |
| **Blocks** | later: `DropCourse`, `SubmitGrades` |

## Why this ticket next

It closes the product loop: the student has chosen a conflict-free timetable, and now it becomes real. It is also the first write, so it is where the project's hard rules apply: the client can't be trusted (everything is re-validated on the server) and seat capacity is enforced by an atomic `UPDATE ... WHERE enrolled_count < max_capacity` inside a transaction.

## User story

As a student, I confirm my timetable and am enrolled in all of its courses at once, or told exactly why I can't be, so I never end up half enrolled.

## Scope

**In**

- `POST /api/students/{studentId}/enrollments` with `{ courseIds: [int] }`: enrolls the student in every listed course, **all or nothing**.
- Server-side validation of everything the client already checks, because the client can't be trusted: the student exists, the list is not empty, every course exists, every course is eligible, and no two courses overlap, **including the student's already enrolled courses** (AULA-2 can't see those).
- Seat capacity: new `MaxCapacity` and `EnrolledCount` columns on `Course`, enforced atomically (below).
- Typed rejections for every failure, with payloads and no user-facing text.
- Frontend: a "Confirm enrollment" button on the timetable page (disabled when the timetable is empty or while submitting), a mutation hook, success and rejection feedback in React, and refreshed eligible courses afterwards.
- Seed capacities, including one course that is already full, so the rejection can be demoed.
- Unit tests for the Functional Core.

**Out** (each arrives with the ticket that needs it)

- Dropping a course, grades, auth, credit limits, waitlists.
- Showing seats left on the course cards (the eligible-courses response is unchanged). A full course is discovered when confirming.
- Showing already enrolled courses on the calendar.
- Sections (a course is enrolled in directly).
- Integration, concurrency and E2E tests: **deferred until the application is finished.** The atomic update is checked manually against Postgres for now.

## Rules

1. **Eligible:** every requested course must be eligible for the student, by the same rules as AULA-1 (not passed, not enrolled, prerequisites passed, semester not beyond the student's).
2. **No schedule conflict:** two meetings conflict when they are on the same day and `a.start < b.end && b.start < a.end`. Back-to-back is fine. Checked between the requested courses, and between each requested course and the student's currently enrolled courses.
3. **Seats:** each course needs a free seat. For each requested course, in ascending id order, inside one transaction: `UPDATE courses SET "EnrolledCount" = "EnrolledCount" + 1 WHERE "Id" = @id AND "EnrolledCount" < "MaxCapacity"`. If any update affects 0 rows, the whole transaction rolls back and nothing changes.
4. **All or nothing:** either every course is enrolled or none is.
5. **No double enrollment under races:** the write that records the enrollment is conditional (it only succeeds if the student isn't already enrolled in that course), and a failed condition rolls the transaction back, so two concurrent submissions can't consume two seats for one student.

Valid-state type (Functional Core): `ValidatedEnrollment`, an `internal` constructor that only `EnrollmentRules` can call. The handler only commits a `ValidatedEnrollment`.

## Data model changes (needs approval)

- `Course.MaxCapacity` (int) and `Course.EnrolledCount` (int).
- Check constraints: `MaxCapacity > 0`, `EnrolledCount >= 0`, `EnrolledCount <= MaxCapacity` (columns keep EF's PascalCase naming, like the rest of the schema).
- Invariant: `EnrolledCount` is never less than the number of `Enrolled` records for that course. It also counts students the demo doesn't model (EST201's 18 includes Ana), and the migration sets existing rows from their records.
- One migration (`AddCourseCapacity`).

## API contract

`POST /api/students/{studentId}/enrollments`, body `{ courseIds: [int] }`:

| Status | Code | Details |
| --- | --- | --- |
| `200` | n/a | `{ enrolled: [{ courseId, code }] }` |
| `404` | `StudentNotFound` | `{ studentId }` |
| `422` | `NoCoursesRequested` | none |
| `422` | `CourseNotFound` | `{ courseIds }` |
| `422` | `NotEligible` | `{ courseIds }` |
| `409` | `ScheduleConflict` | `{ conflicts: [{ courseId, otherCourseId, day, start, end }] }` |
| `409` | `CourseFull` | `{ courseIds }` |

Rejections are `RejectionResponse(nameof(Variant), typedRecord)`. Validation outcomes come from the Functional Core, so they are pattern-matched in the endpoint. `CourseFull` comes from the transactional step in the endpoint.

## Design notes

- **Slice:** `Features/ConfirmEnrollment/` with `EnrollmentRules.cs` (core: validate, detect conflicts), `ConfirmEnrollmentEndpoint.cs` (linear `Handle`: load, validate, pattern-match rejection, atomic commit) and the request and response records. The load uses `.AsNoTracking().Select(...)` into immutable inputs. The commit uses `ExecuteSqlInterpolatedAsync` for the capacity update inside a transaction.
- **No cross-slice dependency:** `ConfirmEnrollment` needs the eligibility rules, and slices share only `Shared/Domain`. So `EligibilityRules`, `StudentProfile`, `CourseCandidate`, `PassedCourse` and `EligibleCourse` move from `GetEligibleCourses` to `Shared/Domain` (pure code, no behavior change), and `TimeSlot` gains an `Overlaps` method that both sides use.
- **Frontend:** in `features/timetable/`, a `useConfirmEnrollment` hook wraps the generated mutation options. On success it clears the draft store, invalidates the eligible-courses query and reports success. On a rejection it keeps the draft and shows the reason: copy for each code is added to the shared catalog in `lib/errors.ts`, and details are parsed with a small hand-written Zod schema discriminated by `code`. Components only render.
- **Hey API:** regenerate the client after the endpoint exists. Never edit it by hand.

## Seed demo

Capacities (Ana's history is unchanged, so AULA-1 and AULA-2 still hold):

| Course | Capacity | Enrolled | Why |
| --- | --- | --- | --- |
| FIS101 | 30 | 12 | plenty of seats |
| BDD201 | 25 | 10 | plenty of seats |
| ALG201 | 20 | **20** | **full**: demo `CourseFull` |
| EST201 | 30 | 18 | includes Ana |
| every other course | 30 | 0 or 1 | not shown to Ana |

Demo: FIS101 + BDD201 confirm and succeed (back-to-back). FIS101 + ALG201 is rejected with `CourseFull`, and nothing is enrolled, not even FIS101.

## Acceptance criteria

1. **Given** FIS101 and BDD201 in the timetable, **when** I confirm, **then** I am enrolled in both, they disappear from my eligible courses, the draft is cleared, and each course's `EnrolledCount` went up by one.
2. **Given** a timetable containing ALG201 (full), **when** I confirm, **then** nothing is enrolled, I am told ALG201 is full, and my draft is kept.
3. **Given** a request whose courses overlap each other, **when** it is sent, **then** it is rejected with `ScheduleConflict` and the conflicting range.
4. **Given** a request overlapping a course I am already enrolled in, **then** it is rejected with `ScheduleConflict`.
5. **Given** a course that isn't eligible (already passed, prerequisite missing, a later semester), **then** `NotEligible` names it.
6. **Given** an unknown student, an empty list, or an unknown course id, **then** `StudentNotFound`, `NoCoursesRequested` or `CourseNotFound` respectively.
7. **Given** a course with one seat left and two concurrent requests, **then** exactly one succeeds and `EnrolledCount` never exceeds `MaxCapacity` (verified manually against Postgres now, automated with the integration suite later).
8. **Given** a failed capacity update on the second of two courses, **then** the first course's seat and enrollment are rolled back.
9. **Given** the confirm request is in flight, **then** the button is disabled, so a double click sends one request.
10. **Given** an empty timetable, **then** the Confirm button is disabled.

## Test plan (unit tests only)

- Backend (xUnit v3, DB-free), `EnrollmentRules`: valid batch, empty list, unknown course, each ineligibility reason, overlap inside the batch, overlap with an enrolled course, back-to-back allowed, several rejections at once (priority order is defined and tested), `ValidatedEnrollment` only constructible by the rules.
- Backend: `TimeSlot.Overlaps` (overlap, contained, identical, back-to-back, different days).
- Backend: the shared eligibility tests keep passing after the move.
- Frontend (Vitest): the rejection-details parser and copy for each code, and the draft clearing on success (store).
- Manual: `aspire start`, confirm FIS101 + BDD201, then restore the seed and try FIS101 + ALG201; check `courses.enrolled_count` in Postgres, and fire two parallel requests at a one-seat course.
- Integration and E2E tests are deferred until the application is finished.

## Needs approval when we implement

- The migration and the new PostgreSQL check constraints (ask-first).
- Re-seeding the dev database (the seed gains capacities).
- No new packages are expected.

## Proposed decisions (veto any)

- **Seats left on cards:** not shown now; the eligible-courses contract stays as is.
- **Enrolled courses on the calendar:** not shown; the server enforces the conflict and the frontend only reports it.

## Decisions

1. **Reusing eligibility:** the eligibility core moves to `Shared/Domain`; both slices use the one copy.
2. **Retaking a failed course:** the existing record is updated to `Enrolled`; the earlier failure is not kept.
3. **Demo seed:** ALG201 is full.
4. **Rejection details in the frontend:** hand-written Zod schemas per code, discriminated by `code`.
