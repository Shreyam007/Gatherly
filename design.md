# Gatherly — Design System (reference-style Dark Purple Theme)

Reference: reference landing page — dark, glowing, glassmorphic-accented, bento-grid feature section.
Applied to: Event Management System (EMS).

---

## 0. Brand Asset
Logo: `logo.png` (project root) — 500x500 transparent PNG, circular emblem (sunburst + three figures), color: pale cream/yellow (`#FCE7A6`-ish).
This color does NOT match the purple palette — do not recolor the logo itself (keep it as-is, it's the brand mark). Instead, give it contrast room:
- Navbar: render at 32-36px, place on a small dark circular chip (`--card-bg`, subtle border) so the pale logo pops against the dark nav rather than blending into the glow.
- Favicon/large usage: safe on `--bg-base` directly (cream on near-black reads fine).
- Do NOT place the logo directly on light/glass panels — low contrast. Always keep a dark backing behind it.
- Optional accent: a thin `--primary` colored ring behind the chip (matches the rest of the glow aesthetic) ties it into the palette without altering the logo.

## 1. Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--bg-base` | `#08070C` | Page background, deepest black |
| `--bg-elevated` | `#0F0C16` | Section background (slightly lifted) |
| `--card-bg` | `#15111F` | Card / panel background |
| `--card-bg-alt` | `#1B1628` | Secondary nested card (e.g. transaction row, chart tooltip) |
| `--border-subtle` | `#2A2338` | Card borders, dividers (low opacity purple-gray) |
| `--primary` | `#7C3AED` | Primary buttons, active states, glow source |
| `--primary-light` | `#A78BFA` | Gradient end, hover accents |
| `--primary-glow` | `rgba(124, 58, 237, 0.45)` | Radial glow / blur backgrounds |
| `--text-primary` | `#F5F3FA` | Headings, primary text (near white) |
| `--text-secondary` | `#9B96AC` | Body copy, subtext |
| `--text-muted` | `#6B6680` | Labels, timestamps, placeholder text |
| `--success` | `#34D399` | Positive stat deltas |
| `--danger` | `#F87171` | Cancel / destructive actions |

**Gradient (buttons, glow arcs, active pills):**
`linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)`

---

## 2. The Signature Background Effect (exact from reference)

This is the single most important visual element — replicate precisely:

1. Base: solid near-black `#08070C` covering full viewport.
2. A large **radial/arc glow** positioned behind the hero, centered horizontally, top-anchored:
   - Shape: wide elliptical arc, like a glowing "rainbow" band arcing from left to right behind the headline.
   - Color: `#7C3AED` at ~40% opacity fading to transparent, `filter: blur(120px)`.
   - Implementation (CSS):
     ```css
     .hero-glow {
       position: absolute;
       top: -200px;
       left: 50%;
       transform: translateX(-50%);
       width: 900px;
       height: 500px;
       background: radial-gradient(ellipse at center, rgba(124,58,237,0.5) 0%, rgba(124,58,237,0.15) 40%, transparent 70%);
       filter: blur(80px);
       pointer-events: none;
       z-index: 0;
     }
     ```
3. A **faint grid pattern** overlaid on the glow (subtle white/purple 1px lines, ~4% opacity, 40px grid) — gives the "tech/AI" texture visible behind the nav in the reference.
4. Below the hero, the glow **fades to pure black** by the time it reaches the "Trusted by" logo strip — no glow bleeds into the features section.
5. A second, much smaller glow sits behind each feature-card icon (radial, `#7C3AED` at 30% opacity, blur 40px) — used repeatedly in the bento grid.

---

## 3. Typography

- Font family: **Plus Jakarta Sans** (fallback: Inter, system-ui)
- Headline (hero): weight 700, size `clamp(2.25rem, 5vw, 3.25rem)`, line-height 1.15, letter-spacing -0.02em, color `--text-primary`
- Section headings: weight 700, `2rem`, same tracking
- Body/subtext: weight 400, `1rem`–`1.05rem`, color `--text-secondary`, line-height 1.6
- Small labels/badges: weight 500, `0.8rem`, uppercase optional, color `--text-muted`
- Nav links: weight 500, `0.9rem`

---

## 4. Components

### Navbar
- Transparent, sits on top of the glow background.
- Left: logo mark (gradient square/rounded icon) + wordmark, bold.
- Center: pill-shaped nav group on a very subtle dark pill container (`--card-bg` at 60% opacity), active item gets a solid gradient pill background.
- Right: single primary gradient button ("Contact" → for us: **"Sign In"** or **"Get Started"**).

### Buttons
- **Primary**: gradient background (`--primary` → `--primary-light`), white text, `border-radius: 999px` (full pill), padding `12px 24px`, subtle glow shadow `0 4px 20px rgba(124,58,237,0.4)`.
- **Secondary/outline**: glass background (`rgba(255,255,255,0.05)`, `backdrop-filter: blur(10px)`), `1px solid var(--border-subtle)`, white text, same pill shape.

### Global Glass Rule (UPDATED — project-wide, not just accents)
Every card, panel, modal, navbar, table row, form field, and dropdown across the ENTIRE project uses glassmorphism:
```css
.glass {
  background: rgba(21, 17, 31, 0.55);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.35);
}
```
Nested panels (card inside a card) use lighter blur (`blur(12px)`) + higher opacity (`rgba(27,22,40,0.65)`) to stay readable when stacked. Every page (Login, Register, Event Listing, Event Details, Create/Edit Event, Dashboard, My Registrations) uses `.glass` for all panels — no flat/solid cards anywhere.

### Hero Badge
- Tiny pill above headline: icon + text, background `rgba(124,58,237,0.15)`, border `1px solid rgba(124,58,237,0.4)`, text `--primary-light`, `border-radius: 999px`.

### Dashboard Mockup Card (hero visual)
- Large glass panel floating below hero, `--card-bg` background, `border: 1px solid var(--border-subtle)`, `border-radius: 24px`, subtle drop shadow, slight glass blur on inner elements.
- Left sidebar: icon rail (3-4 icons stacked vertically, active one highlighted with gradient pill background).
- Main panel: heading + filter pill tabs (`All / Upcoming / Past / Draft` for us), a bar chart panel (`--card-bg-alt`), values in `--text-primary`, bars use gradient fill, one bar highlighted (tallest / selected) with a small tooltip bubble above it.
- Floating card overlapping the right edge of the main panel: a secondary stat card (`--card-bg-alt`, rounded 20px) showing a large number stat + a mini "ticket/card" graphic with the same glow treatment, plus a short list below it (recent items row: avatar + name + value).

### Bento Feature Grid
- 5 cards: 3 equal-width in row 1, 2 equal-width in row 2 (matches reference exactly).
- Each card: `--card-bg`, `border-radius: 20px`, `border: 1px solid var(--border-subtle)`, padding `28px`.
- Top of card: icon or small illustrative graphic (line chart / soundwave / concentric circles / avatars) centered or left-aligned, sitting on its own small radial glow.
- Bottom of card: bold title (`1.05rem`) + 1-2 line muted description (`0.85rem`, `--text-secondary`).
- Hover: subtle lift (`translateY(-4px)`) + border brightens to `--primary` at 40% opacity.

### Logo / Trust Strip
- Row of 5-6 grayscale/muted partner or "as featured in" logos, `opacity: 0.5`, centered, with small caption above: "Trusted by 10,000+ [X] Worldwide".

### Section Label (above "Features" heading)
- Small centered text with a horizontal line on each side: `— Features —` style, `--text-muted`, `0.8rem`, uppercase, letter-spacing 0.1em.

---

## 5. Spacing & Layout

- Max content width: `1200px`, centered, `padding: 0 24px` on mobile.
- Section vertical spacing: `120px` desktop / `64px` mobile between major sections.
- Bento grid gap: `20px`.
- Card border-radius scale: `16px` (small), `20px` (feature cards), `24px` (large panels/dashboard mockup).
- Full responsive breakpoints: `375px`, `768px`, `1440px`. Bento grid collapses to single column below `768px`; dashboard mockup stacks (sidebar → top icon row) below `640px`.

---

## 6. Motion

- Button hover: `150ms ease` scale/opacity shift.
- Card hover: `250ms ease` transform + border color transition.
- Hero glow: optional very slow drift animation (`20s ease-in-out infinite alternate`, ±20px), subtle, not distracting.
- Bar chart bars: animate height in on load/scroll-into-view, `400ms ease-out`.

---

## 7. Content Mapping (reference → Gatherly / our EMS)

| Original reference | Our Event Management System |
|---|---|
| "Elevate Your Business Using AI-Driven Automation" | "Discover & Host Events That Bring People Together" |
| "Optimize Your Workflow" badge | "Your Next Event Starts Here" badge |
| Start Free Trial / Book a Demo | Browse Events / Create an Event |
| "My Dashboard" | "My Dashboard" (kept) |
| All / Withdrawal / Savings / Deposit tabs | All / Upcoming / Past / Draft tabs |
| Revenue Flow bar chart | Registrations Overview bar chart |
| $456,000 revenue card | Total Registrations stat card (e.g. "1,240") |
| Transactions list | Recent Activity list (new registrations / cancellations) |
| "Trusted by 10,000+ Teams Worldwide" | "Trusted by 10,000+ Organizers Worldwide" |
| "Accelerate your setup using streamlined low-code processes." | "Accelerate your event planning using streamlined smart tools." |
| Smart Event Creation (icon 1) | Smart Event Creation |
| Custom Support Solutions | Instant Registration & Ticketing |
| Data Integration Made Easy | Real-Time Attendee Analytics |
| Intelligent Automation | Automated Reminders & Notifications |
| Data Visualization | Event Performance Insights |
| "Explore Features" | "Start Hosting Events" |
