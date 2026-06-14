# Toolsly

Toolsly is a local-first utility workspace for developers, students, and professionals. The product bundles many small, high-frequency tools into one fast, privacy-focused browser experience.

## Product Direction

- Local-first execution in the browser
- No server-side file uploads for core tools
- Fast, minimal-friction workflows
- Modular architecture so new tools can be added without rewriting the app

## Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS 4
- Web APIs and Web Workers for client-side processing
- LocalStorage for persistence (favorites, recents — coming soon)
- Vercel for deployment

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command             | Description              |
| ------------------- | ------------------------ |
| `npm run dev`       | Start development server |
| `npm run build`     | Production build         |
| `npm run start`     | Start production server  |
| `npm run lint`      | Run ESLint               |
| `npm run typecheck` | TypeScript check         |
| `npm run test`      | Run unit tests (Vitest)  |
| `npm run test:coverage` | Test coverage report |

Copy `.env.example` to `.env.local` and adjust values as needed.

## Docker

Production image uses Next.js [standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).

```bash
# Build and run locally
docker compose up --build

# Or manually
docker build -t toolsly:local .
docker run --rm -p 3000:3000 toolsly:local
```

Open [http://localhost:3000](http://localhost:3000). Health check: `GET /api/health`.

## CI/CD

GitHub Actions run on every push and pull request:

- **CI** — typecheck, lint, tests, production build, Docker smoke test
- **CD** — publishes `ghcr.io/raghavog/toolsly` on pushes to `main` and semver tags (`v*.*.*`)
- **Dependabot** — weekly npm and Actions updates
- **CodeQL** — security scanning

See [.github/README.md](.github/README.md) for workflow details, registry setup, and release tagging.

## Project Structure

```text
app/
  (marketing)/          # Landing page route group
  tools/                # Tool catalog and detail pages
  api/                  # Route handlers (health, tools metadata)
components/
  ui/                   # Reusable UI primitives
  layout/               # Header, footer, container
  tool-shell/           # Tool page scaffolding
  tools/                # Tool-specific presentation components
features/
  tools/
    registry/           # Typed tool catalog
    components/         # Tool workspace UI
    shared/             # Shared tool helpers
lib/
  api/                  # API response helpers
  config/               # Site configuration
  seo/                  # Metadata utilities
  storage/              # Local storage keys/helpers
  utils/                # General utilities
styles/                 # Global styles and tokens
workers/                # Web Worker entry points
```

## API Routes

| Endpoint                | Description                      |
| ----------------------- | -------------------------------- |
| `GET /api/health`       | Service health check             |
| `GET /api/tools`        | List tools (`?q=`, `?category=`) |
| `GET /api/tools/[slug]` | Single tool metadata             |

## Key Repo Files

- `PRD.md`: original product requirements
- `AGENTS.md`: shared instructions for coding agents
- `docs/ARCHITECTURE.md`: architecture overview
- `docs/TOOL_CATALOG.md`: planned tool catalog

## Repository Standards

- `LICENSE`: open-source license
- `CONTRIBUTING.md`: contributor workflow and expectations
- `.env.example`: documented environment variables

## Author

**Raghav Singla** — [@RaghavOG](https://github.com/RaghavOG) · [LinkedIn](https://www.linkedin.com/in/singlaraghav)
