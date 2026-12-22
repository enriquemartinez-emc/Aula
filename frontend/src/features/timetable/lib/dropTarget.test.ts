import { describe, expect, it } from 'vitest';
import { parseDragSource, parseSectionDrop } from './dropTarget';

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

describe('parseDragSource', () => {
  it('accepts a card or an enrolled block', () => {
    expect(parseDragSource({ kind: 'new', courseId: 1 })).toEqual({
      kind: 'new',
      courseId: 1,
    });
    expect(parseDragSource({ kind: 'enrolled', courseId: 2 })?.kind).toBe(
      'enrolled',
    );
  });

  it('rejects anything else', () => {
    expect(parseDragSource({ kind: 'other', courseId: 1 })).toBeUndefined();
    expect(parseDragSource(undefined)).toBeUndefined();
  });
});
