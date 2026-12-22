# AULA-11: An admin records grades

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | L |
| **Slice** | new `Admin` area; role in the session; frontend `admin` feature |
| **Depends on** | AULA-10 |

## Why this ticket

Eligibility depends on what a student has passed, but nothing in the app can change that. A student enrolls and
then stays enrolled forever, so prerequisites never unlock anything.

## User story

As an admin, I record whether a student passed or failed each course they are enrolled in, and move them to
their next semester, so they can enroll in what comes next.

## Proposed decisions

1. **Admins are their own accounts**, in a new `Admins` table (**migration**). An admin is not a student with a
   flag, so no student field is ever meaningless.
2. **The session carries a role** (**auth rules change**). `/api/me` requires a student and `/api/admin`
   requires an admin; the wrong role gets 403. Today `/api/me` only requires a session, so without this an
   admin would act as the student with the same id. Existing sessions have to sign in again.
3. **A grade is Passed or Failed**, the statuses that already exist. No scores or averages.
4. **Grading ends the enrollment:** the record becomes Passed or Failed and the seat is released, in one
   transaction that locks the student first, as dropping does.
5. **Grades are final.** The screen asks for confirmation. Correcting one is left out, because undoing a pass
   could invalidate later enrollments.
6. **The admin sets the student's current semester.** Without this, semester 4 courses can never be reached.
7. **Demo data:** an admin, `admin@aula.test`, with the same public demo password, and 39 students besides
   Ana, so the list has pages. The admin is also added to a database that was seeded before.

## Scope

**In**

- `GET /api/admin/students?search&page&toGrade`: one page of 20 students by name, with their semester and how
  many courses are waiting for a grade. Search matches name or email. `toGrade` keeps those with something to
  grade.
- `GET /api/admin/students/{studentId}`: one student with their semester and enrolled courses.
- `PUT /api/admin/students/{studentId}/grades/{courseId}` `{result}` → `204`.
- `PUT /api/admin/students/{studentId}/semester` `{semester}` → `204`.
- `GET /api/auth/me` also returns `role`; `currentSemester` is null for an admin.
- Frontend: an admin lands on a Students table (ui-sdk) and doesn't see the timetable; a student never sees
  the admin screens. Each row opens the student, where grades and the semester are recorded. Search, filter
  and page are kept in the URL.
- Unit tests for the grading and semester rules; integration tests for the role checks and the seat release.
- The current-user slice is renamed `GetCurrentUser`, since it now answers for admins too.
- The API refuses enum values sent as numbers, so an unknown grade can't be stored.
- The "page not found" button leads to `/`; it pointed to a screen that no longer exists.

**Rejections**

| Status | Code | When |
|---|---|---|
| 403 | `Forbidden` | Signed in with the wrong role |
| 404 | `StudentNotFound` | No such student |
| 404 | `NotEnrolled` | The student isn't enrolled in that course |
| 422 | `InvalidSemester` | Below 1, above the last semester in the catalog, or lower than the current one |

**Out**

- Creating or editing students, courses or sections (courses are AULA-12).
- Scores, grade corrections, transcripts, audit history.
- Grading a whole course at once (a course roster belongs with AULA-12).
- Managing admin accounts.

## Acceptance criteria

1. Ana retakes `FIS101`, an admin passes her, and she can then enroll in `FIS201`.
2. A failed course can be enrolled in again.
3. Grading releases exactly one seat, even if the student drops the course at the same moment.
4. After moving Ana to semester 4, she sees the semester 4 courses whose prerequisites she has passed.
5. A student gets 403 on every admin route, and an admin gets 403 on every `/api/me` route.
6. The students list stays one page long however many students there are, and going back from a student
   keeps the search and page.
7. Backend unit and integration tests, frontend tests, typecheck, lint, build and CI pass.
