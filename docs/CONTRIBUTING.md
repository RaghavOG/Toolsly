# Contributing

## Working Style

- Keep the project local-first
- Prefer reusable abstractions over one-off implementations
- Add new tools through a shared registry pattern
- Keep transformation logic testable and separate from UI

## Adding a New Tool

1. Add tool metadata to the registry
2. Create or reuse a tool shell
3. Implement transformation logic
4. Add validation and examples
5. Support copy/clear/download where applicable
6. Add tests if the logic is non-trivial

## Review Checklist

- Does the tool run fully in the browser?
- Is the logic reusable or portable?
- Does the UI match shared tool patterns?
- Is persistence limited to local convenience features?
- Is the experience responsive on mobile and desktop?

