# 🎨 Toolsly Design System

## Overview

Toolsly is designed as a **developer-first utility workspace** — fast, minimal, and distraction-free.

The design philosophy focuses on:

* ⚡ Speed of interaction
* 🧠 Cognitive clarity
* 🎯 Functional minimalism
* 🌗 First-class dark mode

Unlike marketing-heavy interfaces, Toolsly prioritizes **readability, input focus, and fast workflows** over visual noise.

---

## 🎯 Design Principles

* **Function over decoration** — every UI element must serve a purpose
* **Low cognitive load** — avoid clutter, reduce decision friction
* **Consistency > creativity** — predictable UI wins
* **Keyboard-first UX** — power users are the target
* **Dark mode is primary, not secondary**

---

## 🎨 Color System

### Core Palette

#### Light Mode

* `--bg-primary`: `#ffffff`

* `--bg-secondary`: `#f8fafc`

* `--bg-tertiary`: `#f1f5f9`

* `--text-primary`: `#0f172a`

* `--text-secondary`: `#334155`

* `--text-muted`: `#64748b`

* `--border`: `#e2e8f0`

* `--border-strong`: `#cbd5f5`

---

#### Dark Mode

* `--bg-primary`: `#0b0f14`

* `--bg-secondary`: `#111827`

* `--bg-tertiary`: `#1f2937`

* `--text-primary`: `#e5e7eb`

* `--text-secondary`: `#9ca3af`

* `--text-muted`: `#6b7280`

* `--border`: `#1f2937`

* `--border-strong`: `#374151`

---

### Accent Colors

* `--accent-primary`: `#6366f1` (Indigo)
* `--accent-hover`: `#4f46e5`
* `--accent-soft`: `#eef2ff`

---

### Semantic Colors

* Success: `#22c55e`
* Error: `#ef4444`
* Warning: `#f59e0b`
* Info: `#3b82f6`

---

## 🔤 Typography

### Font Family

Primary:

* **Inter**
* fallback: system-ui, sans-serif

Optional dev-style font:

* **JetBrains Mono** (for code, JSON, output)

---

### Type Scale

| Token        | Size | Weight | Use              |
| ------------ | ---- | ------ | ---------------- |
| `display-lg` | 36px | 700    | Landing headline |
| `heading-xl` | 28px | 600    | Page title       |
| `heading-lg` | 22px | 600    | Tool titles      |
| `heading-md` | 18px | 600    | Sections         |
| `body-lg`    | 16px | 400    | Main content     |
| `body-md`    | 14px | 400    | Default          |
| `body-sm`    | 13px | 400    | Metadata         |
| `code`       | 13px | 500    | JSON/code        |

---

### Rules

* Headings → semibold (600)
* Body → normal (400)
* Code → monospace
* Avoid bold overuse

---

## 📐 Layout System

### Spacing Scale (4px base)

* 4px / 8px / 12px / 16px / 20px / 24px / 32px / 40px / 64px

---

### Container

* Max width: **1200px**
* Padding: `16px (mobile) → 32px (desktop)`

---

### Grid

* Desktop: 3–4 column tool grid
* Tablet: 2 columns
* Mobile: 1 column

---

## 🌗 Light & Dark Mode Strategy

* System preference by default
* Manual toggle stored in localStorage
* All components must support both modes equally

---

## 🧱 Core Components

---

### 🔘 Buttons

#### Primary

* Background: accent
* Text: white
* Radius: 8px
* Padding: 10px 16px

#### Secondary

* Background: transparent
* Border: 1px solid
* Text: primary

#### Ghost

* No border
* Subtle hover background

---

### 🧾 Cards (Tool Cards)

* Background: `bg-secondary`
* Border: subtle
* Radius: 12px
* Padding: 16px
* Hover:

  * slight scale (1.02)
  * border highlight

---

### ⌨️ Input Fields

* Background: `bg-primary`
* Border: 1px solid
* Radius: 8px
* Padding: 12px
* Focus:

  * border accent
  * no heavy shadow

---

### 🧪 Code Areas (Important)

* Font: JetBrains Mono
* Background:

  * light: `#f8fafc`
  * dark: `#0f172a`
* Scrollable
* Copy button on top-right

---

## 🔍 Navigation

### Top Bar

* Left: Logo (Toolsly)
* Center: Search (Cmd + K)
* Right:

  * Theme toggle
  * GitHub link

---

### Command Palette (CORE FEATURE)

* Trigger: `Cmd + K`
* Features:

  * Search tools
  * Jump to tool
  * Recently used tools

---

## ⚡ Micro Interactions

* Button hover → subtle color shift
* Card hover → lift effect
* Copy action → toast feedback
* Tool load → skeleton UI

---

## 🧠 UX Patterns

### Tool Page Layout

1. Tool title
2. Description
3. Input area
4. Output area
5. Actions (copy, download)

---

### Flow Philosophy

* Input → instant output
* No submit button where possible
* Real-time updates

---

## 📱 Responsive Behavior

### Mobile

* Stack all inputs
* Sticky actions (copy/download)
* Larger tap targets (48px)

---

## 🔥 Signature Features (Design)

* Keyboard-first navigation
* Minimal UI chrome
* Focused tool pages
* No ads, no clutter

---

## ❌ Do’s & Don’ts

### Do

* Keep UI minimal
* Use spacing generously
* Maintain contrast
* Optimize for speed

### Don’t

* Don’t add unnecessary animations
* Don’t overload colors
* Don’t break consistency
* Don’t prioritize looks over usability

---

## 🚀 Future Enhancements

* Workflow chaining UI
* AI assistant panel
* Tool recommendations
* Drag-and-drop pipelines

---

## 🏁 Conclusion

Toolsly’s design is built for **developers who value speed, clarity, and control**.

It is not just visually clean — it is **mentally efficient**.

---

## Workbench v2 (2026) — Decision Log

### Understanding

- **Goal:** Feel like a serious developer workbench (Raycast / Linear / VS Code), not a generic AI landing page.
- **Users:** Developers who paste-transform-copy daily.
- **Non-goals:** Marketing gradients, decorative hero sections, purple accent spam.

### Decisions

| Decision | Alternatives | Why |
|----------|--------------|-----|
| Monochrome dark base (`#09090b`) | Indigo-tinted dark, pure black | Neutral, timeless; accent via contrast not hue |
| White primary buttons | Purple CTA buttons | Reads as tool UI, not SaaS template |
| Left-border nav active state | Filled purple pills | Subtle, scannable, not “startup dashboard” |
| Segmented action bar | Rounded pill toggles with glow | Matches native/macOS control patterns |
| Launcher-style home | Centered hero + gradient | Input-first; copy is functional not promotional |
| Flat cards (border only) | Scale-on-hover + shadow lift | Hover scale reads as AI-generated card grid |
| Syntax colors muted in Monaco | Rainbow JSON theme | Color serves parsing, not decoration |

### Anti-patterns removed

- Gradient backgrounds on tool/home pages
- Dashed “drop zone” borders on smart input
- Duplicate search bars and theme toggles
- Purple icon halos on tool headers
- “Paste. **We route you.**” accent headline split

---

## Midnight Ocean (2026) — Decision Log

### Understanding

- **Goal:** Distinct, modern developer aesthetic without generic AI-SaaS purple gradients.
- **Users:** Same power-user audience; visual identity should feel precise and calm.
- **Non-goals:** Rainbow chrome, decorative stock imagery, per-tool random colors.

### Palette (dark mode primary)

| Token | Value | Role |
|-------|-------|------|
| `--bg-primary` | `#0a0f1a` | App shell, minimap |
| `--bg-secondary` | `#111827` | Panels, cards, Monaco |
| `--accent-primary` | `#06b6d4` | CTA, active nav, icons |
| `--accent-hover` | `#22d3ee` | Links, hover |
| `--accent-soft` | `rgba(6,182,212,0.12)` | Icon wells, active segments |
| `--hero-glow` | `rgba(6,182,212,0.14)` | Home hero radial |

### Decisions

| Decision | Why |
|----------|-----|
| Cyan accent on deep navy | Reads as “terminal / ocean” not startup indigo |
| Lucide icons per tool (`lib/design/tool-icons.tsx`) | Scannable sidebar and grids without emoji |
| Inline SVG hero (`HeroVisual`) | Illustrates paste→detect→transform without stock photos |
| Monaco theme aligned to `#111827` + cyan cursor | Editor feels part of the shell |
| Generator tools use plain text + cyan output | Avoids Monaco minimap hiding single-line UUIDs |

### Files touched

- `styles/globals.css` — tokens, `hero-glow`, `nav-active`, `segmented-control`
- `components/home/home-dashboard.tsx` — two-column hero + `HeroVisual`
- `components/tools/popular-tool-grid.tsx`, `tool-card.tsx`, `app-sidebar.tsx` — icons
- `lib/editor/monaco-theme.ts` — syntax + editor chrome

---
