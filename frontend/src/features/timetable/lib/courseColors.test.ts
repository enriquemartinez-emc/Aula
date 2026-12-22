import { describe, expect, it } from 'vitest';
import { courseColor } from './courseColors';

describe('courseColor', () => {
  it('gives a course the same colour every time', () => {
    expect(courseColor(3)).toBe(courseColor(3));
  });

  it('tells six consecutive courses apart', () => {
    const stripes = [1, 2, 3, 4, 5, 6].map((id) => courseColor(id).stripe);

    expect(new Set(stripes).size).toBe(6);
  });
});
