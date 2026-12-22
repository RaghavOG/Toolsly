# GitHub Actions and repository configuration

## Workflows

| Workflow | Trigger | Purpose |
| -------- | ------- | ------- |
| [CI](workflows/ci.yml) | Push/PR to `main` | Typecheck, lint, test, coverage, build, Docker smoke test |
| [CD](workflows/cd.yml) | Push to `main`, version tags `v*.*.*` | Publish Docker image to GHCR, create GitHub Release on tags |
| [CodeQL](workflows/codeql.yml) | Push/PR + weekly | Static security analysis |
| [Dependency Review](workflows/dependency-review.yml) | Pull requests | Block high-severity dependency changes |
| [Stale](workflows/stale.yml) | Weekly | Mark inactive issues/PRs as stale |

## Dependabot

Configured in [dependabot.yml](dependabot.yml):

- Weekly npm dependency updates (grouped)
- Weekly GitHub Actions updates

## Container registry

Images are published to:

```text
ghcr.io/raghavog/toolsly:latest
ghcr.io/raghavog/toolsly:<git-sha>
ghcr.io/raghavog/toolsly:v1.2.3   # on semver tags
```

After the first CD run, make the package public under **GitHub → Packages → toolsly → Package settings** if you want anonymous pulls.

## Repository variables (optional)

Set under **Settings → Secrets and variables → Actions → Variables**:

| Variable | Example | Used by |
| -------- | ------- | ------- |
| `NEXT_PUBLIC_APP_URL` | `https://toolsly.raghavsingla.tech` | CD Docker build |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | `false` | CD Docker build |

## Releases

Create a semver tag to trigger a release and versioned image:

```bash
git tag v0.1.0
git push origin v0.1.0
```

## Enabling CodeQL

CodeQL runs automatically. For private repos, ensure **Settings → Code security → Code scanning** is enabled.
