# AULA-4: Student picks a section for each course, on one compact enrollment screen

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | L (about two days: model and migration, API, frontend rework) |
| **Slice** | changes `GetEligibleCourses` and `ConfirmEnrollment`; frontend `timetable` feature rewritten, `eligible-courses` feature deleted |
| **Depends on** | AULA-1, AULA-2, AULA-3 (AULA-3 is not merged yet; this builds on its branch) |

## Why this ticket

Review of the AULA-2 and AULA-3 screens found four problems:

1. The drop position of a dragged course means nothing when a course has one fixed schedule, so dragging is a gesture without a purpose. The point of dragging is to **choose between timeslots**.
2. The Eligible courses page repeats the course list the timetable already shows.
3. Result alerts above the calendar push it down every time they appear.
4. Course cards are about 150px tall, so only four or five courses fit on screen.

## User story

As a student, I see my eligible courses in a compact list next to a weekly calendar. Each course is offered in two sections (two different weekly timeslots). I drag a course onto the calendar and drop it on the section I want, or pick a section with a click. The screen tells me what clashes or is full before I try, and I confirm everything at once.

## Decisions already made (from the review)

1. The standalone Eligible courses page is **deleted**; the timetable is the single enrollment screen and the root route.
2. Dragging chooses the **section**: each course has **two sections** in the seed (the model allows one or more).
3. Results of confirming are shown as **toasts** (shadcn Sonner). The only new package is `sonner`.

## Scope

**In**

- **Sections (backend).** A course has one or more sections, each with its own weekly meetings. **Seats stay per course** and are shared by its sections (the AULA-3 columns and atomic update are unchanged).
- A student's enrollment records **which section** they are in.
- `GET .../eligible-courses` returns each course's sections with their meetings, the course's `seatsLeft`, and a read-only list of the courses the student is already enrolled in (with their section's meetings).
- `POST .../enrollments` takes one chosen section per course.
- Server re-validation stays complete: conflicts are now computed between the **chosen sections** and the student's currently enrolled sections.
- **Timetable screen (frontend), rewritten:**
  - Two panes that fill the screen, with no page scroll: a fixed-width list on the left (scrolls inside itself) and the calendar on the right.
  - The list is dense: one entry per course (about 64px) with its code, name, credits and a **chip per section** (for example "A · Mon, Wed 14:00-16:00").
  - Picking a section: click its chip, or drag the course (by its row) onto the calendar. While dragging, the calendar shows each section as a ghost block set. Dropping on a ghost chooses that section.
  - A section that would **overlap** the timetable or an enrolled course, or whose course is **full**, is shown disabled with its reason on the chip and its tooltip ("Overlaps BDD201 · Wed 17:00-18:00", "Full"). Nothing needs an error alert.
  - Courses the student is already enrolled in appear greyed on the calendar, read-only.
  - Hovering or focusing a chip previews its blocks on the calendar.
  - A course in the timetable shows its chosen chip filled; clicking it again removes the course. The calendar block also has a remove button.
  - Each course gets its own colour on the calendar.
  - A footer pinned under the list: "3 courses · 14 credits" and **Confirm enrollment**.
  - Toasts for the results of confirming. No alerts above the calendar and no page header paragraph. The student's name and semester sit at the top of the list pane.
- The sidebar already collapses to icons (done, separate commit).

**Out**

- Waitlists, dropping a course, auth, credit limits.
- Creating or editing sections (they come from the seed).
- Integration, concurrency and E2E tests, and automated browser checks: deferred until the app is finished. **You check the screens yourself.**

## Rules

1. A course has at least one section. A student enrolls in **exactly one section per course**.
2. Two meetings conflict when on the same day with `a.start < b.end && b.start < a.end`. Back-to-back is fine. Checked between the chosen sections, and against the student's enrolled sections.
3. Seats are unchanged from AULA-3: one seat per course, taken with the atomic `UPDATE "Courses" ... WHERE "EnrolledCount" < "MaxCapacity"`, ascending by course id, all or nothing.
4. Eligibility rules are unchanged and apply to the course.
5. A failed course retaken is recorded as before (the record becomes `Enrolled`), now with its section.

## Data model changes (needs approval)

- New `CourseSection`: `Id`, `CourseId`.
- `CourseMeeting` belongs to a section (`SectionId` replaces `CourseId`).
- `CourseRecord` gets a nullable `SectionId` (set while `Enrolled`, null for `Passed` and `Failed`), with a check that an `Enrolled` record has one.
- `Course.MaxCapacity` and `EnrolledCount` are **kept**.
- One migration (`AddCourseSections`) that also converts existing rows: each course becomes one section carrying its meetings, and each enrolled record points to its course's section.

## API contract

`GET /api/students/{studentId}/eligible-courses` -> `200`:
`{ student, courses: [{ id, code, name, credits, semester, prerequisites, seatsLeft, sections: [{ id, meetings: [{ day, start, end }] }] }], enrolled: [{ courseId, code, name, sectionId, meetings: [{ day, start, end }] }] }`. The course-level `meetings` field is removed.

`POST /api/students/{studentId}/enrollments`, body `{ selections: [{ courseId, sectionId }] }` -> `200 { enrolled: [{ courseId, code, sectionId }] }`, or:

| Status | Code | Details |
| --- | --- | --- |
| `404` | `StudentNotFound` | `{ studentId }` |
| `422` | `NoCoursesRequested` | none |
| `422` | `CourseNotFound` | `{ courseIds }` |
| `422` | `SectionNotFound` | `{ selections }`: the section doesn't exist or belongs to another course |
| `422` | `DuplicateCourse` | `{ courseIds }`: a course chosen twice |
| `422` | `NotEligible` | `{ courseIds }` |
| `409` | `ScheduleConflict` | `{ conflicts: [{ courseId, otherCourseId, day, start, end }] }` |
| `409` | `CourseFull` | `{ courseIds }` (unchanged) |

## Seed

Every course gets two sections: A is today's schedule, B is an alternative. Capacities stay per course (AULA-3). Ana's three eligible courses are designed so the screen demonstrates the choice:

| Course | Section A | Section B | Seats (max / enrolled) |
| --- | --- | --- | --- |
| FIS101 | Mon, Wed 14:00-16:00 | Tue, Thu 12:00-14:00 | 30 / 12 |
| BDD201 | Mon, Wed 16:00-18:00 | Tue, Thu 10:00-12:00 | 25 / 10 |
| ALG201 | Tue 16:00-18:00 + Wed 17:00-19:00 | Mon 10:00-12:00 + Fri 14:00-16:00 | 20 / **20 (full)** |

Demo: BDD201 A overlaps ALG201 A (Wed 17:00-18:00). ALG201 is full, so both its sections are disabled and confirming it is blocked up front. EST201 (enrolled by Ana) is greyed on Tue, Thu 14:00-16:00 and is back-to-back with FIS101 B. Other courses get two sections with unremarkable times.

## Design notes

- **Backend:** `Shared/Domain` gets a `Section` notion in `CourseCandidate` (a course carries its sections; each has meetings and seats left). `EnrollmentRules` validates `selections` and conflicts between chosen sections and enrolled ones. The shell keeps the linear `Handle`.
- **Frontend feature:** `features/timetable/` is rewritten around `(courseId, sectionId)` selections. The Zustand store holds only that map of ids. `ui/` renders the list, chips, calendar and footer; `hooks/` holds the selection, drag-and-drop and confirm logic; `lib/` holds pure helpers (conflicts, seat state, layout, one colour per course), all unit-tested.
- **Deleted:** `features/eligible-courses/` and its nav entry. The shared `useEligibleCourses` hook, `groupBySemester` and `formatMeetings` stay where they are used.
- **Feedback:** disabled chips carry the reason, so most mistakes never happen. Server-side rejections (a race lost, a full course) become toasts with the reason from the shared error catalog and the typed details.
- **Regenerate the Hey API client** after the backend changes.

## Acceptance criteria

1. **Given** the screen, **then** it fills the viewport with two panes and the page itself doesn't scroll; the course list scrolls inside its pane and the Confirm footer stays visible.
2. **Given** Ana, **then** each of FIS101, BDD201 and ALG201 shows two section chips with their schedules, and both of ALG201's chips are marked full.
3. **Given** a section chip, **when** I click it, **then** the course is added in that section and its blocks appear on the calendar.
4. **Given** a course row, **when** I drag it over the calendar, **then** each of its sections shows as a ghost block set, and dropping on one chooses that section.
5. **Given** FIS101 A is in the timetable, **then** a section that overlaps it is shown disabled with "Overlaps FIS101" and the time, while the course's other section can be chosen.
6. **Given** a chosen section, **when** I click its chip again (or the block's remove button), **then** the course is removed.
7. **Given** a keyboard only, **then** I can pick and remove sections with the chips, and confirm.
8. **Given** confirming succeeds, **then** a toast says so, the draft clears, the enrolled courses leave the list and appear greyed on the calendar, and each course's `EnrolledCount` went up by one.
9. **Given** a course that filled between loading and confirming, **then** the server rejects with `CourseFull`, nothing is enrolled, the draft is kept, and a toast names it.
10. **Given** the server rejects for any reason, **then** the message appears as a toast and no space above the calendar is used.
11. **Given** the old Eligible courses page, **then** it no longer exists, `/` opens the timetable, and the sidebar has one page.
12. **Given** a course chosen twice, a section of another course, or an unknown section, **then** the API answers `DuplicateCourse` or `SectionNotFound`.

## Test plan (unit tests only)

- Backend (xUnit v3, DB-free): `EnrollmentRules` with selections (valid, duplicate course, wrong-course section, unknown section, each ineligibility, overlap between chosen sections, overlap with an enrolled section, back-to-back), the eligibility core unchanged, and Ana's seeded demo (BDD201 A with ALG201 A conflicts; with ALG201 B it validates).
- Frontend (Vitest): section availability (`available`, `selected`, `blocked-by-overlap`, `full`), conflict reasons, the selection store, the calendar layout with sections, the colour assignment, the new rejection parser.
- No browser or end-to-end checks from me: you review the screens.

## Needs approval when we implement

- The migration (new sections table, meetings and enrollment records point to a section) and re-seeding the dev database (ask-first): approved.
- The `sonner` npm package: approved.
- No other packages. `@dnd-kit/core` stays.

## Decisions

1. **Enrolled courses on the calendar:** shown greyed and read-only, and conflicts with them are visible while planning.
2. **Seats:** `seatsLeft` comes per course, and a full course is disabled up front. The server still decides at confirm time.
3. **Seat model:** seats stay per course, shared by the sections.
