# Settings Page — Design Spec

Overview
- Page: `FrontEnd/Admin/HTML/Setting.html`
- Purpose: Admin configuration for the School Management System. Categorized settings, searchable options, toggles, forms, and confirmation dialogs.

Design tokens
- Primary color: #1e40af
- Accent: #3b82f6
- Surface: #ffffff
- Background: #f6f8ff
- Text: #0f172a
- Muted: #6b7280

Layout
- Two-column layout: left sidebar (260px) with categories and inline search, right content area with header, actions, and panels.
- Responsive: sidebar hidden under 920px; panels stack vertically.

Components
- Sidebar category item
  - Size: 44px height, padding 12px
  - States: default, hover (light background), active (primary color & bold)

- Card
  - Background: `--surface`, border-radius: 12px, padding: 14px, border: 1px solid subtle
  - Grid: two-column with `.card-grid`; `.card.full` spans both columns

- Toggle (Switch)
  - Track: 46x26px, rounded
  - Thumb: 20px circle with subtle shadow
  - States: off (light track), on (primary track + thumb translated)

- Buttons
  - Primary: solid `--primary` background, white text, radius 10px
  - Secondary: transparent/outline for non-critical actions
  - Small variants for inline forms

- Modal / Confirmation
  - Centered card, width max 420px, subtle shadow, two actions (Cancel + Confirm)

Interactions & Behavior
- Category selection loads the corresponding panel. Panels are present in DOM but hidden when not selected.
- Search filters panel contents by text match across panel text, labels and placeholders.
- Save All shows a busy state then a success toast; Reset opens confirmation dialog before clearing values.
- Connect actions (e.g., LMS) simulate async operation with feedback.

Accessibility
- All buttons and inputs include keyboard focus styles (browser default preserved). Ensure `aria-label` on search and `role="dialog" aria-modal` for confirmation.
- Color contrast: primary on white meets WCAG for body/heading sizes; ensure any new colors are tested.

Empty states & notifications
- Empty states use `.empty-state` with muted text and dashed border for discoverability.
- Toast notifications appear bottom-right with short messages and auto-dismiss.

Role-based access
- The `Roles & Access` panel is restricted to `admin` role. Non-admins see a soft empty state explaining restriction.
- Implementation: JS reads `window.currentUserRole` (fallback 'admin'). Backend must enforce server-side checks.

Developer Handoff
- Files added/updated:
  - `FrontEnd/Admin/HTML/Setting.html` — main markup
  - `FrontEnd/Admin/CSS/Settings.css` — styles
  - `FrontEnd/Admin/JS/Settings.js` — interactions
  - `FrontEnd/Admin/Design/Settings_Spec.md` — design spec
- Integration points:
  - `window.currentUserRole` — set on page load using server-side session/claims
  - Save/Connect flows currently simulate async; wire to API endpoints and handle errors in `Settings.js`

Notes
- Replace placeholder copy and add translations for Khmer where appropriate.
- Provide SVG assets for school logo preview; file upload currently only accepts and resets value client-side.
