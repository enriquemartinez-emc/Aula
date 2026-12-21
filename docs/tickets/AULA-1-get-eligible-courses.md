# AULA-1: Student sees only the courses unlocked for them

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED (on `feat/aula-1-get-eligible-courses`, not merged) |
| **Size** | S (about half a day) |
| **Slice** | `GetEligibleCourses` |
| **Blocks** | AULA-2 (weekly calendar), AULA-3 (ConfirmEnrollment) |

## Why this ticket first

It is the product's defining feature ("students view only courses unlocked by their academic history") and the smallest slice that forces every layer to exist once: Postgres in Aspire, the EF Core model and migration, seed data, a Functional Core, a typed rejection, the generated client, and a first real screen. It is read-only, so there is no concurrency risk, and every later ticket reuses what it builds.

## User story

As a student, I open Aula and see only the courses I am allowed to take, so I never waste time on courses I can't enroll in.

## Scope

**In**

- Postgres wired into the Aspire AppHost, `AppDbContext`, first migration, and dev-only seed data (below).
- `GET /api/students/{studentId}/eligible-courses`.
- Eligibility as a Functional Core with unit tests.
- Scalar UI at `/scalar` in Development.
- Each course carries its weekly schedule (day plus start and end time), modeled with the shared `TimeSlot` primitive.
- One React screen for the single seeded student: eligible courses grouped by semester, each showing its weekly schedule, with loading, empty and error states.

**Out** (deliberately, each arrives with the ticket that needs it)

- Sections (a course is enrolled in directly, no section layer).
- Seat capacity and enrolled counts: AULA-3 (ConfirmEnrollment).
- The calendar grid, drag and drop, and schedule conflict detection: AULA-2. This ticket only provides each course's weekly schedule so AULA-2 has it.
- Enrolling or dropping, auth, grade entry, a student picker.

## Domain rules (proposed)

A course is **eligible** for a student when all of these hold:

1. The student has not already **passed** it.
2. The student is not **currently enrolled** in it.
3. Every prerequisite course has been **passed** (all-of; no alternatives or co-requisites).
4. `course.Semester <= student.CurrentSemester` (their semester or earlier, so retakes work).

A failed course is not passed: it can be retaken, and it still blocks anything that depends on it.

Valid-state types (Functional Core): `PassedCourse`, `EligibleCourse`. `EligibleCourse` has an `internal` constructor, so only `EligibilityRules` can create one.

## Data model

- `Student`: `Id`, `Name`, `CurrentSemester`.
- `Course`: `Id`, `Code`, `Name`, `Credits`, `Semester`.
- `CourseMeeting`: `CourseId`, `Day` (`DayOfWeek`), `Start`, `End` (`TimeOnly`). A course has one or more meetings per week.
- `CoursePrerequisite`: `CourseId`, `PrerequisiteCourseId`.
- `CourseRecord`: `StudentId`, `CourseId`, `Status` (`Passed`, `Failed`, `Enrolled`).

## Seed data

| Semester | Code | Course | Prerequisites | Weekly schedule |
| --- | --- | --- | --- | --- |
| 1 | MAT101 | Calculus I | none | Mon, Wed 08:00-10:00 |
| 1 | PRG101 | Programming I | none | Tue, Thu 08:00-10:00 |
| 1 | ING101 | Academic English | none | Fri 08:00-10:00 |
| 2 | MAT102 | Calculus II | MAT101 | Mon, Wed 10:00-12:00 |
| 2 | PRG102 | Programming II | PRG101 | Tue, Thu 10:00-12:00 |
| 2 | FIS101 | Physics I | MAT101 | Mon, Wed 14:00-16:00 |
| 3 | EST201 | Statistics | MAT102 | Tue, Thu 14:00-16:00 |
| 3 | BDD201 | Databases | PRG102 | Mon, Wed 16:00-18:00 |
| 3 | ALG201 | Algorithms | PRG102, MAT102 | Tue 16:00-18:00, Wed 17:00-19:00 |
| 3 | FIS201 | Physics II | FIS101 | Fri 10:00-12:00, Fri 14:00-16:00 |
| 4 | WEB301 | Web Development | PRG102 | Thu 18:00-20:00 |
| 4 | SOF301 | Software Engineering | ALG201, BDD201 | Fri 16:00-18:00 |

The schedules are chosen so AULA-2 can demo conflicts with Ana's eligible courses: BDD201 and ALG201 overlap on Wednesday 17:00-18:00, and FIS101 ends at 16:00 exactly when BDD201 starts (back-to-back, not a conflict). This ticket does not detect conflicts.

One student, **Ana**, in semester 3: passed MAT101, PRG101, ING101, MAT102, PRG102; **failed** FIS101; **enrolled** in EST201 (Id `1`; the screen uses this id until there is auth).

Her single history exercises every rule:

| Course | Result | Reason |
| --- | --- | --- |
| FIS101 | **eligible** | failed, so it can be retaken |
| BDD201 | **eligible** | PRG102 passed, semester 3 |
| ALG201 | **eligible** | PRG102 and MAT102 passed, semester 3 |
| MAT101, PRG101, ING101, MAT102, PRG102 | excluded | already passed |
| EST201 | excluded | currently enrolled |
| FIS201 | excluded | prerequisite FIS101 not passed (failed) |
| WEB301 | excluded | semester 4 is beyond semester 3 (prerequisite is met) |
| SOF301 | excluded | semester 4 and prerequisites unmet |

## API contract

`GET /api/students/{studentId}/eligible-courses`:

- `200`: `{ student: { id, name, currentSemester }, courses: [{ id, code, name, credits, semester, prerequisites: [code], meetings: [{ day, start, end }] }] }`. `day` is serialized as a string (`"Monday"`), and `start` and `end` as `TimeOnly` (`"14:00:00"`).
- `404`: `RejectionResponse("StudentNotFound", StudentNotFound(studentId))`

The Functional Core returns a closed outcome (`Eligible` list or `StudentNotFound`). The endpoint pattern-matches it into `TypedResults`. No user-facing text comes from the backend.

## Implementation notes

- Backend: `Features/GetEligibleCourses/` (`EligibilityRules.cs`, `GetEligibleCoursesEndpoint.cs`). `Shared/Domain/TimeSlot` (`Day`, `Start`, `End`) is the one shared primitive. It enforces `Start < End` so an invalid slot can't be constructed. `Shared/Persistence/` holds `AppDbContext`, entities, configuration, migration and seeder.
- The endpoint reads with `.AsNoTracking().Select(...)` straight into immutable inputs for `EligibilityRules`. No EF entity crosses into the core.
- AppHost: `AddPostgres` plus `AddDatabase`, with the API using `WithReference` and `WaitFor`. In Development only, the API applies migrations and seeds on startup.
- Frontend: `features/eligible-courses/` with pure `groupBySemester` and `formatMeetings` helpers (for example "Mon, Wed 14:00-16:00") and shadcn `Card` and `Badge`. It uses only generated query options. All copy lives in React.
- Run `npm --prefix frontend run openapi-ts` once the API is up, and commit the generated client.

## Acceptance criteria

1. **Given** Ana, **when** her eligible courses are requested, **then** exactly FIS101, BDD201 and ALG201 are returned.
2. **Given** Ana, **then** no passed course, no enrolled course (EST201), no course with an unpassed prerequisite (FIS201) and no course above her semester (WEB301, SOF301) is returned.
3. **Given** an unknown student id, **then** the response is `404` with code `StudentNotFound`.
4. **Given** the app runs with `aspire run` on a clean database, **then** migrations and seed apply and the screen shows Ana's three courses with no manual steps.
5. **Given** Ana's eligible courses, **then** each carries its weekly meetings exactly as seeded (for example ALG201: Tuesday 16:00-18:00 and Wednesday 17:00-19:00).
6. **Given** the screen, **then** courses are grouped by semester and each shows its code, name, credits, prerequisite codes and weekly schedule.
7. **Given** a `TimeSlot` whose start is not before its end, **then** it cannot be constructed.
8. **Given** the request fails, **then** the screen shows an error with a retry. **Given** no eligible courses, **then** it shows an empty state.

## Test plan (unit tests only)

- Backend (xUnit v3, DB-free): `EligibilityRules`, one test per rule built from small hand-made inputs, plus Ana's seeded history as an end-to-end example for the core. Cases the seed doesn't cover (empty history, all-passed, multiple unmet prerequisites) are tested with hand-made inputs.
- Backend: `TimeSlot` validity (start before end; equal and reversed rejected).
- Frontend (Vitest): `groupBySemester` and `formatMeetings`.
- Manual: `aspire run`, then check the screen and Scalar.
- Integration and E2E tests are **deferred until the application is finished**.

## Needs approval when we implement

- Creating the first EF migration (the "PostgreSQL migrations" ask-first rule).
- No new packages are expected. All were installed in the scaffold.

## Decisions

1. **Semester rule:** `course.Semester <= student.CurrentSemester`. No look-ahead into future semesters.
2. **Prerequisites:** all-of is enough.
3. **Ticket location:** `docs/tickets/AULA-<n>-<slug>.md`.
