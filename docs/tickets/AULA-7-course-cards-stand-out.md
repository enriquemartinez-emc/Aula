# AULA-7: Make the course cards stand out

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | S |
| **Slice** | frontend `timetable` feature, styling and card layout only |
| **Depends on** | AULA-6 |

## Why this ticket

The course cards blend into the screen: in light mode cards and page are both white, the five course colours are all the same violet, and the code is more prominent than the name.

## Scope

**In**

1. The course list has its own surface (grey in light mode, page background in dark) with raised cards.
2. Six clearly different course hues (none red, which means "blocked"). A card's course code is tinted in the colour its calendar blocks use (a coloured edge stripe was tried and rejected in review).
3. The course name leads; code and credits sit below in small text.
4. The whole card is the drag handle and lifts on hover. On touch screens dragging starts from the grip, so the list still scrolls.
5. Seats appear only when they matter: a badge for 5 or fewer left, or "Full". Full courses are faded. This replaces AULA-4's always-visible seat count.

**Out**

- Behaviour changes (enrolling, previews, availability rules), backend changes.

## Acceptance criteria

1. Cards are visibly separate from their background in light and dark themes.
2. A course's code tag and calendar blocks share a colour, and courses with consecutive ids differ.
3. A card can be dragged from anywhere with a mouse or keyboard; keys pressed on a section chip don't start a drag.
4. Frontend typecheck, lint, unit tests and build pass.
