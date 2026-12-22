import { describe, expect, it } from 'vitest';
import { navigation } from '../navigation';
import { navigationFor } from './navigationFor';

const pages = (role: 'Student' | 'Admin' | undefined) =>
  navigationFor(role, navigation).flatMap((g) => g.items.map((i) => i.to));

describe('navigationFor', () => {
  it('lists only the pages of the role', () => {
    expect(pages('Student')).toEqual(['/timetable']);
    expect(pages('Admin')).toEqual(['/admin/students']);
  });

  it('lists nothing until the role is known', () => {
    expect(pages(undefined)).toEqual([]);
  });
});
