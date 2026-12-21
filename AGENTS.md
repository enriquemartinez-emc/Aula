# AGENTS.md

## Stack

- **Backend:** .NET 10 Web API (Minimal APIs + `TypedResults`), EF Core, PostgreSQL, Scalar/OpenAPI
- **Frontend:** React 19, TypeScript (strict), Vite, TanStack Query, `@dnd-kit/core`, Tailwind CSS
- **Architecture:** Vertical Slices + Functional Core, Imperative Shell + Valid-State Modeling

## Commands

- Backend build & unit tests: `dotnet test backend/tests/Aula.UnitTests`
- Backend full test suite: `dotnet test backend/`
- EF Core migration: `dotnet ef migrations add <Name> --project backend/src/Aula.Api`
- Frontend typecheck & lint: `pnpm --dir frontend typecheck && pnpm --dir frontend lint`
- Frontend unit tests: `pnpm --dir frontend test`
- Sync OpenAPI types to React: `pnpm --dir frontend generate:api` (requires backend running)

## Repository Layout

- `backend/src/Aula.Api/Features/<Slice>/`: One vertical slice per use case. Canonical example: `Features/ConfirmEnrollment/`.
- `backend/src/Aula.Api/Shared/Persistence/`: `AppDbContext`, EF entities, migrations, seed data.
- `backend/tests/Aula.UnitTests/`: Pure xUnit tests for Functional Core logic (no DB).
- `frontend/src/features/<feature>/`: Feature-scoped UI, hooks, and API bindings.

## Architecture Rules

- **Functional Core (`*Validator.cs`, `*Rules.cs`):** Pure static methods + immutable `record` types only. Zero EF Core, HTTP, or serialization attributes.
- **Valid-State Modeling:** Valid domain outcomes use `internal` constructors so only the Functional Core can instantiate them. Rejections use `nameof(...)` + typed payloads via `RejectionResponse`.
- **Imperative Shell (`*Endpoint.cs`):** Linear top-to-bottom flow (`Load -> Validate -> Pattern-Match Rejection -> Atomic Commit`) returning `TypedResults`. No unnecessary helper method indirection.
- **EF Core Boundary:** Always `.AsNoTracking().Select(...)` into domain inputs on reads; never pass EF entities into Functional Core.

## Boundaries

- **Always:** Run relevant unit tests (`dotnet test` or `pnpm test`) after modifying logic; keep UI copy in React rather than backend rejection messages.
- **Ask first:** Adding NuGet/npm packages, altering PostgreSQL constraints/migrations, or modifying auth rules.
- **Never:** Edit generated OpenAPI client files manually, touch `.env*` secrets, or bypass atomic capacity checks on enrollment writes.
