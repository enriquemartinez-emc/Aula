# AULA-10: Integration tests and CI

|  |  |
| --- | --- |
| **Type** | Chore |
| **Status** | IMPLEMENTED |
| **Size** | M |
| **Slice** | new test project, GitHub Actions; one setting in `Aula.Api` |
| **Depends on** | AULA-9 |

## Why this ticket

The unit tests cover the Functional Core only. Seat capacity under concurrency, the all-or-nothing batch and
the session rules live in the imperative shell and in PostgreSQL, so nothing checks them. Nothing checks a
push to GitHub either.

## User story

As a maintainer, I see on every push that the app builds, its rules hold against a real database, and the
one-command setup still works.

## Decisions already made

1. **Tests start the real AppHost** with `Aspire.Hosting.Testing`: a real PostgreSQL container and the API in
   its own process. The frontend resource is removed, so Node is not needed.
2. **One app per test run.** Each test inserts its own students and courses, so tests don't share data and
   the database is never reset between them.
3. **The login limit becomes a setting**, `Auth:LoginAttemptsPerMinute`, default 10. Only the tests change
   it: they all sign in from one address.
4. **Unit tests stay runnable without Docker**, with their own command.

## Scope

**In**

- `backend/tests/Aula.IntegrationTests`.
- `.github/workflows/ci.yml`, on pull requests and pushes to `main`: backend (format, build, unit tests),
  frontend (format, lint, typecheck, unit tests, build), integration tests, Docker image build.
- `AGENTS.md` and `README.md`: the two test commands.
- Pin `YamlDotNet` 18.1.2 (GHSA-r5w3-c3gf-w53h), a transitive dependency of Aspire's hosting packages.

**Out**

- Browser end-to-end tests, deployment, coverage thresholds, release automation.

## Acceptance criteria

1. Several students competing for the last seat: exactly one gets it and the course never exceeds capacity.
2. The same student submitting twice at once is enrolled once and takes one seat.
3. A batch with one full course enrolls in none.
4. Dropping a course frees its seat; dropping a retake restores the failed record.
5. Without a session the student routes answer 401, and a student can't drop another student's course.
6. `dotnet test --project backend/tests/Aula.UnitTests` needs no Docker.
7. CI passes on GitHub.
