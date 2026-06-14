# Toolsly

Toolsly is a local-first utility workspace for developers, students, and professionals. The product bundles many small, high-frequency tools into one fast, privacy-focused browser experience.

## Product Direction

- Local-first execution in the browser
- No server-side file uploads for core tools
- Fast, minimal-friction workflows
- Modular architecture so new tools can be added without rewriting the app

## Planned Stack

- Next.js with App Router
- TypeScript
- Zustand and/or lightweight React context
- Web APIs, Web Workers, and optional WASM for heavy processing
- LocalStorage or IndexedDB for persistence
- Vercel for deployment

## Project Status

This repository is currently in planning/scaffolding stage. The `PRD.md` file is the source product brief, and the agent instruction files in the repo are designed to help coding agents implement the project consistently.

## Key Repo Files

- `PRD.md`: original product requirements
- `AGENTS.md`: shared instructions for coding agents
- `CLAUDE.md`: Claude-specific working context
- `.cursorrules`: Cursor editor guidance
- `.github/copilot-instructions.md`: GitHub Copilot instructions
- `docs/`: supporting architecture, roadmap, and catalog docs

## Repository Standards

- `LICENSE`: open-source license
- `CONTRIBUTING.md`: contributor workflow and expectations
- `CODE_OF_CONDUCT.md`: collaboration standards
- `.gitignore`: common ignore rules for Next.js and local tooling
- `.env.example`: documented environment variables
- `.editorconfig`: basic formatting consistency
- `.github/`: issue and pull request templates
