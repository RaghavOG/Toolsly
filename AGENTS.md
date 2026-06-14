# AGENTS.md

This file provides shared project context for coding agents working in this repository.

## Mission

Build Toolsly as a local-first developer utility workspace with a polished UX, modular tool architecture, and strong privacy guarantees.

## Current Stage

The repo starts from planning. Before implementing features, establish:

1. App foundation and directory structure
2. Design system and layout shell
3. Tool registry and category navigation
4. Reusable input/output patterns for tools
5. Local-only processing patterns

## Product Principles

- Prefer browser-local processing over backend processing
- Keep tools instant and low-friction
- Design for extensibility: each tool should be easy to add, remove, or isolate
- Treat privacy as a product feature, not a marketing note
- Favor practical usefulness over flashy complexity

## Technical Expectations

- Use Next.js App Router with TypeScript
- Prefer Server Components only where they do not conflict with local-first goals
- Keep tool logic isolated from page-level layout concerns
- Use Web Workers for CPU-heavy client-side processing
- Use persistent local storage only for user convenience features such as favorites, recent tools, and saved preferences
- Avoid introducing a backend dependency unless clearly justified

## Suggested Architecture

- `app/`: routes, layouts, and tool pages
- `components/`: reusable UI primitives and product components
- `features/tools/`: tool registry, category models, and per-tool modules
- `lib/`: shared helpers, parsers, formatters, validation, storage, and worker utilities
- `workers/`: dedicated worker entry points
- `styles/`: tokens, globals, and design system styles
- `docs/`: living product and engineering docs

## Implementation Priorities

Focus on these milestones in order:

1. Foundation
   - App shell
   - Global search entry point
   - Tool category navigation
   - Responsive layout
2. Core platform UX
   - Favorites
   - Recent tools
   - Persistent tool state
   - Copy/download patterns
3. First tool batch
   - JSON Formatter
   - Base64 Encode/Decode
   - UUID Generator
   - Regex Tester
   - Word Counter
   - Password Generator
4. Advanced platform features
   - Workflow chaining
   - Smart input detection
   - PWA/offline support

## Code Style

- Keep modules small and composable
- Prefer explicit types over implicit any-like behavior
- Write pure transformation logic for tools where possible
- Separate UI, state, and transform logic
- Build generic tool scaffolding so multiple tools can reuse the same layout and actions

## UX Guidance

- Tools should load quickly and work without sign-in
- Inputs and outputs should be easy to paste, clear, copy, and download
- Keyboard support matters
- Avoid visual clutter; utility products should feel precise and efficient
- Empty states should help the user get started immediately

## Guardrails

- Do not add server upload flows for tools that can run locally
- Do not tightly couple each tool to bespoke page logic if a common pattern can handle it
- Do not overengineer AI features before the non-AI tooling experience is strong

