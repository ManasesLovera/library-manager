# Design System

Reference: [libib.com](https://www.libib.com/) — cloud cataloging tool for books, board games, movies, music, video games. This document defines the visual language for the Library Manager frontend (Reader + Librarian roles), adapted from libib's UI conventions to fit our own product.

## 1. Brand Personality

- Clean, confident, slightly playful — not corporate/enterprise-y.
- High-contrast, editorial typography paired with soft, rounded UI chrome.
- Content (book covers, catalog data) is the hero; UI chrome stays quiet and gets out of the way.
- Generous whitespace over dense data-grid aesthetics, even in librarian/admin views.

## 2. Color Palette

### Core

| Token | Hex | RGB | Usage |
|---|---|---|---|
| `color-ink` | `#03151E` | rgb(3, 21, 30) | Primary text, headings, dark buttons, sidebar active icons |
| `color-teal` | `#0096B5` | rgb(0, 150, 181) | Primary brand accent — primary buttons, links, active states, focus rings |
| `color-teal-tint` | `#EAF3F4` | rgb(234, 243, 244) | Section backgrounds, hover states, subtle panel fills |
| `color-coral` | `#DF6C5E` | rgb(223, 108, 94) | Sparing accent — alerts, "due soon/overdue" indicators, bookmark/save marks |
| `color-white` | `#FEFEFE` | rgb(254, 254, 254) | Page/card backgrounds |

### Derived / Functional

| Token | Value | Usage |
|---|---|---|
| `color-ink-muted` | `color-ink` @ 60% opacity | Secondary text, captions, metadata (author names, timestamps) |
| `color-ink-faint` | `color-ink` @ 12% opacity | Borders, dividers |
| `color-teal-dark` | `#00728A` (darken teal ~15%) | Hover/active state on teal buttons |
| `color-success` | `#2E9E6B` | Loan returned / copy available |
| `color-warning` | `#DF6C5E` (reuse coral) | Overdue loan / reservation expiring |
| `color-danger` | `#C4453A` | Destructive actions, errors |
| `color-bg` | `#FFFFFF` | App background |
| `color-bg-subtle` | `color-teal-tint` | Sidebar, alternate row stripes |

Neutral grays are intentionally minimal — libib's UI leans on ink-at-reduced-opacity rather than a gray scale, which keeps the palette small and consistent. Follow that pattern instead of introducing a separate gray ramp.

## 3. Typography

- **Primary typeface:** Roboto (400, 500, 700, 900). Used for everything — headings, body, UI labels, buttons.
- **Wordmark-only accent:** Open Sans Light (300) — reserved for the app logo/wordmark, not for UI text.
- Load via system font stack fallback: `'Roboto', -apple-system, 'Segoe UI', sans-serif`.

### Scale

| Token | Size | Weight | Line-height | Usage |
|---|---|---|---|---|
| `text-display` | 72px / 44px (mobile) | 900 | 1.0 | Marketing/empty-state hero only |
| `text-h1` | 40px | 800 | 1.15 | Page titles ("My Books", "Catalog") |
| `text-h2` | 28px | 800 | 1.2 | Section headers |
| `text-h3` | 20px | 700 | 1.3 | Card titles, modal titles |
| `text-body` | 16px | 400 | 1.5 | Default body/UI text |
| `text-body-strong` | 16px | 700 | 1.5 | Emphasized inline text, table headers |
| `text-small` | 14px | 400 | 1.4 | Metadata, captions, helper text |
| `text-micro` | 12px | 500 | 1.3 | Badges, tags, pill labels (uppercase optional) |

Headings are always heavy-weight (700–900) and set in `color-ink` — this is the single most distinctive trait of libib's type system: thin body copy against very bold, tightly-leaded headlines.

## 4. Spacing & Layout

8px base unit.

| Token | Value |
|---|---|
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 24px |
| `space-6` | 32px |
| `space-7` | 48px |
| `space-8` | 64px |

- Max content width: `1280px`, centered, `space-5`–`space-6` side gutters.
- Sidebar (librarian/reader app shell): fixed `260px` width on desktop, collapsible on tablet/mobile.
- Section vertical rhythm in marketing/empty states: `space-8` between major sections.

## 5. Shape & Elevation

| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 6px | Inputs, tags/pills-in-table, small chips |
| `radius-md` | 12px | Cards, modals, dropdowns |
| `radius-lg` | 16px | Large feature panels |
| `radius-pill` | 200px (fully rounded) | Buttons, filter chips, status badges |

| Token | Value | Usage |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgba(3,21,30,0.06)` | Cards at rest |
| `shadow-md` | `0 4px 12px rgba(3,21,30,0.10)` | Dropdowns, popovers |
| `shadow-lg` | `0 12px 32px rgba(3,21,30,0.16)` | Modals |

Buttons and filter/search controls are **pill-shaped** (`radius-pill`) — this is a signature libib trait and should carry through consistently rather than mixing pill and rounded-rect buttons.

## 6. Components

### Buttons

- **Primary** — teal bg (`color-teal`), white text, `radius-pill`, weight 700, padding `10px 30px`. Hover → `color-teal-dark`.
- **Secondary / dark** — `color-ink` bg, white text, `radius-pill`. Used for nav-level CTAs (e.g. "Login").
- **Tertiary / ghost** — transparent bg, `color-ink` text, `color-ink-faint` border, `radius-pill`.
- **Destructive** — `color-danger` bg or outline, used for delete/cancel actions (delete book, cancel reservation).
- All buttons: no box-shadow at rest; subtle `shadow-sm` only on raised/floating contexts (e.g. sticky action bar).

### Cards (book/catalog items)

- White background, `radius-md`, `shadow-sm`, hover → `shadow-md` + slight lift.
- Cover image top (2:3 aspect ratio), title (`text-body-strong`), author/subtitle (`text-small`, `color-ink-muted`) below.
- Availability/status as a small pill badge overlaid or below the cover (see Badges).
- Grid: responsive, `4–6` columns desktop, `2` columns mobile, `space-4` gutter.

### Badges / Tags / Pills

- `radius-pill` or `radius-sm`, `text-micro`, padding `2px 10px`.
- Category/genre tags: `color-teal-tint` bg, `color-ink` text.
- Status badges use functional colors at 12–15% opacity background with full-opacity text/icon:
  - Available → `color-success`
  - Reserved / on hold → `color-teal`
  - Borrowed → `color-ink-muted` bg tint
  - Overdue → `color-warning` (coral)

### Forms & Inputs

- White bg, `1px solid color-ink-faint` border, `radius-sm`, padding `10px 14px`.
- Focus state: border → `color-teal`, `0 0 0 3px rgba(0,150,181,0.15)` ring.
- Labels: `text-small`, weight 700, `color-ink`, positioned above field.
- Search input pattern (from libib product UI): pill-shaped, leading magnifier icon, placeholder in `color-ink-muted`.

### Navigation / App Shell

- Left sidebar: `color-white` or `color-bg-subtle`, icon + label nav items, `text-body`.
- Active nav item: `color-teal` icon/text, optional `color-teal-tint` pill background behind the item.
- Top bar: search input (pill), user avatar/menu at right, current library/context label.
- This mirrors libib's actual app chrome (sidebar: Library, Add Items, Lending, Managers, Dashboards, Settings) — our equivalent for Librarian is Catalog, Copies, Loans, Reservations, Users, Reports; for Reader: Browse, My Loans, My Reservations.

### Tables (Librarian CRUD views)

- Minimal borders — rely on `space-3` row padding + `color-ink-faint` 1px row dividers, not cell borders.
- Header row: `text-small`, weight 700, `color-ink-muted`, uppercase optional.
- Row hover: `color-teal-tint` background.
- Row actions (edit/delete) right-aligned, icon-only buttons, revealed on hover on desktop.

### Empty States / Marketing-style Moments

- Large bold headline (`text-h1`/`text-display`), muted supporting copy, single primary pill CTA — matches libib's hero pattern. Use for empty catalog, empty loan history, onboarding.

## 7. Iconography

- Simple, flat, single-weight line icons (not filled/glyph-heavy) — matches libib's minimal open-book logomark and nav icons.
- Icon size: 20px default (nav, buttons), 16px inline with `text-small`.
- Icon color inherits text color; active/interactive icons use `color-teal`.

## 8. Motion

- Keep transitions short and functional: `150ms ease-out` for hover/focus color and shadow changes.
- No decorative animation — libib's own UI is largely static; motion should only clarify state changes (loading, hover, expand/collapse).

## 9. Accessibility Notes

- `color-teal` (#0096B5) on white passes AA for large text/UI components but is borderline for small body text — always pair with `color-ink` for body copy, reserve teal for large text, icons, and interactive elements.
- Maintain visible focus rings (teal glow, defined above) on all interactive elements — don't suppress `:focus-visible`.
- Status must never be conveyed by color alone (e.g. "Overdue" needs the coral badge **and** the word "Overdue", not just a red dot).

## 10. Open Questions / Not Yet Decided

- Frontend framework/library not yet chosen — this document is framework-agnostic (tokens + component intent only).
- Dark mode: out of scope for v1 (libib's own product has none); revisit if requested.
- Illustration/photography style for empty states not yet defined.
