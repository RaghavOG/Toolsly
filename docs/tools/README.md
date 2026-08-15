# Toolsly Tool Logic Docs

This folder documents **how each tool works** in Toolsly: the logic implemented, how it executes in the browser, and why the product stays **local-first** (no database, no server-side transforms).

## Local-first architecture (all tools)

| Principle | Reality in Toolsly |
|---|---|
| Processing location | Browser only (React workspaces + pure/async JS in `features/tools/logic/`) |
| Database | **None** for tool input/output |
| Server uploads | Tool payloads are **not** uploaded for processing |
| Persistence (optional) | Browser `localStorage` only (favorites, recents, tool draft state, checklist, kanban, secure notes) |
| Workers | `workers/` exists as a stub; heavy crypto uses Web Crypto / bcryptjs on the main thread today |
| Loading | Each tool UI is lazy-loaded via `ToolWorkspaceLazy` (`next/dynamic`, `ssr: false`) |

**Shared keys (examples):**

- `toolsly:tool-state:{slug}` — draft input per tool
- `toolsly-checklist`, `toolsly-kanban-v2`, `toolsly-secure-notes` — productivity/security storage

## Batch index

| File | Tools |
|------|-------|
| [01-10.md](./01-10.md) | JSON Formatter → Password Strength Checker |
| [11-20.md](./11-20.md) | HMAC Generator → Case Converter |
| [21-30.md](./21-30.md) | HTML Entity Encode/Decode → CSV Viewer |
| [31-40.md](./31-40.md) | CSV ↔ JSON → XML Formatter |
| [41-50.md](./41-50.md) | HTTP Status Lookup → Image Resizer |
| [51-60.md](./51-60.md) | Image Format Converter → JavaScript Formatter |
| [61-70.md](./61-70.md) | JS String Escape → Time Zone Converter |
| [71-75.md](./71-75.md) | Date Calculator → Kanban Board |

**Total documented: 75 available tools** (registry order).
