import * as z from 'zod';

const sectionDrop = z.object({ courseId: z.number(), sectionId: z.number() });

/** What a calendar ghost block attaches to its drop target. */
export type SectionDrop = z.infer<typeof sectionDrop>;

const dragSource = z.object({
  kind: z.enum(['new', 'enrolled']),
  courseId: z.number(),
});

/** What is being dragged: a course card to enroll in, or an enrolled block to move. */
export type DragSource = z.infer<typeof dragSource>;

export function parseDragSource(data: unknown): DragSource | undefined {
  const parsed = dragSource.safeParse(data);
  return parsed.success ? parsed.data : undefined;
}

/** dnd-kit hands droppable data back untyped: accept only what a ghost block attached. */
export function parseSectionDrop(data: unknown): SectionDrop | undefined {
  const parsed = sectionDrop.safeParse(data);
  return parsed.success ? parsed.data : undefined;
}
