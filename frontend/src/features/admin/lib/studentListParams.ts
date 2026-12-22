import { z } from 'zod';

// The list's search, filter and page live in the URL, so reloading or going back keeps the place.
const zListParams = z.object({
  q: z.string().max(254).catch(''),
  page: z.coerce.number().int().min(1).catch(1),
  toGrade: z.literal('true').optional().catch(undefined),
});

export type StudentListParams = {
  search: string;
  page: number;
  onlyToGrade: boolean;
};

/** Reads the URL. Anything missing or malformed takes its default. */
export function parseStudentListParams(
  params: URLSearchParams,
): StudentListParams {
  const { q, page, toGrade } = zListParams.parse(Object.fromEntries(params));
  return { search: q, page, onlyToGrade: toGrade === 'true' };
}

/** Writes the URL, leaving defaults out. */
export function toStudentListSearch({
  search,
  page,
  onlyToGrade,
}: StudentListParams): URLSearchParams {
  const params = new URLSearchParams();
  if (search) params.set('q', search);
  if (onlyToGrade) params.set('toGrade', 'true');
  if (page > 1) params.set('page', String(page));
  return params;
}

const zStudentId = z.coerce.number().int().positive();

export function parseStudentId(value: string | undefined): number | undefined {
  return zStudentId.safeParse(value).data;
}

const zFromList = z.object({ listSearch: z.string() });

/** The list's query string a student page was opened from; empty when opened directly. */
export function listSearchFrom(state: unknown): string {
  return zFromList.safeParse(state).data?.listSearch ?? '';
}
