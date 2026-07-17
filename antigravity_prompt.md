# Antigravity Build Prompt — Gatherly (Event Management System)
Read `design.md` and use `logo.png` (both in project root) before starting. Follow design.md's tokens/specs exactly — no invented colors, no default Tailwind shadows/purples. Glassmorphism (`.glass` class, design.md §Global Glass Rule) applies to EVERY panel across the whole app, not just the landing page.

Stack: React (Vite) frontend, Node.js + Express backend, MongoDB (Mongoose), JWT auth, REST APIs.

**Rule for every phase below: after building it, verify it (checklist given per phase) and report pass/fail before moving on. Don't skip verification.**

---

## PHASE 1 — Setup & Design Tokens
- Tailwind theme extended with design.md color tokens. Global `.glass` and `.hero-glow` CSS classes added.
- Plus Jakarta Sans loaded. Dark base background + logo.png placed in navbar per design.md §0.
- Verify: blank page renders dark bg + glow visible + logo shows correctly on dark chip, no console errors.

## PHASE 2 — Backend Foundation
- Express server, MongoDB connection (Mongoose), folder structure: `/models`, `/routes`, `/controllers`, `/middleware`.
- Models: `User` (name, email, password hash, role), `Event` (title, description, category, date, time, location, capacity, bannerImage, createdBy, registeredCount), `Registration` (event ref, user ref, status, registeredAt).
- Verify: server boots, connects to MongoDB, all 3 models importable with no schema errors.

## PHASE 3 — Auth (Full Working)
- Routes: `POST /api/auth/register`, `POST /api/auth/login` (JWT issue), `GET /api/auth/me` (protected).
- `authMiddleware` verifying JWT on protected routes. Password hashing (bcrypt).
- Frontend: Register + Login pages (glass forms per design.md), auth context storing JWT, protected route wrapper.
- Verify: register a real user → login → token stored → `/me` returns correct user → logout clears session → accessing protected page while logged out redirects to login.

## PHASE 4 — Event Management (Full CRUD, Working)
- Routes: `GET /api/events` (list+filter), `GET /api/events/:id`, `POST /api/events` (auth), `PUT /api/events/:id` (auth+owner only), `DELETE /api/events/:id` (auth+owner only).
- `ownerMiddleware`: only event creator can edit/delete.
- Frontend: Event Listing, Event Details, Create/Edit Event pages (glass cards/forms per design.md), all wired to real API (no dummy JSON).
- Verify: create event as User A → visible in listing → View Details shows correct data → User B cannot edit/delete it (403) → User A can → deleted event disappears from listing.

## PHASE 5 — Registration Module (Full Working)
- Routes: `POST /api/registrations/:eventId` (block duplicate + block if over capacity), `GET /api/registrations/my`, `DELETE /api/registrations/:id` (cancel).
- Frontend: Register button on Event Details (disabled/"Full" state when at capacity), My Registrations page (glass list, cancel action).
- Verify: register for event → appears in My Registrations → duplicate register blocked → cancel → status updates → registering into a full event is blocked with clear message.

## PHASE 6 — Dashboard (Real Data, Not Mock)
- Route: `GET /api/dashboard/stats` — aggregate via MongoDB `aggregate()`: total events, upcoming events count, total registered participants, recent activity (last N registrations/events).
- Frontend: Dashboard mockup card from Phase 1 wired to real stats (glass panels, bar chart from real registration counts per event/week).
- Verify: create/register a few test events → dashboard numbers match actual DB state → refresh confirms persistence, not hardcoded.

## PHASE 7 — Landing Page Assembly
- Hero, dashboard preview card (from Phase 6 data or representative snapshot), trust strip, bento feature grid (5 cards, glass, per design.md), footer CTA. Content per design.md §7 content mapping (brand name = "Gatherly").
- Verify: matches design.md visually (glass everywhere, glow background, bento layout) — compare side-by-side with reference image.

## PHASE 8 — Responsive + Final QA Pass
- Test all pages at 375px / 768px / 1440px. Bento grid → 1-column mobile. Dashboard sidebar → top icon row on mobile. No horizontal scroll anywhere.
- Full feature checklist re-verify: Register/Login/Logout/JWT ✓ | Create/Edit/Delete/View Event ✓ | Register/View/Cancel Registration ✓ | Dashboard 4 stats live ✓ | Form validation on all forms ✓ | All panels glass, no flat cards ✓.
- Verify: run through the entire user flow once end-to-end (register → login → create event → another user registers → cancel → dashboard reflects it) with zero errors.

