import { describe, expect, it } from 'vitest';
import { initials } from './initials';

describe('initials', () => {
  it('takes the first letter of the first two words', () => {
    expect(initials('Ana Rivera')).toBe('AR');
    expect(initials('ana maria rivera')).toBe('AM');
  });

  it('handles a single name and extra spaces', () => {
    expect(initials('  Ana ')).toBe('A');
  });

  it('falls back for a blank name', () => {
    expect(initials('   ')).toBe('?');
  });
});
