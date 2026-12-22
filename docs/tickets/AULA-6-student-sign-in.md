# AULA-6: Students sign in, and only see and change their own data

|  |  |
| --- | --- |
| **Type** | Story |
| **Status** | IMPLEMENTED |
| **Size** | M |
| **Slice** | new `Login`, `Logout`, `GetCurrentStudent`; changes the routes of `GetEligibleCourses` and `ConfirmEnrollment`; frontend `auth` feature |
| **Depends on** | AULA-5 |

## Why this ticket

There is no authentication. The student id travels in the URL (`/api/students/{studentId}/...`), so anyone can read or enroll as anyone else.

## User story

As a student, I sign in with my email and password, I only ever see and change my own enrollments, and I can sign out.

## Decisions already made

1. **Cookie authentication** built into ASP.NET Core, passwords hashed with the framework's `PasswordHasher`. No Identity tables, no Keycloak, no new NuGet packages. More auth features can come later.
2. The student id comes **from the signed-in cookie only**. Routes become `/api/me/...`.
3. New screens are built with **ui-sdk** (`@ui-sdk/react`, `@ui-sdk/core`, approved), styled with the existing theme. Existing shadcn screens stay as they are.
4. Accounts are **seeded**; no registration.

## Scope

**In**

- `Student` gains `Email` (unique, stored lower-case) and `PasswordHash` (migration). Ana is seeded as `ana@aula.test` with a development-only demo password.
- `POST /api/auth/login` `{email, password}` → `204` and the cookie. `POST /api/auth/logout` → `204`. `GET /api/auth/me` → `{id, name, email, currentSemester}`.
- Cookie: `HttpOnly`, `SameSite=Strict`, `Secure` on HTTPS, 8 hours sliding.
- `GET /api/me/eligible-courses` and `POST /api/me/enrollments` require the cookie.
- Login is rate limited (10 attempts per minute per client address).
- Frontend: `/login` screen; every other page requires a session; "Sign out" in the sidebar user menu; an expired session sends the student back to the login screen. No data from one session is shown to the next.

**Rejections**

| Status | Code | When |
|---|---|---|
| 401 | `InvalidCredentials` | Unknown email or wrong password (indistinguishable) |
| 401 | `NotAuthenticated` | A protected request without a valid session |
| 429 | `TooManyAttempts` | Login rate limit |

**Out**

- Registration, password reset or change, account lockout, roles, external identity providers.
- Persisting data-protection keys for deployment, and reading the client address behind a reverse proxy (both needed before a real deployment).
- Integration or E2E tests (deferred).

## Acceptance criteria

1. Without a session, every page shows the login screen and the protected endpoints answer 401.
2. Signing in with the seeded account shows Ana's timetable; a wrong password shows one generic error.
3. No endpoint accepts a student id from the client.
4. Signing out returns to the login screen and clears cached data.
5. Unit tests cover credential checking; backend and frontend tests, typecheck, lint and build pass.
