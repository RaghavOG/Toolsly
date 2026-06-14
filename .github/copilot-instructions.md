# GitHub Copilot Instructions

Build this repository as Toolsly, a local-first browser-based utility workspace.

## Primary Goals

- Use Next.js App Router and TypeScript
- Keep data processing local to the browser whenever feasible
- Build reusable patterns for many utility tools
- Optimize for fast paste-transform-copy workflows
- Keep the architecture modular and easy to extend

## Product Priorities

- Tool discovery by category and search
- Reusable tool page shell
- Favorites and recent tools
- Persistent local preferences
- Strong UX for copy, clear, paste, download, and drag-and-drop

## Preferred Engineering Patterns

- Typed tool registry
- Shared form and output components
- Pure transform functions where possible
- Web Workers for expensive operations
- Small, well-named modules

## Avoid

- Server-side processing for tools that can run client-side
- Hardcoding category logic in many places
- One-off implementations when a shared abstraction is possible

## Reference Files

- `PRD.md`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/TOOL_CATALOG.md`

