import { describe, expect, it } from 'vitest';
import {
  listSearchFrom,
  parseStudentId,
  parseStudentListParams,
  toStudentListSearch,
} from './studentListParams';

const parse = (search: string) =>
  parseStudentListParams(new URLSearchParams(search));
const defaults = { search: '', page: 1, onlyToGrade: false };

describe('parseStudentListParams', () => {
  it('has defaults for an empty URL', () => {
    expect(parse('')).toEqual(defaults);
  });

  it('reads the search, page and filter', () => {
    expect(parse('q=ana&page=3&toGrade=true')).toEqual({
      search: 'ana',
      page: 3,
      onlyToGrade: true,
    });
  });

  it('ignores values that make no sense', () => {
    expect(parse('page=-2&toGrade=yes')).toEqual(defaults);
    expect(parse('page=two').page).toBe(1);
  });
});

describe('toStudentListSearch', () => {
  it('leaves defaults out of the URL', () => {
    expect(toStudentListSearch(defaults).toString()).toBe('');
  });

  it('round-trips through the parser', () => {
    const params = { search: 'ana r', page: 2, onlyToGrade: true };
    expect(parseStudentListParams(toStudentListSearch(params))).toEqual(params);
  });
});

describe('parseStudentId', () => {
  it('accepts only a positive whole number', () => {
    expect(parseStudentId('7')).toBe(7);
    expect(parseStudentId('0')).toBeUndefined();
    expect(parseStudentId('7.5')).toBeUndefined();
    expect(parseStudentId('ana')).toBeUndefined();
    expect(parseStudentId(undefined)).toBeUndefined();
  });
});

describe('listSearchFrom', () => {
  it('returns where the student was opened from', () => {
    expect(listSearchFrom({ listSearch: '?page=2' })).toBe('?page=2');
    expect(listSearchFrom(null)).toBe('');
  });
});
