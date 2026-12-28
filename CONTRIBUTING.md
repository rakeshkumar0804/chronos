# Contributing

Thanks for helping improve CHRONOS, the constraint-based timetable scheduling engine.

## Local setup

This is an npm-workspaces monorepo (`apps/web`, `apps/api`, `packages/*`).

```bash
npm install
cp .env.example .env   # DATABASE_URL and GEMINI_API_KEY; never commit .env
npm run dev:api        # API on the port from .env
npm run dev:web        # web app (Vite)
```

## Before opening a pull request

```bash
npm run typecheck   # all workspaces
npm test            # CSP solver tests + deterministic NL-parser tests (no API key needed)
```

The phase tests (`test:phase1`, `test:phase3`, `test:phase4`) and `test:live` need a database and/or a Gemini key; run them when your change touches the API, workspace boundaries, or the live parser, and say so in the pull request.

- Solver changes (`packages/solver`) should include a test case that fails before and passes after, and must not change results for the existing demo dataset unless that is the point of the change.
- Keep changes scoped to one concern per pull request and match the existing style (`.editorconfig`).

## Reporting issues

Use the issue templates. For solver bugs, include the constraint set or a minimal reproduction, not just a screenshot of the result.
