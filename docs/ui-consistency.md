# PrepPilot — UI Consistency & Design System Specification

> **Purpose:** Single source of truth for PrepPilot's visual identity, **Light & Dark theme system**, layout structure, component styling, and page-level consistency.  
> **Reference Aesthetic:** Calm, organic **forest-green & warm-neutral learning workspace** (deep forest sidebar, soft mist canvas, crisp rounded cards, emerald data charts, warm gold active highlights, and a single forest-green spotlight card).  
> **Theme Support:** Full parity across **Light**, **Dark**, and **System** (`prefers-color-scheme`) modes — synced with `userProfiles.preferences.theme`.  
> **Stack Alignment:** React + TypeScript + Material UI (MUI) + Recharts + Monaco Editor + TipTap + FullCalendar + `lucide-react`.  
> **Blueprint Alignment:** Follows [PrepPilot_Coding_Agent_Blueprint.md](../PrepPilot_Coding_Agent_Blueprint.md) §7, §17.

---

## 1. Visual Identity & Core Principles

1. **Equal Light & Dark Parity:** Every surface, border, chart, badge, modal, code block, and third-party widget (Monaco, TipTap, FullCalendar, Recharts) must look intentional and pass contrast checks in **both** Light and Dark modes.
2. **Calm Study Workspace:** Botanical forest-green chrome + low-glare reading canvas reduce eye strain during long DSA and coding sessions.
3. **Hierarchy Through Surface Contrast:** Deep forest-green sidebar frames a calm main canvas populated by softly elevated cards.
4. **One Spotlight Moment per Screen:** Use the inverted forest spotlight card sparingly (max 1 per major view, e.g., *Continue Learning / Revisions Due* on Dashboard).
5. **Restrained Accent Discipline:**
   - **Emerald** → primary brand mark, CTAs, positive trends, active statuses, primary chart series, progress fills.
   - **Warm Gold** → active sidebar indicator, streak/milestone badges, spotlight highlight.
   - **Coral** → overdue tasks, errors, negative deltas, destructive actions.
6. **Data Readability First:** Metrics, timers, counts, and durations always use `font-variant-numeric: tabular-nums`. Content-heavy surfaces (Lessons, Notes, IDE, Calendar) avoid decorative textures.
7. **Accessible by Default:** WCAG AA contrast (≥4.5:1 body text, ≥3:1 large text/UI), never rely on color alone for status, visible keyboard focus rings, and `prefers-reduced-motion` support.

---

## 2. Single Master Color File & Paired Tokens (Light & Dark Parity)

> **Hard Rule:** **`apps/web/src/styles/colors.ts`** is the **only** file in the frontend allowed to define raw hex or `rgba(...)` color values.  
> It exports `COLOR_PALETTE`, `MONACO_COLORS`, and `FULLCALENDAR_COLORS` for both `light` and `dark` modes. Feature components, pages, and third-party widgets must consume `var(--pp-*)` CSS custom properties or imports from `colors.ts` — never scatter hex values across files.

### 2.1 Surfaces, Chrome & Typography

| Token | Light Theme | Dark Theme | Usage |
|---|---|---|---|
| `--pp-backdrop-auth` | `#94A682` | `#0C120E` | Optional muted backdrop behind `/login` & `/register` card |
| `--pp-sidebar-bg` | `#3E5935` | `#18241B` | Persistent left sidebar & spotlight card |
| `--pp-sidebar-hover` | `#4A6740` | `#213025` | Sidebar item hover |
| `--pp-sidebar-active-bg` | `#536E49` | `#2A3E2F` | Active sidebar pill & spotlight top strip |
| `--pp-sidebar-border` | `#526D48` | `#2E4133` | Dividers inside sidebar & spotlight card |
| `--pp-sidebar-text` | `#F4F7F3` | `#ECF2EC` | Sidebar labels & spotlight heading |
| `--pp-sidebar-text-muted` | `#C3D1BE` | `#9FB0A1` | Sidebar section headers (`MAIN MENU`, `ACCOUNT`) |
| `--pp-sidebar-active-text` | `#F5D67D` | `#F5D67D` | Active nav item text & icon (warm gold) |
| `--pp-bg-canvas` | `#F3F5F2` | `#101712` | Main app workspace background |
| `--pp-bg-surface` | `#FFFFFF` | `#17211A` | Cards, search bars, popovers, dialogs, tooltips |
| `--pp-bg-subtle` | `#F1F5F0` | `#1E2B21` | Table header strip, row hover, neutral chips |
| `--pp-bg-icon-tint` | `#ECF2EB` | `#223226` | Circular tinted icon container on KPI cards |
| `--pp-icon-kpi` | `#3E5935` | `#74DB9F` | Icon stroke inside KPI icon circles |
| `--pp-bg-skeleton` | `#E8EDE7` | `#1F2D23` | Loading skeleton base color |
| `--pp-border-default` | `#E3E9E2` | `#28372C` | Default card borders & row dividers |
| `--pp-border-strong` | `#D1DBD0` | `#35483A` | Input borders, outlined buttons, date pills |
| `--pp-text-primary` | `#1E2820` | `#EDF2ED` | Page titles, KPI values, primary text |
| `--pp-text-secondary` | `#59665B` | `#A5B4A7` | Labels, metadata, table column headers |
| `--pp-text-tertiary` | `#7A867C` | `#7E8F81` | Placeholders, disabled text, axis ticks |
| `--pp-code-bg` | `#1B2620` | `#0D1410` | Fenced lesson/note code blocks (comfortable low-glare) |
| `--pp-code-border` | `#2B3B31` | `#26362B` | Code block border |
| `--pp-code-text` | `#E8F0EA` | `#E8F0EA` | Default code block foreground |
| `--pp-inline-code-bg` | `#EAF0E9` | `#223127` | Inline `` `code` `` background |
| `--pp-inline-code-text` | `#27422F` | `#9DE0B7` | Inline `` `code` `` text |

### 2.2 Accents, Status Pills & Charts

| Token | Light Theme | Dark Theme | Usage |
|---|---|---|---|
| `--pp-accent-emerald` | `#2D9E61` | `#43B877` | Brand mark, primary CTA, chart stroke, progress fill |
| `--pp-accent-emerald-hover` | `#248350` | `#55C787` | Primary CTA hover |
| `--pp-accent-emerald-text` | `#FFFFFF` | `#0D1912` | High-contrast text on primary emerald button |
| `--pp-accent-gold` | `#D4A231` | `#F2CF73` | Streak icon, trophy/rank badge, spotlight star |
| `--pp-accent-gold-bg` | `#FDF4DC` | `rgba(242, 207, 115, 0.14)` | Subtle gold icon/badge tint |
| `--pp-status-success-bg` | `#E6F5EC` | `rgba(67, 184, 119, 0.16)` | `Completed` / `Accepted` / `Active` / `Easy` pill bg |
| `--pp-status-success-text` | `#1A7544` | `#74DB9F` | Success pill text |
| `--pp-status-warning-bg` | `#FDF4DC` | `rgba(242, 207, 115, 0.16)` | `In Progress` / `Medium` / `Due Today` pill bg |
| `--pp-status-warning-text` | `#8C630A` | `#F5D67D` | Warning pill text |
| `--pp-status-danger-bg` | `#FCEBE9` | `rgba(224, 102, 92, 0.18)` | `Overdue` / `Wrong Answer` / `Hard` / `Error` pill bg |
| `--pp-status-danger-text` | `#A93730` | `#F29B94` | Danger pill text |
| `--pp-status-info-bg` | `#EAF1F5` | `rgba(110, 168, 204, 0.16)` | `Scheduled` / `Revision` / `Planned` pill bg |
| `--pp-status-info-text` | `#355A73` | `#9ECAE6` | Info pill text |
| `--pp-chart-series-1` | `#2D9E61` | `#43B877` | Primary chart series |
| `--pp-chart-series-2` | `#3E5935` | `#8AB87E` | Secondary comparison series |
| `--pp-chart-series-3` | `#D4A231` | `#F2CF73` | Revision / medium / streak series |
| `--pp-chart-series-4` | `#C94A42` | `#E87A72` | Overdue / hard / dropped series |
| `--pp-chart-series-5` | `#4F7B94` | `#7CB3D4` | Supplementary category |
| `--pp-chart-area-top` | `rgba(45, 158, 97, 0.28)` | `rgba(67, 184, 119, 0.30)` | Area chart gradient top stop |
| `--pp-chart-area-bottom` | `rgba(45, 158, 97, 0.02)` | `rgba(67, 184, 119, 0.02)` | Area chart gradient bottom stop |
| `--pp-chart-grid` | `#E8EDE7` | `#243328` | Subtle horizontal chart gridlines |
| `--pp-progress-track` | `#E6ECE5` | `#243328` | Linear progress bar track |
| `--pp-focus-ring` | `#2D9E61` | `#55C787` | `:focus-visible` outline (`2px solid`, `2px` offset) |
| `--pp-shadow-card` | `0 2px 10px rgba(30, 40, 32, 0.035)` | `none` | Card resting shadow |
| `--pp-shadow-popover` | `0 8px 24px rgba(30, 40, 32, 0.10)` | `0 10px 28px rgba(0, 0, 0, 0.45)` | Dropdown, tooltip, dialog shadow |
| `--pp-shadow-spotlight` | `0 4px 16px rgba(62, 89, 53, 0.18)` | `0 4px 18px rgba(0, 0, 0, 0.35)` | Spotlight card shadow |

---

## 3. Theme Switching, System Mode & Persistence

1. **Three User Options:** `light`, `dark`, and `system` (follows `window.matchMedia('(prefers-color-scheme: dark)')`).
2. **No Flash of Wrong Theme (FOUC):**
   - Set `data-theme="light" | "dark"` on `<html>` before React hydrates using a tiny inline script reading `localStorage.getItem('pp-theme-preference')`.
   - Once authenticated, reconcile with `userProfiles.preferences.theme` from the API (source of truth) and update the local cache.
3. **TopBar Quick Toggle:** Clicking the `Sun` / `Moon` icon button toggles cleanly between Light and Dark (`aria-label="Switch to dark theme"` / `"Switch to light theme"`), persists to `PATCH /api/v1/users/me/settings` when signed in, and applies immediately with zero reload.
4. **Settings Page Selector:** Expose all three modes (`Light`, `Dark`, `System`) as visual preview cards in `/settings`.
5. **Respect `prefers-reduced-motion`:** Use brief subtle transitions (`150ms ease`) for hover/theme changes only when motion is allowed; disable transitions under reduced motion.

---

## 4. Typography

- **Primary UI Font:** `Plus Jakarta Sans` or `Inter` (fallback: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`). Weights `400`, `500`, `600`, `700`.
- **Monospace Code Font:** `JetBrains Mono` (fallback: `Fira Code, ui-monospace, SFMono-Regular, monospace`).

| Role | Size | Weight | Line Height | Notes |
|---|---|---|---|---|
| Page Title (`h1`) | `22px–24px` | `700` | `1.25` | Letter-spacing `-0.02em` |
| KPI Value | `22px–26px` | `700` | `1.15` | Always `tabular-nums` |
| Card Title (`h2`) | `15px–16px` | `600` | `1.35` | Single concise line |
| Sidebar Section Label | `11px` | `600` | `1.2` | Tracked `0.04em` |
| Body / Table Cell | `13.5px–14px` | `400–500` | `1.5` | Lesson prose: `15px–16px`, `line-height: 1.7` |
| KPI Label / Meta | `12px–12.5px` | `500` | `1.35` | `var(--pp-text-secondary)` |
| Status Pill | `11.5px–12px` | `600` | `1.2` | `white-space: nowrap` |
| Code Block | `13px` | `400` | `1.6` | Monospace |
| Chart Axis Ticks | `11px` | `500` | `1.2` | `var(--pp-text-tertiary)` |

---

## 5. Spacing, Shape & Responsive Breakpoints

### 5.1 Spacing (`4px` base)
- Micro gaps (icon–label, pill padding): `4px`, `6px`, `8px`
- Component inner padding: `12px`, `16px`, `20px` (`24px` on auth/lesson reading card)
- Card grid gutter: `16px` (mobile/tablet), `20px` (desktop)
- Page padding: `16px` (mobile), `24px` (desktop)
- Max reading width (Lessons & Notes): `78ch–82ch`

### 5.2 Border Radius
| Element | Radius |
|---|---|
| Major cards (Chart, Table, Spotlight, Lesson, Modals) | `16px` |
| KPI Stat Cards | `14px` |
| Sidebar active pill & dropdown menus | `10px` |
| Outlined date-range / action buttons | `8px` |
| Global search, table search, status pills, avatars | `9999px` |
| Inline code & thumbnails | `6px–8px` |

### 5.3 Breakpoints (MUI)
| Breakpoint | Width | Layout Behavior |
|---|---|---|
| `xs` | `< 600px` | Drawer sidebar, 1-col KPIs, stacked charts, scrollable tables |
| `sm` | `600px–899px` | Drawer sidebar, 2-col KPIs, stacked charts |
| `md` | `900px–1199px` | Collapsible sidebar/drawer, 3-col KPIs, 2-col charts |
| `lg` | `1200px–1439px` | Fixed `236px` sidebar, 5-col KPI row, 50/50 charts, 68/32 bottom row |
| `xl` | `≥ 1440px` | Fixed `248px` sidebar, 5-col KPI row |

---

## 6. Layout Shell Specification

### 6.1 Persistent Left Sidebar (`var(--pp-sidebar-bg)`)
- **Width:** `240px` desktop (`236px–248px`), `264px` mobile drawer.
- **Brand Header (`68px`):** Rounded emerald mark (`32px × 32px`, `10px` radius, `var(--pp-accent-emerald)`) + crisp `PrepPilot` wordmark (`17px`, `var(--pp-sidebar-text)`).
- **Nav Grouping:**
  - **Main Menu:** `Dashboard`, `Learning Roadmaps`, `Study Calendar`, `Coding Practice`, `Online IDE`, `My Notes`
  - **Review & Growth:** `Revision Center`, `Analytics` *(hide or label `Soon` for `Interviews` until Phase 10; no dead buttons)*
  - **Account (bottom-pinned):** `Settings`, `Log Out`
- **Shape (Desktop):** Floating rounded forest-green panel (`border-radius: 16px`, inset `12px` from viewport top/left/bottom) with `box-shadow: var(--pp-shadow-spotlight)`.
- **Item Style:** Full-width edge-to-edge row, height `40px`, `18px` `lucide-react` icon (`strokeWidth={1.75}`), optional right `ChevronDown` for collapsible sub-menus.
- **Active Item (matches reference):** `4px` warm gold left vertical accent bar (`var(--pp-sidebar-active-bar)`) + horizontal gold-to-transparent fade (`var(--pp-sidebar-active-gradient)`), text & icon `var(--pp-sidebar-active-text)` (`#F5D67D`), weight `600`.
- **Hover Item:** Background `var(--pp-sidebar-hover)`.
- **Section Labels:** Muted Title Case (`Main Menu`, `Account`), `var(--pp-sidebar-text-muted)`.

### 6.2 Top Header Bar (`68px` height)
- Blends seamlessly into `var(--pp-bg-canvas)`.
- **Left:** Mobile drawer trigger (`< lg`) + Pill global search input (`min(340px, 100%)`, `var(--pp-bg-surface)`, `border: 1px solid var(--pp-border-strong)`, `9999px` radius, leading search icon, muted `Ctrl K` hint).
- **Right:**
  - Active Study Timer pill *(only when a session is running, Phase 08)*
  - Circular Notification / Revision bell (`40px`, `var(--pp-bg-surface)`, hairline border, coral count badge when `> 0`)
  - Theme toggle icon button (`Sun` / `Moon`, `aria-label` updates dynamically)
  - Profile cluster (`36px` avatar + user name + muted subtitle + chevron dropdown: `Settings`, `Log Out`)

---

## 7. Core Component Specs (Theme-Aware)

### 7.1 KPI Stat Card
- `background: var(--pp-bg-surface)`, `border: 1px solid var(--pp-border-default)`, `box-shadow: var(--pp-shadow-card)`, `border-radius: 14px`, `padding: 16px 18px`.
- Horizontal flex (`gap: 14px`):
  - Left: `44px` circle (`var(--pp-bg-icon-tint)`) with `20px` icon in `var(--pp-icon-kpi)` (use `var(--pp-accent-gold)` on `var(--pp-accent-gold-bg)` for the *Current Streak* card).
  - Right: label (`12px`, `var(--pp-text-secondary)`) above value (`22px–24px`, bold, `tabular-nums`, `var(--pp-text-primary)`).

### 7.2 Chart Card (Recharts)
- `background: var(--pp-bg-surface)`, `border: 1px solid var(--pp-border-default)`, `border-radius: 16px`, `padding: 20px`.
- Header: Title + optional delta pill left; dot legend + outlined date-range selector right.
- Styling: `type="monotone"` smooth area curves, vertical gradient (`--pp-chart-area-top` → `--pp-chart-area-bottom`), subtle horizontal gridlines (`--pp-chart-grid`), no vertical lines, crisp hover band.
- Tooltip: `var(--pp-bg-surface)` fill, `1px solid var(--pp-border-default)`, `var(--pp-shadow-popover)`, `10px` radius, `var(--pp-text-primary)` text.

### 7.3 Data Table Card
- `background: var(--pp-bg-surface)`, `border: 1px solid var(--pp-border-default)`, `border-radius: 16px`, `padding: 20px`.
- Header: Title left + pill search input right (`height: 36px`, `max-width: 220px`, `var(--pp-bg-surface)`).
- Header Row: `var(--pp-bg-subtle)`, `12px` semibold `var(--pp-text-secondary)`, subtle sort indicators.
- Body Rows: `52px–56px` min height, bottom border `1px solid var(--pp-border-default)`, hover `var(--pp-bg-subtle)`.
- Trailing Action: Outlined pill (`border-radius: 9999px`, `height: 30px`, `border: 1px solid var(--pp-border-strong)`, `var(--pp-text-primary)`).

### 7.4 Spotlight Card *(Max 1 per view)*
- `background: var(--pp-sidebar-bg)`, `color: var(--pp-sidebar-text)`, `border-radius: 16px`, `padding: 20px`, `box-shadow: var(--pp-shadow-spotlight)`.
- Add `border: 1px solid var(--pp-border-default)` in Dark mode for crisp edge separation.
- Top Highlight Strip: `var(--pp-sidebar-active-bg)`, `12px` radius, `14px` padding — primary focus item (e.g., *Current Topic*, progress `%`, gold streak badge, **Continue** button).
- Sub-list below: up to 3–4 items divided by `1px solid var(--pp-sidebar-border)`.

### 7.5 Buttons
| Variant | Style (Both Modes via Tokens) |
|---|---|
| Primary | `bg: var(--pp-accent-emerald)`, `hover: var(--pp-accent-emerald-hover)`, `color: var(--pp-accent-emerald-text)`, `radius: 10px` |
| Secondary / Outlined | `bg: var(--pp-bg-surface)`, `border: 1px solid var(--pp-border-strong)`, `color: var(--pp-text-primary)`, `radius: 8px–10px` |
| Row Action Pill | `bg: transparent`, `border: 1px solid var(--pp-border-strong)`, `color: var(--pp-text-primary)`, `radius: 9999px`, `height: 30px` |
| Ghost / Icon | `bg: transparent`, hover `var(--pp-bg-subtle)`, required `aria-label` |
| Destructive | Subtle: `var(--pp-status-danger-bg)` / `var(--pp-status-danger-text)`; Confirm dialog: solid `#C94A42` + `#FFFFFF` |

### 7.6 States (Required on Every Screen)
- **Loading:** Shimmer skeletons using `var(--pp-bg-skeleton)` matching real card/row layout.
- **Empty:** Soft circular icon (`48px`, `var(--pp-bg-icon-tint)`), concise title, 1-line helper text, 1 clear primary CTA.
- **Error:** Clean inline card with subtle coral border, human-readable message, and `Retry` button.
- **Autosave Pill (Notes):** `Unsaved`, `Saving…`, `Saved`, `Error (Retry)`, `Conflict`.

### 7.7 Global Snackbar & Validation Feedback

PrepPilot uses **one global Snackbar system** mounted once in `AppProviders`:

- **Store & helper:** `apps/web/src/app/store/snackbarStore.ts` (Zustand queue + imperative `snackbar` API).
- **UI host:** `apps/web/src/components/common/GlobalSnackbar.tsx` (MUI `Snackbar` + `Alert` styled strictly with `var(--pp-status-*-bg/text/border)` and `lucide-react` icons).
- **Never** create ad-hoc toast state or inline `<Alert>` validation banners for form submission errors — use `snackbar` alongside field-level `error` / `helperText` props on `TextField`.

| Helper | Severity | Auto-hide | ARIA |
|---|---|---|---|
| `snackbar.success(message, title?)` | `success` | `3500ms` | `role="status"`, `aria-live="polite"` |
| `snackbar.info(message, title?)` | `info` | `3500ms` | `role="status"`, `aria-live="polite"` |
| `snackbar.warning(message, title?)` | `warning` | `5000ms` | `role="status"`, `aria-live="polite"` |
| `snackbar.error(message, title?)` | `error` | `5000ms` | `role="alert"`, `aria-live="assertive"` |
| `snackbar.validation(zodErrorOrMsg, title?)` | `error` | `5000ms` | Formats first Zod issue cleanly |

- **Placement:** `top-right` on desktop (`sm+`), `bottom-center` on mobile (`xs`).
- **Deduplication & Queue:** Consecutive identical messages are deduplicated; distinct rapid notifications queue cleanly.
- **Dismissal:** Close button (`aria-label="Dismiss notification"`), Escape key, clickaway ignored so validation errors are never lost accidentally.

---

## 8. Third-Party Widget Theming (Light & Dark Sync)

| Library | Light Mode | Dark Mode |
|---|---|---|
| **Monaco Editor** | Custom `preppilot-light` theme: editor bg `#FFFFFF`, gutter `#F6F8F5`, line highlight `#EFF4EE`, forest/emerald token highlights | Custom `preppilot-dark` theme: editor bg `#0D1410`, gutter `#131C16`, line highlight `#1A271F`, soft mint/gold/sage syntax tokens |
| **TipTap Editor** | `var(--pp-bg-surface)` editor, `var(--pp-border-default)` table lines, `var(--pp-code-bg)` code blocks, emerald links (`#1A7544`) | Same tokens auto-adapt; ensure link color `#74DB9F` and blockquote border `#35483A` |
| **FullCalendar** | Override `--fc-border-color`, `--fc-page-bg-color`, `--fc-today-bg-color` (`#F1F5F0`), `--fc-button-active-bg-color` (`#3E5935`) | Override `--fc-border-color: #28372C`, `--fc-page-bg-color: #17211A`, `--fc-today-bg-color: #1E2D22`, `--fc-neutral-bg-color: #1E2B21`, text `#EDF2ED` |
| **Recharts** | Use `--pp-chart-series-*`, `--pp-chart-grid`, `--pp-text-tertiary` ticks, custom Tooltip component | Automatically switches when reading active MUI theme / CSS variables |

---

## 9. Page-by-Page Consistency Map

| Page | Layout Pattern |
|---|---|
| **Login / Register** | Centered card (`max-width: 440px`, `20px` radius) over `var(--pp-backdrop-auth)` with PrepPilot logo above form + subtle theme toggle corner button. |
| **Dashboard (`/dashboard`)** | 5 KPI cards → 2 equal Recharts cards (`Weekly Study Activity`, `Problems & Topics Progress`) → 68/32 row (`Today's Tasks & Recent Activity` table + inverted Spotlight card). |
| **Roadmaps (`/roadmaps`)** | 2–3 col grid of Path cards with icon badge, level/effort pills, linear emerald progress bar (`--pp-progress-track`), and `Continue` / `Enroll` button. |
| **Path Detail (`/roadmaps/:pathSlug`)** | Summary header card + expandable Module cards containing ordered Topic rows (status pill, difficulty pill, minutes, `Open`). |
| **Topic Learning (`/learn/:pathSlug/:topicSlug`)** | Wide Lesson reader card (`max-width: 80ch`, `var(--pp-code-bg)` code blocks) + sticky right rail (`Topic Progress` checklist + `Add Note` / `Schedule` / `Practice` links). |
| **Notes (`/notes`, `/notes/:noteId`)** | 3-pane desktop flow: Notebook filter list + searchable Note list + TipTap editor with quiet toolbar, tags, favorite star, and autosave pill. |
| **Online IDE (`/ide`)** | Split-pane cards: Monaco (`preppilot-light`/`dark`) left + `Stdin / Output / Errors / Snippets` tabbed card right; toolbar with `Run`, `Save`, `Reset`, `Settings`. |
| **Coding Practice (`/practice`)** | Data Table Card with search + filter pills (`Topic`, `Difficulty`, `Status`), status/difficulty pills, and `Solve` action pill. |
| **Problem Detail (`/practice/:problemSlug`)** | Split-pane: Description/Hints/Editorial/Submissions left + Monaco & Run/Submit tray right (`Submit` = primary emerald, `Run` = outlined). |
| **Study Calendar (`/calendar`)** | Theme-synced FullCalendar card + right-side `Overdue & Unscheduled` card; pastel event pills mapped by task type. |
| **Revision Center (`/revision`)** | 3 summary KPI cards (`Due Today`, `Overdue`, `Upcoming`) + Queue Table Card with difficulty rating dialog. |
| **Analytics (`/analytics`)** | KPI strip + Recharts cards (`Study Minutes`, `Path Completion`, `Problem Difficulty`) using `--pp-chart-series-*`. |
| **Settings (`/settings`)** | Stacked cards: `Profile`, `Study Preferences & Timezone`, `Appearance` (**Light / Dark / System** visual selector cards). |

---

## 10. MUI Theme Wiring (`apps/web/src/styles/theme.ts`)

`theme.ts` **imports** `COLOR_PALETTE` from `./colors` (zero duplicated hex values) and injects all `--pp-*` CSS variables via `MuiCssBaseline`:

```ts
import { createTheme } from '@mui/material/styles';
import type { ResolvedThemeMode } from '@preppilot/shared-types';
import { COLOR_PALETTE } from './colors';

export const createPrepPilotTheme = (mode: ResolvedThemeMode) => {
  const t = COLOR_PALETTE[mode];

  return createTheme({
    palette: {
      mode,
      primary: {
        main: t.emerald,
        dark: t.emeraldHover,
        contrastText: t.emeraldText,
      },
      secondary: {
        main: t.sidebarBg,
        contrastText: t.sidebarText,
      },
      warning: { main: t.gold },
      error: { main: t.danger },
      background: { default: t.canvas, paper: t.surface },
      divider: t.border,
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
        disabled: t.textTertiary,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            colorScheme: mode,
            // Maps every token in COLOR_PALETTE[mode] to --pp-* custom properties
            '--pp-sidebar-bg': t.sidebarBg,
            '--pp-bg-canvas': t.canvas,
            '--pp-bg-surface': t.surface,
            '--pp-status-success-bg': t.successBg,
            '--pp-status-success-text': t.successText,
            '--pp-status-success-border': t.successBorder,
            // ...all remaining tokens from apps/web/src/styles/colors.ts
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
    },
  });
};
```

> **Note on MUI Dark Mode:** Setting `backgroundImage: 'none'` on `MuiPaper` prevents MUI's default elevation white-overlay gradient from washing out `#17211A` cards in Dark Mode. See [apps/web/src/styles/colors.ts](../apps/web/src/styles/colors.ts) and [apps/web/src/styles/theme.ts](../apps/web/src/styles/theme.ts) for the full live implementation.

---

## 11. UI Do / Don't Checklist

### Do
- Always use `var(--pp-*)` CSS custom properties or MUI theme tokens in every component.
- Verify **Light**, **Dark**, and **System** modes whenever creating or changing a screen.
- Sync Monaco, TipTap, FullCalendar, and Recharts explicitly when the theme switches.
- Keep `tabular-nums` on KPIs, timers, durations, dates, ranks, and table counts.
- Pair status colors with readable text (and optional icon).
- Provide loading skeletons, empty states, and inline retry error states.

### Don't
- Don't hardcode `#FFFFFF`, `#000000`, or light-only borders inside feature components.
- Don't let MUI's default dark-mode Paper overlay wash out cards.
- Don't introduce unrelated neon accents (electric blue, purple, magenta) into the forest/sage palette.
- Don't add heavy glassmorphism or busy patterns behind Lessons, Notes, or the IDE.
- Don't leave unstyled default blue FullCalendar buttons or bright white Monaco editors inside Dark mode.
- Don't ship dead placeholder buttons.

---

## 12. PR / Phase UI Review Checklist

- [ ] Matches forest-green sidebar + soft mist canvas (Light) and deep pine-charcoal (Dark).
- [ ] Zero hardcoded hex colors outside `apps/web/src/styles/colors.ts` (all components use `var(--pp-*)` or `COLOR_PALETTE`).
- [ ] All form validations, API errors, and action confirmations use the global `snackbar` (`apps/web/src/app/store/snackbarStore.ts`).
- [ ] `Light`, `Dark`, and `System` modes switch cleanly with **zero flash of wrong theme** on reload.
- [ ] Monaco, TipTap, FullCalendar, and Recharts all adapt properly in both Light and Dark modes.
- [ ] WCAG AA contrast verified in both modes; icons consistently from `lucide-react` with `aria-label` on icon-only controls.
- [ ] Responsive at desktop (`1440px`), tablet (`768px`), and mobile (`390px`).
- [ ] Loading, empty, success, and error states implemented.
- [ ] Focus rings visible via keyboard `Tab`; `prefers-reduced-motion` respected.
