# Invoice Hooks App

A sample invoicing application demonstrating a hook-enabled architecture: React frontend + TypeScript Express backend with a pluggable Data Access Layer (DAL).

## Quick Run (development)

From the repository root you can start both client and server in parallel:

```powershell
npm run dev
```

Or start them individually:

```powershell
npm --prefix server run dev
npm --prefix client run dev
```

- The client is served by Vite (default port shown in console, usually `5173` or the next available port).
- The API listens on port `4000` by default and will log `API ready on http://localhost:4000`.

## Build

```powershell
npm run build
```

This runs the server and client builds (TypeScript compile + Vite build).

## Architecture Summary

- `client/` — React + Vite frontend (TypeScript). Key parts:
  - `src/App.tsx` — app entry wiring UI hooks and components.
  - `src/api/invoiceApi.ts` — http client wrapper for `/api/invoices`.
  - `src/hooks/` — UI hooks (`useInvoices`, `useInvoiceForm`) and a UI hook bus for extensibility.
  - `src/components/` — UI components (table, form, filters, drawer, etc.).

- `server/` — Express API (TypeScript). Key parts:
  - `src/index.ts` & `src/app.ts` — app bootstrap and route wiring.
  - `src/bll/InvoiceService.ts` — business logic, validation, totals calculation, and hook execution.
  - `src/dal/` — Data Access Layer with an adapter factory and adapters (memory, knex, mongo).
  - `src/hooks/` — `HookManager` and `registerHooks` to register default behavior.
  - `src/routes/invoiceRoutes.ts` — HTTP endpoints for invoices.

Hooks are used across the stack to inject behavior (logging, defaults, side effects) without changing core services.

## Environment & Configuration

The server reads environment variables from a `.env` file (loaded via `dotenv`). The important variables:

- `PORT` — HTTP port (default 4000).
- `CORS_ORIGINS` — comma-separated list of allowed origins (default `http://localhost:5173`).
- `DB_CLIENT` — which DAL adapter to use. Supported values include: `memory`, `sqlite`, `pg`, `mysql2`, `mssql`, `oracledb`, `mongo` (default `memory`).
- `DB_CONNECTION_STRING` — connection string for SQL adapters (when applicable).
- `MONGO_URI` — MongoDB connection URI (for `mongo` adapter).
- `ENABLE_SEED` — `true` or `false` (default `true`) to control whether seed data is inserted on startup.

Place a `.env` file in the repository root to override defaults. Example `.env`:

```env
PORT=4000
CORS_ORIGINS=http://localhost:5173
DB_CLIENT=memory
ENABLE_SEED=true
# MONGO_URI=mongodb://localhost:27017/invoices
```

## Test & Deploy

### Run the demo locally

The demo includes a bundled, obfuscated server for easy distribution:

```powershell
# Build both server and client
npm run build

# Bundle server into a single file
npm run bundle:server

# Run the bundled server (or use test:dist which combines both)
npm run test:dist
```

The bundled server:
- Combines all server code into `server/dist/bundle.js`
- Includes obfuscation to protect business logic
- Runs independently: `node server/dist/bundle.js`

### Docker deployment

```powershell
docker-compose up --build
```

Starts:
- **Backend API** (bundled server) on port `4000`
- **Frontend** (static nginx) on port `8080`

## Notes & Next Steps

- The project includes a `MemoryAdapter` so you can run the server without a database.
- To enable a real database, set `DB_CLIENT` and the appropriate connection environment variable, then implement/configure the chosen adapter (Knex/Mongo adapters exist in the codebase).
- Useful areas for contributors:
  - Add unit tests for `InvoiceService` (validation, totals, hook invocation).
  - Add integration tests for routes.
  - Add more UI hooks in `client/src/hooks/hookBus.ts` or server-side hooks in `server/src/hooks/registerHooks.ts`.

## Project Explanation

This project is a deliberately small but realistic sample designed to show how to build an extensible application using hooks at multiple layers. Its goals and high-level behaviors are:

- **Design goals**: keep core logic simple and testable, allow behavior extension without modifying core code, and provide multiple pluggable persistence options.
- **Separation of concerns**: UI, BLL, DAL, and hook systems are separated so each layer can be replaced or extended:
  - UI: React components and UI hook bus handle presentation and client-side extension points.
  - BLL: `InvoiceService` contains validation, calculations, and orchestrates repository calls and server-side hooks.
  - DAL: Adapter-based `DataAccessLayer` allows `memory`, SQL (via Knex), or Mongo adapters.
  - Hooks: `HookManager` provides a simple pub/sub-like API to register lifecycle handlers.

- **Typical request flow** (create invoice):
  1. Client form calls `invoiceApi.create` → POST `/api/invoices`.
  2. Server route forwards to `InvoiceService.create`.
  3. `InvoiceService` validates input, hydrates the record (id, issuedAt), and runs `invoice:beforeCreate` hooks.
  4. Repository persists via chosen DAL adapter; DAL emits `dal:before`/`dal:after` hooks.
  5. `InvoiceService` runs `invoice:afterCreate` hooks and returns the created invoice to the client.

- **Hook usage**:
  - Server hooks are used for logging, defaulting fields, and any side-effects (e.g., external notifications).
  - Client UI exposes a hook bus for things like field validation, analytics, or custom UI flows before/after submit.

- **Data model (summary)**:
  - Invoice: `id`, `customerName`, `customerEmail`, `issuedAt`, `dueDate`, `currency`, `status`, `notes`, `lineItems`, `subtotal`, `tax`, `total`.
  - Line item: `id`, `description`, `quantity`, `unitPrice`, `total`.

- **Extension points**:
  - Add or modify server hooks in `server/src/hooks/registerHooks.ts` or register additional handlers at runtime.
  - Add client-side hooks in `client/src/hooks/hookBus.ts` to intercept UI flows.
  - Implement a new DAL adapter following the `IDataAdapter` interface in `server/src/dal/adapters/BaseAdapter.ts` and register it in the factory.

## License

This is a sample/demo repository; no license is specified.
