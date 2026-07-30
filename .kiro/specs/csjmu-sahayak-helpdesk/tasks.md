# Implementation Plan — CSJMU Sahayak

Timeboxed to 2 hours. The app must RUN at every checkpoint. No tests, no README, no docs, no TypeScript.
If behind schedule, cut in this order: Roadmap page → announcements → search filter on Services. NEVER cut the Assistant.

- [x] 1. Scaffold, Tailwind v4, router, App shell (0:00–0:10)
  - [x] 1.1 Scaffold the Vite React project and install dependencies
    - Run `npm create vite@latest . -- --template react`, then `npm install`
    - Run `npm install react-router-dom lucide-react`
    - Run `npm install -D tailwindcss @tailwindcss/vite`
    - Do NOT create `tailwind.config.js` or any PostCSS config
  - [x] 1.2 Wire Tailwind v4 and strip boilerplate
    - Modify `vite.config.js`: add the `tailwindcss()` plugin alongside `react()`
    - Overwrite `src/index.css` with `@import "tailwindcss";` as the exact first line, plus a `body` font-family rule using Inter
    - Modify `index.html`: add the Inter `<link>` tags, set the page title to "CSJMU Sahayak — Smart Student Help Desk"
    - Delete `src/App.css` and `public/vite.svg`; remove all boilerplate markup from `src/App.jsx` and `src/main.jsx`
  - [x] 1.3 Create the router and layout shell with a temporary hero
    - Modify `src/main.jsx`: `BrowserRouter` + `Routes` with `App` as the layout route
    - Modify `src/App.jsx`: page wrapper `bg-slate-50 min-h-screen` + `<Outlet/>`
    - Create `src/pages/Home.jsx` with the gradient hero block only (`from-blue-600 via-blue-700 to-indigo-800`, `rounded-3xl`, radial white/10 blob overlay)
  - CHECKPOINT: `npm run dev` serves `/` and the blue hero renders with zero console errors.

- [x] 2. Navbar, Footer, shared components, all 7 route stubs (0:10–0:25)
  - [x] 2.1 Build the chrome
    - Create `src/components/Navbar.jsx`: sticky `bg-white/80 backdrop-blur border-b border-slate-200`, logo left, center links, "Raise Request" CTA right, hamburger + mobile panel that closes on navigation
    - Create `src/components/Footer.jsx`
    - Modify `src/App.jsx` to render `Navbar`, `<Outlet/>`, `Footer`
  - [x] 2.2 Build the shared primitives per the design system
    - Create `src/components/SectionHeading.jsx`, `src/components/Badge.jsx`, `src/components/StatusBadge.jsx`
    - Create `src/components/SearchBar.jsx` (Enter submits), `src/components/EmptyState.jsx`
  - [x] 2.3 Stub the remaining six pages and register all routes
    - Create `src/pages/Assistant.jsx`, `src/pages/Services.jsx`, `src/pages/ServiceDetail.jsx`, `src/pages/NewRequest.jsx`, `src/pages/TrackTicket.jsx`, `src/pages/Roadmap.jsx` as heading-only stubs
    - Modify `src/main.jsx`: routes `/` `/assistant` `/services` `/services/:id` `/new-request` `/track` `/roadmap` plus a catch-all `*` redirecting to `/`
  - CHECKPOINT: every navbar link and the mobile hamburger navigate correctly; no console errors.

- [x] 3. All data files + Services + ServiceDetail (0:25–0:45)
  - [x] 3.1 Write the data modules
    - Create `src/data/services.js`: 8 items with ids `admission`, `examination`, `scholarship`, `hostel`, `fee`, `migration`, `id-card`, `academic-records`, each with `id, name, icon, tagline, documents, office, timing, processingTime, steps`
    - Create `src/data/knowledge.js`: ~18 intents with `id, keywords, question, answer, steps, serviceId`
    - Create `src/data/announcements.js` (4 items) and `src/data/comingSoon.js` (8 items)
  - [x] 3.2 Build the service card and listing page
    - Create `src/components/ServiceCard.jsx`: local lucide icon map resolving the `icon` string, icon chip, name, tagline, hover lift, links to `/services/:id`
    - Modify `src/pages/Services.jsx`: filter input over name/tagline, responsive grid of all 8 cards, `EmptyState` when the filter matches nothing
  - [x] 3.3 Build the service detail page
    - Modify `src/pages/ServiceDetail.jsx`: breadcrumb, icon + tagline header, two-column documents checklist and numbered steps, sidebar card with office/timing/processingTime, "Raise a request for this service" button linking to `/new-request?category=<name>`, `EmptyState` for an unknown `:id`
  - CHECKPOINT: the full service flow is demoable — list → any of the 8 detail pages → prefilled request link.

- [x] 4. matcher.js + Assistant (0:45–1:10)
  - [x] 4.1 Implement the matcher
    - Create `src/lib/matcher.js`: `normalize()` (lowercase, strip punctuation, tokenize), keyword scoring (phrase include → `+ words * 2`; token `startsWith` on 4+ char keywords → `+1`), normalize by keyword count, return `{ intent, confidence }` or `null` at score 0
    - Add a related-questions helper in the same file: 3 intents excluding the match, preferring the same `serviceId`
  - [x] 4.2 Build the chat bubble
    - Create `src/components/ChatBubble.jsx`: bot bubbles as left-aligned white cards with a bot icon; user bubbles `bg-blue-600 text-white` right-aligned; renders answer line, numbered steps, "View <Service> details →" link, and the fallback CTA to `/new-request`
  - [x] 4.3 Assemble the Assistant page
    - Modify `src/pages/Assistant.jsx`: message state array, greeting on mount, 6 suggestion chips from `knowledge.js`, ~700ms 3-dot typing indicator cleared on unmount, 3 related chips after each answer, auto-scroll to newest, Enter sends, send disabled on empty input, fallback message for no match, reads `?q=` on mount and auto-sends it
  - CHECKPOINT: the chat answers "how to pay fees", "migration certificate", "hostel", "exam form", "scholarship" correctly, and gibberish triggers the `/new-request` fallback.

- [x] 5. storage.js + NewRequest + TrackTicket (1:10–1:25)
  - [x] 5.1 Implement ticket storage
    - Create `src/lib/storage.js`: key `shd_tickets`, `seedIfEmpty()` with CSJMU-2001/2002/2003, `getTickets()`, `addTicket()` generating `CSJMU-` + (2045 + count), `findTicket()` trimmed and case-insensitive, all access try/catch guarded
  - [x] 5.2 Build the request form
    - Modify `src/pages/NewRequest.jsx`: name, enrollment, category select from the 8 services, description textarea; inline validation with all fields required and enrollment min 6 chars; on submit save the ticket and swap to a success panel with the large ticket ID, a copy button, and links to `/track` and `/`; never navigate away; prefill category from `?category=`
  - [x] 5.3 Build the tracking page
    - Modify `src/pages/TrackTicket.jsx`: ID input + Track button; found state renders ID, `StatusBadge`, category, description, submitted date, and a 3-step Submitted → In Progress → Completed tracker with the current step highlighted; not-found renders an `EmptyState`; list all stored tickets below
  - CHECKPOINT: creating a ticket surfaces an ID, and that same ID resolves on `/track`.

- [x] 6. Home fully assembled + Roadmap (1:25–1:40)
  - [x] 6.1 Assemble the Home page
    - Modify `src/pages/Home.jsx`: hero with headline, subline, two CTAs, 3 glass stat pills ("8 Services", "24×7 Answers", "0 Queue Time"); global `SearchBar` routing to `/assistant?q=`; Quick Services grid of 6 cards; full-width gradient Assistant promo card; Recent Requests showing the last 3 stored tickets or an `EmptyState`; announcements list; Coming Soon teaser strip
  - [x] 6.2 Build the Roadmap page
    - Modify `src/pages/Roadmap.jsx`: 8 cards from `comingSoon.js` with icon, title, one-line description, `🚀 Coming Soon` badge, `cursor-default` and reduced icon opacity, grid up to 4 columns on `xl`
  - CHECKPOINT: Home renders every section end to end and Roadmap shows all 8 cards.

- [x] 7. Polish pass, then production build (1:40–2:00)
  - [x] 7.1 Responsive and visual polish
    - Modify any affected files under `src/pages/` and `src/components/`: verify 375px with no horizontal scroll, working hamburger, hover states on all cards and buttons, consistent container and vertical rhythm, no dark backgrounds outside the blue hero
  - [x] 7.2 Clear the console
    - Modify any files raising warnings: stable list `key`s, no state updates after unmount, no unknown DOM props, valid nested anchors
  - [x] 7.3 Run the production build
    - Run `npm run build` and fix any reported errors
  - CHECKPOINT: `npm run build` passes and every route loads with zero console errors or warnings.
