import { beforeEach, describe, expect, it } from 'vitest';
import { useTimetableStore } from './useTimetableStore';

const store = () => useTimetableStore.getState();

describe('useTimetableStore', () => {
  beforeEach(() => useTimetableStore.setState({ selections: [] }));

  it('picks a section for a course', () => {
    store().select(3, 31);

    expect(store().selections).toEqual([{ courseId: 3, sectionId: 31 }]);
  });

  it('keeps the order courses were picked in', () => {
    store().select(3, 31);
    store().select(1, 11);

    expect(store().selections.map((s) => s.courseId)).toEqual([3, 1]);
  });

  it('switches a course to another section in place', () => {
    store().select(3, 31);
    store().select(1, 11);
    store().select(3, 32);

    expect(store().selections).toEqual([
      { courseId: 3, sectionId: 32 },
      { courseId: 1, sectionId: 11 },
    ]);
  });

  it('ignores picking the same section again', () => {
    store().select(3, 31);
    const before = store().selections;
    store().select(3, 31);

    expect(store().selections).toBe(before);
  });

  it('removes a course', () => {
    store().select(3, 31);
    store().select(1, 11);
    store().remove(3);

    expect(store().selections).toEqual([{ courseId: 1, sectionId: 11 }]);
  });

  it('ignores removing a course that is not there', () => {
    store().select(3, 31);
    store().remove(9);

    expect(store().selections).toHaveLength(1);
  });

  it('clears the draft', () => {
    store().select(3, 31);
    store().select(1, 11);
    store().clear();

    expect(store().selections).toEqual([]);
  });
});
