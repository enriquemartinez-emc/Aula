# AULA-5: Enroll on drop, chevron sidebar menu, user section with theme switcher

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | M (frontend only; no backend, API or migration change) |
| **Slice** | frontend `timetable` feature simplified; app shell sidebar |
| **Depends on** | AULA-4 (built on its branch, not merged yet) |

## Why this ticket

Polish requested after reviewing AULA-4:

1. Building a draft and pressing Confirm is an extra step. The student should be enrolled as soon as they drop a course on the timeslot they want.
2. The sidebar group should use the chevron pattern of shadcn `sidebar-07`.
3. The sidebar needs a user section at the bottom; for now it holds a theme switcher.

## Decisions already made

1. **Only dropping enrolls.** Dropping a course on one of its section outlines on the calendar enrolls the student in that section immediately, through the existing `POST .../enrollments` with one selection. Clicking a section chip does **not** enroll: it only previews the section on the calendar (same as hover).
2. **Enrolled stays locked.** Enrolled courses are read-only on the calendar. Changing section or unenrolling is out of scope (it needs new backend slices) and is a later ticket.
3. **Theme** uses the `next-themes` package (approved), as `shadcn` does for dark mode.
4. Because enrollment is now the immediate result of a drop, enrolled courses are drawn in their course colour on the calendar instead of grey, so the drop visibly "lands". This is a change from the AULA-4 wording ("greyed"); easy to revert.

## Scope

**In**

- Remove the draft: no selection store, no placed-course state, no pinned summary footer, no Confirm button, no remove (×) on calendar blocks.
- Drop on an available section outline calls the enrollment endpoint; a toast reports success or the typed rejection; the course list and calendar refresh from the server. Sections that overlap an enrolled course or whose course is full are not droppable (unchanged from AULA-4's availability rules, minus the "selected" state).
- While an enrollment request is in flight, further drops are ignored.
- On any rejection the eligible-courses data is refetched, so a stale list (a course that just filled up) corrects itself.
- Sidebar group: icon, title and a right chevron that rotates when open (as `sidebar-07`); collapsed (icon) mode keeps one icon per page.
- Sidebar footer: user menu (avatar initials, student name and semester, from the existing eligible-courses query) with a Light / Dark / System choice. Theme persists in `localStorage` and follows the OS in System.
- Sonner follows the chosen theme.

**Out**

- Unenroll, change section, or any backend change.
- Real authentication or profile pages (the user section is a placeholder for them).
- Integration or E2E tests (deferred).

## Acceptance criteria

1. Dropping a course on an available section enrolls the student in that section with no further step; the course leaves the list and appears on the calendar.
2. Clicking a section chip never enrolls.
3. A rejected enrollment (full, overlap, not eligible) shows an error toast and leaves the data consistent after the refetch.
4. The sidebar group shows a chevron that rotates when it opens; the icon-only sidebar still shows one icon per page.
5. The sidebar footer shows the student and a working Light / Dark / System switcher that survives a reload.
6. Frontend typecheck, lint, unit tests and build pass.
