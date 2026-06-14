# CLAUDE.md

## Project Summary

Toolsly is a local-first utility workspace centered on developer productivity tools. The app should feel fast, private, and modular, with a strong emphasis on browser-side execution.

## What Claude Should Optimize For

- Strong project structure from the beginning
- High-quality TypeScript and maintainable abstractions
- Shared tool scaffolding instead of one-off implementations
- Clean UX for paste-transform-copy workflows
- Minimal backend assumptions

## Recommended Build Order

1. Initialize Next.js App Router foundation
2. Create global layout, theme, and navigation
3. Define a typed tool registry
4. Build reusable tool page shell
5. Implement first 5 to 10 tools from the highest-value categories
6. Add local persistence for favorites, recent tools, and preferences
7. Add search, command palette, and workflow chaining

## First Release Candidate Scope

- Landing page with category-based discovery
- Search / command palette
- Tool detail pages
- Favorites and recent tools
- A small set of high-frequency tools:
  - JSON Formatter
  - Base64 Encode/Decode
  - URL Encode/Decode
  - UUID Generator
  - Regex Tester
  - Password Generator
  - Word Counter

## Architecture Notes

- Treat each tool as metadata plus implementation
- Keep transform logic portable and testable
- Support sync and async tools through a consistent interface
- Use workers for expensive operations
- Design reusable action bars for copy, clear, paste, swap, and download

## Important Constraints

- Local-first is a core requirement
- Privacy claims should be true by implementation, not just messaging
- Avoid adding unnecessary external services
- Make extensibility a first-class concern

## Reference Docs

- `PRD.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/TOOL_CATALOG.md`

