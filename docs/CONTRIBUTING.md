# Contributing

Thanks for your interest in contributing to this sample project. This document explains how to get started, run the app locally, and the preferred workflow for changes.

## Getting started

1. Fork or clone the repository.
2. Install dependencies at the repo root:

```powershell
npm install
```

3. Run the app (both client and server):

```powershell
npm run dev
```

Or run services individually:

```powershell
npm --prefix server run dev
npm --prefix client run dev
```

## Development workflow

- Create a branch per change, e.g. `feature/add-hook`, `fix/validation-error`.
- Open a PR with a clear title and description that explains the problem and the proposed solution.
- Keep PRs small and focused where possible.

## Code style and checks

- The project uses TypeScript; keep types accurate and prefer descriptive names.
- Run type checks for the server with:

```powershell
npm --prefix server run lint
```

- For the client, running the TypeScript compiler is part of the build step (`npm --prefix client run build`).

## Tests

There are no automated tests in the repository yet. If you add tests, prefer small unit tests for `InvoiceService` and adapter implementations.

## Hooks & Extension Points

- Server hooks: see `server/src/hooks/HookManager.ts` and `server/src/hooks/registerHooks.ts`. Register handlers in `registerHooks` or at runtime via the `HookManager` instance created in `buildApp()`.
- Client UI hooks: see `client/src/hooks/hookBus.ts` and register UI handlers via `registerDefaultUiHooks()` or directly into the bus.

## Submitting changes

- Provide a description of the change and why it is needed.
- If your change affects public behavior (API surface), include examples or update `API.md` accordingly.

## Support

If you have questions about the architecture or need help with setup, open an issue with details and logs.
