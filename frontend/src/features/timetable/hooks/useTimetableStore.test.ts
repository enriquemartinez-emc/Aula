import { beforeEach, describe, expect, it } from 'vitest';
import { useTimetableStore } from './useTimetableStore';

const store = () => useTimetableStore.getState();

describe('useTimetableStore', () => {
  beforeEach(() => useTimetableStore.setState({ courseIds: [] }));

  it('adds a course', () => {
    store().add(3);

    expect(store().courseIds).toEqual([3]);
  });

  it('keeps insertion order', () => {
    store().add(3);
    store().add(1);

    expect(store().courseIds).toEqual([3, 1]);
  });

  it('ignores adding the same course twice', () => {
    store().add(3);
    const before = store().courseIds;
    store().add(3);

    expect(store().courseIds).toBe(before);
  });

  it('removes a course', () => {
    store().add(3);
    store().add(1);
    store().remove(3);

    expect(store().courseIds).toEqual([1]);
  });

  it('ignores removing a course that is not there', () => {
    store().add(3);
    store().remove(9);

    expect(store().courseIds).toEqual([3]);
  });

  it('clears the draft', () => {
    store().add(3);
    store().add(1);
    store().clear();

    expect(store().courseIds).toEqual([]);
  });
});
