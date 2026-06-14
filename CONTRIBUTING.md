# Contributing

Thanks for contributing to Toolsly.

## Principles

- Keep the product local-first
- Prefer modular, reusable implementations
- Preserve privacy-first behavior in actual code
- Favor clear UX and maintainable architecture over clever shortcuts

## Setup Expectations

This repository is currently in planning and scaffolding stage. When app code is added, contributors should document:

- install steps
- local development commands
- test commands
- build commands

## Contribution Flow

1. Read `PRD.md`, `AGENTS.md`, and the docs in `docs/`
2. Confirm the change fits the current roadmap
3. Prefer shared abstractions over one-off implementations
4. Keep changes focused and easy to review
5. Update docs when behavior or architecture changes

## Pull Request Guidelines

- Explain what changed and why
- Note any product or architecture tradeoffs
- Include screenshots for UI changes when relevant
- Mention testing performed
- Call out any follow-up work explicitly

## Adding a New Tool

1. Add the tool to the registry
2. Reuse the shared tool shell if possible
3. Keep transformation logic isolated from UI
4. Add validation and example inputs
5. Support copy, clear, and download actions where applicable
6. Add tests for non-trivial logic

## Review Checklist

- Does the tool run locally in the browser?
- Is the implementation reusable?
- Does it avoid unnecessary backend dependencies?
- Does it fit the shared UX patterns?
- Are docs updated if needed?

## Questions

Open a [GitHub issue](https://github.com/RaghavOG/Toolsly/issues) or reach out to the maintainer:

- GitHub: [@RaghavOG](https://github.com/RaghavOG)
- LinkedIn: [singlaraghav](https://www.linkedin.com/in/singlaraghav)

