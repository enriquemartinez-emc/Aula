# Aula

[![CI](https://github.com/enriquemartinez-emc/Aula/actions/workflows/ci.yml/badge.svg)](https://github.com/enriquemartinez-emc/Aula/actions/workflows/ci.yml)

University course enrollment and weekly timetable builder. A student sees only the courses their academic
history unlocks, drags one onto a section on the calendar to enroll, and can move or drop it. An admin
records who passed, which unlocks what comes next. Seats are
limited and taken atomically.

.NET 10 Minimal APIs, EF Core, PostgreSQL, Aspire, React 19 and TypeScript.

## Try it

You only need Git and [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/enriquemartinez-emc/Aula.git
cd Aula
docker compose up --build
```

Then open <http://localhost:8080> and sign in. Every demo account has the password `aula-demo-2026`.

| Email | Who | What you see |
| --- | --- | --- |
| `ana@aula.test` | Student, semester 3 | The timetable |
| `ben@aula.test` | Student, semester 2 | The timetable |
| `carla@aula.test` | Student, semester 1 | The timetable |
| `admin@aula.test` | Admin | Students: record grades and move them to the next semester |

The admin's list has 40 students: these three and 37 more.

Your changes are kept between runs. To start over with fresh demo data:

```bash
docker compose down -v
```

This setup is for trying the app on your own machine. It is not a deployment: the demo password is public,
there is no HTTPS, and you are signed out whenever the app container is recreated.

## Develop it

Install the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0),
[Node.js](https://nodejs.org) 22.13 or later, Docker, and the Aspire CLI:

```bash
npm install -g @microsoft/aspire-cli@17
```

Then, from the repository root:

```bash
dotnet tool restore
npm --prefix frontend install
aspire run
```

Aspire starts PostgreSQL, the API and the Vite dev server, and prints a dashboard link with their
addresses. Its database is recreated and seeded on each run, with the same demo login.

| Task | Command |
| --- | --- |
| Backend unit tests | `dotnet test --project backend/tests/Aula.UnitTests` |
| Integration tests (needs Docker) | `dotnet test --project backend/tests/Aula.IntegrationTests` |
| Frontend tests | `npm --prefix frontend test` |
| Typecheck and lint | `npm --prefix frontend run typecheck` and `run lint` |
| Format | `dotnet csharpier format .` and `npm --prefix frontend run format` |

The architecture, layout and conventions are in [AGENTS.md](AGENTS.md). Each feature was agreed as a
ticket first, in [docs/tickets](docs/tickets).

## License

[MIT](LICENSE). The agent skills in `.claude/skills` come from other projects and keep their own licenses.
