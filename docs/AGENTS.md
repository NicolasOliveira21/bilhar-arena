# AGENTS.md — Bilhar Arena

## Stack

- **Backend:** Java 21 + Spring Boot 3.2 + Maven
- **Frontend:** React 18 + TypeScript + Vite 5 + Tailwind
- **Database:** H2 (dev) / PostgreSQL (Docker)
- **Auth:** JWT

## Golden Rules

1. NEVER modify existing features. Only extend.
2. TV module is an independent presentation layer.
3. Reuse existing APIs. Never duplicate business logic.
4. Build one complete feature at a time (vertical slices).
5. Every feature must be usable immediately after implementation.

## Ports

- Backend: 8082
- Frontend dev: 5173
- Frontend Docker: 3000

## Key Files

- `backend/src/main/java/br/com/bilhararena/` — all Java code
- `frontend/src/` — all React/TypeScript code
- `docs/` — PRDs, architecture, roadmap
