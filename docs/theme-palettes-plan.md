# PrepPilot — Multi-Palette Theme System Plan (Light & Dark)

> **Goal:** Add a **Color Palette selector** in **Settings → Appearance** supporting **13 curated themes** (current **Forest Green** default + the **12 requested palettes**), each with full **Light**, **Dark**, and **System** mode parity.  
> **Single Master File Rule:** Every raw hex / `rgba` color value continues to live **exclusively** inside `apps/web/src/styles/colors.ts`.

---

## 1. Palette Inventory (13 Themes)

Each requested palette defines **8 core Light tokens** in order:
1. `sidebarBg` · 2. `sidebarHover` · 3. `primary` · 4. `accent` · 5. `canvas` · 6. `surface` · 7. `textPrimary` · 8. `textSecondary`

### A. Default (Current PrepPilot Theme)

| ID | Name | Sidebar | Hover | Primary | Accent | Canvas | Surface | Text Primary | Text Secondary |
|---|---|---|---|---|---|---|---|---|---|
| `forest-green` | **Forest Green** *(Default)* | `#3E5935` | `#4A6740` | `#2D9E61` | `#F5D67D` | `#F3F5F2` | `#FFFFFF` | `#1E2820` | `#59665B` |

### B. Primary SaaS Palettes (5)

| ID | Name | Tag | Sidebar | Hover | Primary | Accent | Canvas | Surface | Text Primary | Text Secondary |
|---|---|---|---|---|---|---|---|---|---|---|
| `midnight-blue` | **Midnight Blue** | Professional SaaS *(Pick)* | `#243B53` | `#334E68` | `#3B82F6` | `#06B6D4` | `#F1F5F9` | `#FFFFFF` | `#172B4D` | `#64748B` |
| `royal-purple` | **Royal Purple** | Modern AI Platform *(Pick)* | `#39245F` | `#51358B` | `#805AD5` | `#A78BFA` | `#F5F3FF` | `#FFFFFF` | `#24153F` | `#71658A` |
| `ocean-teal` | **Ocean Teal** | Clean & Premium | `#164E63` | `#155E75` | `#0D9488` | `#2DD4BF` | `#F0FDFA` | `#FFFFFF` | `#134E4A` | `#647C80` |
| `slate-blue` | **Slate Blue** | Minimal & Elegant | `#263449` | `#3B506B` | `#647FA3` | `#8BA6C9` | `#F1F5F9` | `#FFFFFF` | `#1E293B` | `#64748B` |
| `burgundy-rose` | **Burgundy Rose** | Distinctive & Premium | `#4A233A` | `#713A58` | `#A34D78` | `#D48BAA` | `#FAF3F6` | `#FFFFFF` | `#351827` | `#806A76` |

### C. Additional Palettes (7)

| ID | Name | Sidebar | Hover | Primary | Accent | Canvas | Surface | Text Primary | Text Secondary |
|---|---|---|---|---|---|---|---|---|---|
| `indigo-electric` | **Indigo & Electric Blue** | `#252B55` | `#373F8F` | `#4F46E5` | `#818CF8` | `#EEF2FF` | `#FFFFFF` | `#171B3B` | `#64748B` |
| `charcoal-lime` | **Charcoal & Lime** | `#202522` | `#303B34` | `#84CC16` | `#A3E635` | `#F4F7F0` | `#FFFFFF` | `#151B17` | `#68736B` |
| `deep-navy-orange` | **Deep Navy & Orange** | `#172554` | `#1E3A5F` | `#F97316` | `#FB923C` | `#F1F5F9` | `#FFFFFF` | `#0F172A` | `#64748B` |
| `graphite-cyan` | **Graphite & Cyan** | `#202A35` | `#344454` | `#0891B2` | `#22D3EE` | `#ECFEFF` | `#FFFFFF` | `#17212B` | `#64748B` |
| `coffee-gold` | **Coffee & Gold** | `#382B25` | `#594337` | `#B58A45` | `#D6B36A` | `#FAF7F2` | `#FFFFFF` | `#29201C` | `#796E63` |
| `deep-violet-pink` | **Deep Violet & Pink** | `#302044` | `#493064` | `#9333EA` | `#EC4899` | `#FAF5FF` | `#FFFFFF` | `#21152F` | `#75677E` |
| `emerald-mint` | **Emerald & Mint** | `#064E3B` | `#086B52` | `#10B981` | `#6EE7B7` | `#ECFDF5` | `#FFFFFF` | `#052E24` | `#647C70` |

---

## 2. Paired Dark Mode Design Strategy

Every palette automatically generates a cohesive Dark Mode inside `colors.ts` (never a flat black box!):
- **Canvas (`dark.canvas`):** Very deep tinted charcoal derived from the palette's primary hue (e.g., `#0B1220` for Midnight Blue, `#100C1A` for Royal Purple, `#081619` for Ocean Teal).
- **Surface (`dark.surface`):** Elevated one step above canvas for cards/modals/inputs (`backgroundImage: 'none'` on `MuiPaper` so MUI doesn't wash it out).
- **Sidebar & Spotlight (`dark.sidebarBg`):** Distinct elevated dark-tinted brand surface separated with `1px solid var(--pp-border-default)`.
- **Primary & Accent:** Brightened slightly where needed for WCAG AA contrast on dark cards, with dark readable `contrastText` on bright buttons (e.g., **Charcoal & Lime** `#A3E635` button uses dark ink `#151B17`, not white!).
- **Semantic Status Colors:** Keep `success`, `warning`, `danger`, `info` consistent and readable across all 13 palettes so status pills and the global Snackbar always retain clear meaning.
- **Third-Party Widgets:** Monaco Editor (`MONACO_COLORS`), FullCalendar (`FULLCALENDAR_COLORS`), Recharts (`chart1`–`chart5`), and TipTap all automatically pull from the active palette + mode!

---

## 3. Architecture Changes (Minimal & Clean)

### 3.1 Shared Packages
- `packages/shared-types/src/index.ts`:
  - Add `ColorPaletteId` union of all 13 IDs.
- `packages/shared-types/src/auth.ts`:
  - Add optional `colorPalette?: ColorPaletteId` on `UserPreferencesDTO` (default `'forest-green'`).
- `packages/validation/src/auth.ts`:
  - Add `colorPaletteSchema` enum and include optional `colorPalette` on `updateSettingsSchema`.

### 3.2 Backend (`apps/api`)
- `apps/api/src/modules/users/userProfile.model.ts`:
  - Add `preferences.colorPalette` field with enum of 13 IDs, default `'forest-green'`.
- `apps/api/src/modules/users/users.service.ts` & `utils/dtoMappers.ts`:
  - Persist and return `preferences.colorPalette`.
- No migration needed — existing user documents gracefully default to `'forest-green'`.

### 3.3 Frontend (`apps/web`)
- `apps/web/src/styles/colors.ts` *(single master color file)*:
  - Export `COLOR_PALETTE_LIST` metadata (`id`, `name`, `group`, `description`, `swatches: [sidebarBg, primary, accent, canvas]`) for rendering preview cards in Settings **without** hardcoding hex anywhere else.
  - Export `buildPaletteTokens(paletteId: ColorPaletteId, mode: ResolvedThemeMode)` returning complete light/dark token sets (surfaces, sidebar active gradient & bar, code blocks, charts, progress track, status pills, shadows).
  - Export `getMonacoColors(paletteId, mode)` and `getFullCalendarColors(paletteId, mode)`.
- `apps/web/src/styles/theme.ts`:
  - Change signature to `createPrepPilotTheme(mode: ResolvedThemeMode, paletteId: ColorPaletteId)`.
  - Inject all `--pp-*` CSS variables dynamically whenever **either** `mode` or `paletteId` changes.
- `apps/web/src/app/store/themeStore.ts`:
  - Store `colorPalette` alongside `preference` (`light | dark | system`) and `resolvedMode`.
  - Persist `pp-color-palette` in `localStorage` for instant zero-flash startup and sync from `userProfiles.preferences.colorPalette` on login/refresh.
- `apps/web/index.html`:
  - Update pre-hydration inline script to set both `data-theme` and `data-palette`.
- `apps/web/src/app/providers/AppProviders.tsx`:
  - Pass both `resolvedMode` and `colorPalette` to `createPrepPilotTheme(resolvedMode, colorPalette)`.
- `apps/web/src/pages/settings/SettingsPage.tsx`:
  - Keep the **Mode** selector (`Light`, `Dark`, `System`).
  - Add a **Color Palette** section grouped into:
    - **Default** (`Forest Green`)
    - **Recommended SaaS Palettes** (`Midnight Blue`, `Royal Purple`, `Ocean Teal`, `Slate Blue`, `Burgundy Rose`)
    - **More Palettes** (`Indigo & Electric Blue`, `Charcoal & Lime`, `Deep Navy & Orange`, `Graphite & Cyan`, `Coffee & Gold`, `Deep Violet & Pink`, `Emerald & Mint`)
  - Each palette renders as an accessible card showing a **mini live preview** (4 color swatch dots + subtle sidebar/accent bar + name + selected checkmark).
  - Clicking a palette applies immediately, persists via `PATCH /api/v1/users/me/settings`, and triggers global `snackbar.success(...)`!
- Update `CalendarPage.tsx`, `CodeEditorPanel.tsx`, `DashboardPage.tsx`, and `AnalyticsPage.tsx` to read `colorPalette` + `resolvedMode` from `useThemeStore`.

---

## 4. Ordered Implementation Checklist

- [ ] Add `ColorPaletteId` type and `colorPaletteSchema` to shared packages.
- [ ] Add `preferences.colorPalette` to Mongoose `UserProfile` model, mapper, and `users.service.ts`.
- [ ] Expand `apps/web/src/styles/colors.ts` with all 13 Light + Dark palettes, `COLOR_PALETTE_LIST`, and Monaco/FullCalendar builders.
- [ ] Update `theme.ts`, `themeStore.ts`, `index.html`, and `AppProviders.tsx` to apply palette + mode dynamically.
- [ ] Update `DashboardPage.tsx`, `AnalyticsPage.tsx`, `CalendarPage.tsx`, and `CodeEditorPanel.tsx` to react to palette changes.
- [ ] Build the interactive **Color Palette** selector grid in `SettingsPage.tsx` (grouped with mini swatches & active state).
- [ ] Update `docs/ui-consistency.md` and `docs/implementation-status.md`.
- [ ] Run tests: palette persistence API test, hex color audit (`0` stray hex outside `colors.ts`), `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build`.

---

## 5. Verification Criteria

- [ ] All 13 palettes render cleanly in **both Light and Dark modes** with readable contrast.
- [ ] Switching palette updates Sidebar, active gold/accent bar, buttons, KPI icons, Recharts charts, FullCalendar, and Monaco Editor **immediately without reload**.
- [ ] Chosen palette + mode persist in MongoDB across logout/login and browser refresh (zero flash).
- [ ] `0` raw hex colors exist outside `apps/web/src/styles/colors.ts`.
- [ ] `typecheck`, `lint`, `test`, and `build` all pass.
