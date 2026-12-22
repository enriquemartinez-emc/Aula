import { describe, expect, it } from 'vitest';
import { parseSectionDrop } from './dropTarget';

describe('parseSectionDrop', () => {
  it('accepts what a ghost block attaches', () => {
    expect(parseSectionDrop({ courseId: 1, sectionId: 12 })).toEqual({
      courseId: 1,
      sectionId: 12,
    });
  });

  it('rejects anything else', () => {
    expect(parseSectionDrop(undefined)).toBeUndefined();
    expect(parseSectionDrop({ courseId: 1 })).toBeUndefined();
    expect(parseSectionDrop({ courseId: '1', sectionId: 2 })).toBeUndefined();
  });
});
