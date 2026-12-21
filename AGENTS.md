# AGENTS.md

**Aula** is a university course enrollment and weekly schedule builder. Students see only courses unlocked by their academic history (passed courses, prerequisites, semester progression), drag them onto a weekly calendar to build a conflict-free timetable, and submit batch enrollments under concurrent seat-capacity limits.

## Stack decisions

- **Backend:** .NET 10 Minimal APIs + `TypedResults`, EF Core, PostgreSQL, Scalar/OpenAPI, orchestrated by Aspire 17.
- **Frontend:** React 19, strict TypeScript, Vite, shadcn/ui (preset `b5xuVlK40`), Tailwind, Hey API (`@hey-api/openapi-ts`), TanStack Query, Zod, `@dnd-kit/core`. Zustand only for shared client-only UI state.
- **Architecture:** Vertical Slices + Functional Core / Imperative Shell + Valid-State Modeling.

## Commands

- Run full stack (Postgres + API + Vite): `aspire run` (`aspire start` for detached).
- Format C# with **CSharpier** (local tool, pinned in `dotnet-tools.json`; run `dotnet tool restore` once after cloning): `dotnet csharpier format .`. Don't use `dotnet format` for style.
- Frontend uses **npm** (not pnpm/yarn); run scripts with `npm --prefix frontend run <script>`.
- Regenerate OpenAPI client, TanStack Query options and Zod schemas (API must be running; under `aspire run` its port is dynamic, so set `OPENAPI_URL` to the server's `/openapi/v1.json`): `npm --prefix frontend run openapi-ts`
- Apply shadcn preset: `npx shadcn@latest apply --preset b5xuVlK40` (from `frontend/`)
- Frontend check: `npm --prefix frontend run typecheck && npm --prefix frontend run lint && npm --prefix frontend run format`

## Architecture rules

- **Vertical slices:** one folder per user action (`Features/<Slice>/`). No cross-slice dependencies; slices share only `Shared/Domain` primitives.
- **Functional Core (`*Validator.cs`, `*Rules.cs`):** pure static functions and immutable `record`s. No EF Core, HTTP, or serialization attributes.
- **Valid-state modeling:** model each lifecycle state as its own type (`PassedCourse`, `EligibleCourse`, `Validated`). Valid-outcome records use `internal` constructors so invalid states can't be built outside the Functional Core.
- **Typed rejections, zero magic strings:** rejection variants carry typed payloads. At the HTTP edge, map them to `RejectionResponse(string Code, object? Details = null)` using `nameof(Variant)` and the typed record.
- **Imperative shell (`*Endpoint.cs`):** keep `Handle` linear: `Load -> Validate -> Pattern-match rejection -> Atomic commit`, returning `TypedResults`. Don't extract single-use helpers.
- **EF Core boundary:** read with `.AsNoTracking().Select(...)` straight into immutable domain inputs. Never pass EF entities into the Functional Core.
- **Seat capacity:** enforce with an atomic `UPDATE ... WHERE enrolled_count < max_capacity` inside the transaction.
- **Frontend data:** use Hey API generated hooks/options; never hand-write DTOs or query keys. Server state lives in TanStack Query only.
- **Skills vs. this file:** where a skill's file-layout convention conflicts with these rules (e.g. `emc-endpoint-style-minimal-api` putting the validator in the endpoint file), this file wins.

## Workflow

- **Always:**
  - Work on a dedicated branch per task (`feat/...`, `fix/...`, `chore/...`).
  - Use Conventional Commits.
  - Run the backend and frontend unit tests after changing logic, and format modified code (CSharpier for C#, the frontend `format` script for TS) before finishing.
  - Keep user-facing error copy in React; backend rejections carry codes and payloads only.
  - Add or bump NuGet versions only in `Directory.Packages.props` (Central Package Management); `.csproj` `<PackageReference>` entries never carry `Version=`.
- **Ask first:**
  - Running integration or E2E tests.
  - Merging into `main`.
  - Adding NuGet/npm packages, changing PostgreSQL constraints or migrations, modifying auth rules.
  - Using `VersionOverride`.
- **Never:**
  - Read, copy, or print secrets, `.env*` files, connection strings, or credentials.
  - Edit `frontend/src/client/` by hand (it's generated).
  - Mirror server state in Zustand.
  - Bypass the atomic capacity check on enrollment writes.
