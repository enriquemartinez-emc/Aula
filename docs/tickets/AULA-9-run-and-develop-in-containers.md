# AULA-9: Run the app with one command

|  |  |
| --- | --- |
| **Type** | Chore |
| **Status** | IMPLEMENTED |
| **Size** | S |
| **Slice** | container files, README; two small `Aula.Api` startup changes |
| **Depends on** | AULA-8 |

## Why this ticket

Running the project needs the .NET 10 SDK, Node, Aspire and Docker, and there is no README. Someone who only wants to see the app has to set all of that up first.

## User story

As a visitor, I clone the repo and run `docker compose up`, with only Docker installed, and sign in to a working app.

## Decisions already made

1. **Docker Compose runs the app; Aspire stays the way to develop it.** A dev container was considered and left out: it can be added later without changing anything else.
2. **Demo data is an explicit setting**, `Database:SeedDemoData`, off by default. When on, the API applies migrations and seeds at startup, as it does in Development. Compose turns it on without switching the app to Development mode.
3. **Compose is for trying the app on your own machine, not for deploying it.** The demo password is public, so the app's port is bound to `127.0.0.1` only and Postgres publishes no port. The database password in the file is a plain local value.
4. **Data survives restarts** in a named volume; `docker compose down -v` resets it.

## Scope

**In**

- A multi-stage `Dockerfile` (build the frontend, publish the API, serve the frontend from the API) and `.dockerignore`.
- `compose.yaml`: Postgres 18 (as Aspire runs) with a health check, and the app at `http://localhost:8080`.
- **Fix:** a built app serves the frontend for its own pages, so reloading `/login` or `/timetable` works. Unknown `/api/...` paths still answer 404.
- `README.md`: what the app is, how to run and develop it, the demo login, and how to reset the data.
- `AGENTS.md`: a new service must be added to both `AppHost.cs` and `compose.yaml`.

**Out**

- A dev container, deployment, HTTPS, persisting the cookie keys (recreating the app container signs you out).
- Publishing to GitHub, CI, and prebuilt images.

## Acceptance criteria

1. On a machine with only Docker, `docker compose up --build` ends with the sign-in screen at `http://localhost:8080`, and the demo login works.
2. Reloading `/timetable` shows the app; `/api/does-not-exist` answers 404.
3. Without the setting, a non-Development app neither migrates nor seeds.
