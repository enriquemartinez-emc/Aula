# AULA-8: A student drops a course, or moves it to another section

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | M |
| **Slice** | new `DropCourse`, `ChangeSection`; fixes `ConfirmEnrollment`; frontend `timetable` |
| **Depends on** | AULA-7 (merged) |

## Why this ticket

Dropping a card on the calendar enrolls instantly, and there is no way to undo it. A wrong drop leaves the student in that section for good.

## User story

As a student, I drag a course I'm enrolled in to its other section, or remove it from my timetable.

## Decisions already made

1. **Dropping a course asks for confirmation.** It gives up a seat that someone else can take, so the student may not get it back.
2. **Changing section is immediate**, with a toast. It costs no seat (seats are per course), so it can be undone by dragging back. A full course can still change section.
3. **A dropped retake goes back to `Failed`.** Enrolling in a failed course overwrites that record today, so deleting it on drop would erase the history. A new column on the record remembers it (**migration**).
4. Dropping is always allowed. There is no enrollment deadline in this model.

## Scope

**In**

- `DELETE /api/me/enrollments/{courseId}` → `204`. The record change and the seat release happen in one transaction, and a repeated or concurrent drop releases one seat only.
- `PUT /api/me/enrollments/{courseId}` `{sectionId}` → `204`. The new section must not overlap the student's **other** enrolled courses. Choosing the current section succeeds and changes nothing.
- `GET /api/me/eligible-courses`: each enrolled course also lists all its sections, so the calendar can show where it can move.
- **Fix in enrollment:** two requests sent at once by one student (two tabs) can both pass the overlap check and leave an overlapping timetable. `ConfirmEnrollment`, `DropCourse` and `ChangeSection` lock the student's row first, so one student's writes run one at a time.
- The overlap rule moves to `Shared/Domain`, so both slices that need it use the same one.
- Frontend: an enrolled block can be dragged (mouse, touch, keyboard) onto its other sections, shown as outlines like new courses; a × on the block drops it after a confirmation dialog (ui-sdk).

**Rejections**

| Status | Code | When |
|---|---|---|
| 404 | `NotEnrolled` | The student isn't enrolled in that course |
| 422 | `SectionNotFound` | The section doesn't belong to the course |
| 409 | `ScheduleConflict` | The new section overlaps another enrolled course |

**Out**

- Enrollment deadlines, waiting lists, swapping two courses at once.
- Integration and concurrency tests (deferred), so the locking is checked by review only.

## Acceptance criteria

1. A dropped course leaves the calendar, returns to the list, and its seat count goes up by one.
2. Dropping a retaken course leaves it recorded as failed.
3. A course can move between sections; a move that would overlap is shown as blocked and rejected by the API.
4. Cancelling the confirmation drops nothing.
5. Unit tests cover the drop and change rules; backend and frontend tests, typecheck, lint and build pass.
