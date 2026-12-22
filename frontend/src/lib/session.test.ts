import { describe, expect, it } from 'vitest';
import { homePath, resolveSession } from './session';

const ana = {
  id: 1,
  name: 'Ana Rivera',
  email: 'ana@aula.test',
  role: 'Student' as const,
  currentSemester: 3,
};
const notAuthenticated = { code: 'NotAuthenticated' };

describe('resolveSession', () => {
  it('is loading until there is an answer', () => {
    expect(resolveSession(undefined, null)).toEqual({ status: 'loading' });
  });

  it('is signed in with a student', () => {
    expect(resolveSession(ana, null)).toEqual({
      status: 'signed-in',
      user: ana,
    });
  });

  it('is anonymous when the API says so', () => {
    expect(resolveSession(undefined, notAuthenticated).status).toBe(
      'anonymous',
    );
  });

  it('drops a cached student once the session expires', () => {
    expect(resolveSession(ana, notAuthenticated).status).toBe('anonymous');
  });

  it('keeps the student through an unrelated failure', () => {
    expect(resolveSession(ana, new TypeError('offline')).status).toBe(
      'signed-in',
    );
  });

  it('is unavailable when the first check fails for another reason', () => {
    expect(resolveSession(undefined, new TypeError('offline')).status).toBe(
      'unavailable',
    );
  });
});

describe('homePath', () => {
  it('sends each role to its own screen', () => {
    expect(homePath('Student')).toBe('/timetable');
    expect(homePath('Admin')).toBe('/admin/students');
  });
});
