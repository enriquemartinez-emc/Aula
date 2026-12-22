# AULA-2: Student builds a conflict-free weekly timetable

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | M (about one day, frontend only) |
| **Slice** | none on the backend; frontend feature `timetable` |
| **Depends on** | AULA-1 (eligible courses with weekly meetings) |
| **Blocks** | AULA-3 (ConfirmEnrollment) |

## Why this ticket next

It is the second half of the product's pitch ("drag and drop them onto an interactive weekly calendar to build a conflict-free timetable"), and it needs no new backend: AULA-1 already returns each course's weekly meetings. It is also the most visible screen in a portfolio demo. Enrollment (AULA-3) then only has to submit the timetable this ticket produces.

## User story

As a student, I drag the courses I'm eligible for onto a weekly calendar and see them laid out by day and time, so I can build a timetable with no overlapping classes before I enroll.

## Scope

**In**

- A weekly calendar grid (Monday to Friday, hourly rows) beside the eligible-course list.
- Dragging a course card onto the calendar adds **all of that course's weekly meetings** (a course's times are fixed, so the drop position does not choose a time).
- While dragging over the calendar, a preview of the course's blocks appears on the grid: normal if it fits, marked as a conflict if it overlaps something already placed.
- A course that conflicts cannot be added. The student sees which course it overlaps with, and when.
- Removing a course from the timetable.
- A keyboard and click alternative to dragging: an "Add to timetable" button on each card (accessibility, and the only path on devices where drag is awkward).
- Courses already in the timetable are marked "In your timetable" in the list and can't be added twice.
- Pure, unit-tested conflict and layout logic.

**Out** (each arrives with the ticket that needs it)

- Submitting or saving the timetable, and seat limits: AULA-3. Reloading the page clears the draft.
- Server-side conflict validation: AULA-3 must re-check, because the client can't be trusted.
- Dropping a course on a specific day or time, resizing blocks, courses with several alternative sections.
- Weekend meetings, printing or exporting the timetable.
- Any backend change.

## Rules

1. Two meetings **conflict** when they are on the same day and the time ranges overlap strictly: `a.start < b.end && b.start < a.end`. Back-to-back (one ends exactly when the other starts) is **not** a conflict.
2. A course conflicts with the timetable when **any** of its meetings conflicts with **any** placed meeting.
3. A course already in the timetable can't be added again.

## Design notes

- **Structure (per AGENTS.md):** `features/timetable/` with `ui/` (components only render), `hooks/` (the Zustand store, a `useTimetable` hook exposing add, remove and conflict info, and the drag-and-drop wiring) and `lib/` (pure helpers). Components never touch the store internals or the client.
- **State:** a small Zustand store holds only the ids of the courses in the draft timetable (client-only UI state shared by the list and the calendar). Course data stays in TanStack Query, read through the existing eligible-courses hook, and is never copied into the store.
- **Pure helpers** in `features/timetable/lib/` (no React): `meetingsOverlap`, `findConflicts(course, timetableCourses)`, and block geometry (`blockPosition(start, end, gridStart, gridEnd)` returning top and height as percentages), plus the calendar's hour range derived from the courses' meetings.
- **Drag and drop:** `@dnd-kit/core` with a pointer sensor (small activation distance, so clicking a card still works) and a keyboard sensor. The calendar is the single drop target.
- **Layout:** the page gets a new nav entry (`app/layout/navigation.ts`) and route. The existing `CourseCard` becomes draggable and gains the "Add" button and the "In your timetable" state. The calendar renders each meeting as a positioned block showing code and name.
- **Copy:** every message ("overlaps with ALG201 on Wed 17:00–18:00") is written in React.
- **Hey API and API:** unchanged. No new packages are expected (`@dnd-kit/core` and `zustand` are already installed).

## Seed demo

Ana's eligible courses already include a deliberate overlap, so the ticket can be demoed without new data:

- FIS101 (Mon, Wed 14:00-16:00) and BDD201 (Mon, Wed 16:00-18:00) can both be added (back-to-back, no conflict).
- ALG201 (Tue 16:00-18:00, Wed 17:00-19:00) conflicts with BDD201 on Wednesday 17:00-18:00, so it is rejected once BDD201 is placed.

## Acceptance criteria

1. **Given** the calendar is empty, **when** I drag FIS101 onto it (or press its "Add" button), **then** blocks appear on Monday and Wednesday 14:00-16:00.
2. **Given** FIS101 and BDD201 are in the timetable, **then** both are shown with no conflict (back-to-back is allowed).
3. **Given** BDD201 is in the timetable, **when** I try to add ALG201, **then** it is not added and I am told it overlaps with BDD201 on Wednesday 17:00-18:00.
4. **Given** I am dragging a course over the calendar, **then** a preview of its blocks is shown, and it is marked as a conflict when it would overlap.
5. **Given** a course is in the timetable, **when** I remove it, **then** its blocks disappear and it can be added again.
6. **Given** a course is in the timetable, **then** its card shows "In your timetable" and can't be added twice.
7. **Given** a course with meetings at several times (ALG201), **when** it is added, **then** every meeting is placed.
8. **Given** only a keyboard, **then** I can add and remove courses (focusable buttons and the dnd-kit keyboard sensor).
9. **Given** I reload the page, **then** the timetable is empty again (nothing is persisted yet).

## Test plan (unit tests only)

- Vitest, no DOM:
  - `meetingsOverlap`: overlapping, contained, identical, back-to-back (false), different days (false), reversed argument order.
  - `findConflicts`: no conflict, conflict on one meeting of a multi-meeting course, conflict with the second of several placed courses, several conflicts returned, empty timetable.
  - `blockPosition`: top and height for blocks at the start, middle and end of the grid.
  - Calendar hour range derived from meetings (including a single meeting and empty input).
  - The timetable store: add, remove, add twice is a no-op.
- Manual: `aspire start` and drag in the browser (a manual check, not an E2E suite).
- Component, integration and E2E tests are deferred until the application is finished.

## Needs approval when we implement

- Nothing: no packages, migrations or auth changes are expected.

## Decisions

1. **Conflicts:** the add is blocked and the student is told which course it overlaps and when.
2. **Calendar range:** derived from the eligible courses' meetings, rounded out to whole hours (14:00-19:00 for the seed; the 08:00-20:00 in the draft was a guess).
3. **Drop preview:** kept. Blocks are previewed while dragging and marked as a conflict when they would overlap.
4. **Layout:** the grouped-by-semester course list on the left, the calendar on the right.
