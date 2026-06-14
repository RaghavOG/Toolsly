# Architecture

## Goal

Create a local-first, modular utility platform that can scale from a handful of tools to a broad catalog without major rewrites.

## Proposed Frontend Structure

```text
app/
  (marketing)/
  tools/
    [slug]/
components/
  ui/
  layout/
  tool-shell/
features/
  tools/
    registry/
    categories/
    shared/
    json/
    encoding/
    text/
lib/
  storage/
  workers/
  validation/
  utils/
workers/
styles/
docs/
```

## Core Platform Modules

### Tool Registry

A typed source of truth for:

- tool id
- title
- description
- category
- tags
- input mode
- output mode
- sync or async execution
- keyboard actions

### Tool Shell

A reusable page pattern that supports:

- title and description
- input area
- output area
- action bar
- validation state
- examples
- mobile responsiveness

### Persistence Layer

Used only for local convenience features:

- favorites
- recents
- last-used values
- UI preferences

Storage targets:

- LocalStorage for lightweight settings
- IndexedDB only if needed for larger local data

### Processing Model

- Default to main-thread local processing for lightweight tools
- Move heavy transforms to Web Workers
- Consider WASM only for clearly expensive workloads

## Non-Goals for Early Phase

- User accounts
- Cloud sync
- Complex backend APIs
- AI-first architecture

