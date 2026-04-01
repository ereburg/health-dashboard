# Health Dashboard

Real-time system health monitoring dashboard with WebSocket streaming, CPU/RAM charts, and live event logging.

## Stack

- **Frontend:** Next.js 16, React 19, Jotai, Recharts, Tailwind CSS, shadcn/ui
- **Backend:** Hono, WebSocket, Zod
- **Runtime:** Bun
- **Monorepo:** Bun workspaces

## Structure

```
apps/
  frontend/   # Next.js dashboard UI
  backend/    # Hono API + WebSocket server
packages/
  shared/     # Shared Zod schemas and types
  ui/         # Shared UI components (shadcn)
```

## Getting Started

```bash
bun install
bun run dev
```

- Frontend: http://localhost:3000
- Backend API + WS: http://localhost:3001

## Scripts

| Command | Description |
|---|---|
| `bun run dev` | Start all apps in dev mode |
| `bun run build` | Build all apps |
| `bun run --filter @hd/frontend typecheck` | Type check frontend |
| `bun run --filter @hd/backend typecheck` | Type check backend |
| `bun run --filter @hd/frontend lint` | Lint frontend |
