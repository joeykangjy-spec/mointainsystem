---
name: 山行通 Taiwan Trail Pass
description: Nordic functional outdoor clarity fused with high-contrast Taiwanese civic public-service legibility.
colors:
  cypress-pine: "#164235"
  cypress-pine-hover: "#1e5645"
  cypress-tint: "#edf6f2"
  topographic-ground: "#f6f7f4"
  paper-surface: "#ffffff"
  subtle-surface: "#edf1ee"
  charcoal-ink: "#141a17"
  slate-ink: "#3c4a42"
  muted-ink: "#56665d"
  contour-hairline: "#d4ddd6"
  control-border: "#93a499"
  status-success: "#166544"
  status-info: "#1b5482"
  status-warn: "#b44b0c"
  status-error: "#b42318"
  focus-amber: "#d97706"
typography:
  headline:
    fontFamily: "Noto Sans TC, -apple-system, BlinkMacSystemFont, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Noto Sans TC, -apple-system, BlinkMacSystemFont, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Noto Sans TC, -apple-system, BlinkMacSystemFont, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Noto Sans TC, -apple-system, BlinkMacSystemFont, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.cypress-pine}"
    textColor: "{colors.paper-surface}"
    rounded: "{rounded.sm}"
    padding: "12px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.cypress-pine-hover}"
  button-secondary:
    backgroundColor: "{colors.cypress-tint}"
    textColor: "{colors.cypress-pine}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "44px"
  input-field:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
    height: "46px"
---

# Design System: 山行通 Taiwan Trail Pass

## Overview

**Creative North Star: "The Sunlit Topographic Permit"**

Taiwan Trail Pass treats alpine registration like a precision field survey sheet and a dependable civic document—never a promotional travel site and never a cramped bureaucratic table. Every surface is built to stay calm under lottery pressure and effortlessly legible under harsh mountain sunlight, including for 50–70 year old Taiwanese hikers using enlarged text.

Visual character comes from disciplined restraint: an archival warm-gray topographic canvas, crisp white operational containers separated by 1px contour hairlines, and a committed deep Taiwanese cypress-pine structural shell and pass header. Decorative eyebrows, nested cards, glassmorphism, and thick colored left-border callouts are strictly excluded.

**Key Characteristics:**
- High-contrast sunlight & senior legibility (WCAG AA/AAA, one-tap `A+` 19px root scale)
- Triple-encoded semantics (color + geometric icon + explicit Traditional Chinese label)
- Standard, rock-solid Operate-mode controls with generous 44–50px touch targets
- Tabular numerals across all dates, elevations, quotas, and official permit IDs

## Colors

A restrained alpine-civic palette built around warm topographic paper, deep Taiwanese cypress pine, and strictly semantic status colors that appear only where operational meaning exists.

### Primary
- **Deep Cypress Pine** (`cypress-pine`): Committed structural shell (desktop navigation rail, mobile header, primary action buttons, and the Mountain Pass verification header band).
- **Cypress Hover** (`cypress-pine-hover`): Active hover state for primary actions.
- **Cypress Tint** (`cypress-tint`): Secondary action fills, selected step states, and active auto-permit resolution headers.

### Neutral
- **Topographic Ground** (`topographic-ground`): Warm off-white page canvas that softens outdoor glare while keeping pure white operational surfaces unmistakably crisp.
- **Paper Surface** (`paper-surface`): Primary operational container background for route lists, calendars, wizard forms, and pass cards.
- **Subtle Surface** (`subtle-surface`): Quiet utility surface for muted metadata strips, hover feedback, and inactive pills.
- **Charcoal Ink** (`charcoal-ink`): Primary headings, form labels, and official codes (≥14:1 contrast on white).
- **Slate Ink** (`slate-ink`): Secondary descriptions and body copy (≥8:1 contrast on white).
- **Muted Ink** (`muted-ink`): Supporting timestamps, agency captions, and placeholders (≥5.5:1 contrast on white).
- **Contour Hairline** (`contour-hairline`): 1px perimeter borders and flat horizontal list dividers replacing nested card shells.
- **Control Border** (`control-border`): Higher-contrast 1px stroke reserved for interactive form inputs and secondary buttons.

### Semantic Status
- **Alpine Approval Green** (`status-success`): Available dates, verified permits, autosave confirmation, and safe-return completion.
- **Lottery & Agency Blue** (`status-info`): Active lottery windows, draft resume banners, and foreign passport tags.
- **Trail Marker Vermilion** (`status-warn`): Holiday early cutoffs, low bed inventory, solo-hiker notices, and overdue check-in alerts.
- **Blocking Error Red** (`status-error`): GOV.UK-style top error summary frames and invalid/duplicate contact blockers.
- **Focus Amber** (`focus-amber`): Unmistakable 3px keyboard `:focus-visible` outline across all controls.

### Named Rules
**The Triple-Encoding Rule.** No status (difficulty grade, quota state, permit approval, or error) may rely on color alone; every indicator pairs hue with a geometric icon and explicit text.
**The Tinted-On-Dark Rule.** Secondary text on Deep Cypress Pine surfaces uses soft pine-tinted white (`#d8ebe3` / `#c2dcd1`), never dull neutral gray.

## Typography

**Primary Font:** Noto Sans TC (with system Traditional Chinese sans-serif fallbacks: `-apple-system`, `PingFang TC`, `Microsoft JhengHei`, `sans-serif`).

**Character:** One authoritative, ultra-legible humanist sans-serif family carries every screen. Hierarchy is established cleanly through size, bold weight, and tabular numeral alignment—never display-font ornament or decorative monospace.

### Hierarchy
- **Headline** (700, 1.875rem / 30px desktop, 1.25 line-height): Page titles (`S1`, `S4`, `S6`, `S7`) with tight `-0.02em` tracking.
- **Title** (700, 1.25rem / 20px, 1.35 line-height): Route names, wizard step headings, and modal headers.
- **Body** (400, 1rem / 16px default; 19px in `A+` mode, 1.6 line-height): Instructional prose capped at 65–70ch measure.
- **Label** (600, 0.75rem / 12px, 1.4 line-height): Status badges, calendar day captions, and form field labels.

### Named Rules
**The Tabular Telemetry Rule.** Every altitude (`3,952 m`), date (`10/18`), permit ID (`TW-2026-YS8492`), phone number, and bed count sets `font-variant-numeric: tabular-nums` so columns and countdowns align without jitter.
**The Zero-Eyebrow Rule.** Never place small uppercase kickers or eyebrows above headings; the heading speaks directly.

## Layout

Mobile-first structural responsiveness built on an 8px spacing rhythm and max-width `1024px` (`max-w-5xl`) working canvas:
- **Mobile (`< 768px`)**: Sticky top cypress utility bar (`A+`, offline sim, guest/leader switch), single-column full-width work area, and 3-tab bottom bar (`探索申請` / `我的行程` / `隊員名冊`). Bottom tab bar yields to a fixed thumb-zone summary & CTA bar inside `S2`, `S3`, `S4b`, and `S5`.
- **Desktop (`≥ 1024px`)**: Fixed `240px` left cypress navigation rail with utility controls pinned at the bottom; `S2` splits into a 5/7 route-summary + status-calendar layout; `S3` wizard splits into an 8/4 active-step form + sticky itinerary & permit rail.

## Elevation & Depth

Flat by default. Structural clarity comes from 1px `contour-hairline` borders, subtle surface shifts (`topographic-ground` → `paper-surface`), and dark-on-light contrast—not floating shadows. Shadows are reserved exclusively for pinned mobile sticky bars (`0 -4px 16px rgba(20, 26, 23, 0.08)`) and modal dialogs (`0 20px 25px -5px rgba(20, 26, 23, 0.14)`).

### Named Rules
**The Flat Ledger Rule.** Content sections sit flush on `paper-surface` separated by 1px horizontal dividers; never stack cards inside cards.

## Shapes

Crisp, pragmatic corners that signal trustworthy public infrastructure:
- **Buttons, Inputs, Badges & Calendar Cells:** Crisp subtle rounding (`4px` / `rounded`).
- **Operational Containers & Mountain Pass Cards:** Controlled panel rounding (`8px` / `rounded-lg`).
- **Offline Pass Perforation:** Horizontal dashed divider (`border-dashed`) visually separating the QR verification block from the approved team roster.

## Components

### Buttons
- **Primary:** Deep Cypress Pine fill, pure white 600-weight label, crisp 4px radius, minimum height `48px` (`44px` floor for compact utility controls), smooth `150ms` background transition to Cypress Hover.
- **Secondary:** Cypress Tint fill with 1px Deep Cypress Pine border and text, or pure white with `control-border` for neutral actions.
- **Focus:** 3px solid Focus Amber outline with 2px offset.

### Inputs & Form Controls
- **Style:** 1px `control-border` stroke, pure white background, 4px radius, minimum height `44–46px`, cypress-pine caret.
- **Validation:** GOV.UK-pattern top error summary box (`2px solid #b42318` on `#fef2f2`) listing clickable links that smooth-scroll and focus each invalid field.

### Navigation
- **Desktop:** Persistent `240px` Deep Cypress Pine side rail; active item flips cleanly to pure white fill with Charcoal Ink text.
- **Mobile:** Fixed bottom 3-item tab bar (`58px` height) on top-level tabs; replaced by single-focus thumb-zone CTA bars inside deep flows.

### Signature Components
- **Auto-Permit Resolver & Elevation Profile:** Combines a crisp minimal topographic altitude SVG (`stroke: #164235`, peak marker `#b44b0c` with clean label halo) with an itemized agency permit list showing exact legal windows and explicit "not required" reassurances.
- **Unified Mountain Pass (`S4` / `S4b`):** Topographic cypress header band carrying a single master permit code, dynamic lifecycle action zone (download countdown / offline QR / safe-return check-in / overdue alert), cross-agency sub-status list, and print-ready high-contrast offline QR verification sheet.

## Do's and Don'ts

### Do:
- **Do** preserve ≥44×44px touch targets and test every screen with `A+` large-text mode enabled (`19px` root).
- **Do** use 1px `divide-y` horizontal rules inside a single container rather than nesting cards.
- **Do** show explicit recovery paths in every error and exception state (e.g., holiday cutoff recommends the nearest open date; full dates offer waitlist alerts).
- **Do** use `lucide-react` stroke icons consistently across all controls and status indicators.

### Don't:
- **Don't** place kickers or eyebrows above headings.
- **Don't** use thick colored `border-left` or `border-right` stripes (>1px) on alerts or callouts.
- **Don't** replace icons with Unicode emojis.
- **Don't** add decorative page-load choreography or glassmorphism overlays on working screens.
