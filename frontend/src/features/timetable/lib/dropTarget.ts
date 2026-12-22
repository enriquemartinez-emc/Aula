import * as z from 'zod';

const sectionDrop = z.object({ courseId: z.number(), sectionId: z.number() });

/** What a calendar ghost block attaches to its drop target. */
export type SectionDrop = z.infer<typeof sectionDrop>;

/** dnd-kit hands droppable data back untyped: accept only what a ghost block attached. */
export function parseSectionDrop(data: unknown): SectionDrop | undefined {
  const parsed = sectionDrop.safeParse(data);
  return parsed.success ? parsed.data : undefined;
}
