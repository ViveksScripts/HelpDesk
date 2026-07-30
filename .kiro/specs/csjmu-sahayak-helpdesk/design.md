# Design — CSJMU Sahayak, Smart Student Help Desk

## Overview

Single-page React app (Vite + React Router + Tailwind v4 + lucide-react). Fully client-side: no backend, no database, no auth, no LLM. Answers come from a static intent table matched by a local keyword scorer. Tickets live in `localStorage`.

Constraints that drive every decision: plain JSX (no TypeScript), hand-rolled Tailwind components (no component library), CSS transitions only (no animation library), no tests, no docs.

## Stack and Setup

Commands, in order, in the project root:

```
npm create vite@latest . -- --template react
npm install
npm install react-router-dom lucide-react
npm install -D tailwindcss @tailwindcss/vite
```

`vite.config.js`:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

`src/index.css` first line, exactly: `@import "tailwindcss";`

Tailwind v4 needs no `tailwind.config.js` and no PostCSS config — do not create them. Delete `App.css` and all Vite boilerplate markup. Add Inter via a `<link>` in `index.html`, set `font-family` on `body`.

## Architecture

```
main.jsx  ── BrowserRouter + <Routes>
   └── App.jsx  (Navbar + <Outlet/> + Footer)
         ├── /              Home
         ├── /assistant     Assistant      ← lib/matcher.js ← data/knowledge.js
         ├── /services      Services       ← data/services.js
         ├── /services/:id  ServiceDetail  ← data/services.js
         ├── /new-request   NewRequest     ← lib/storage.js
         ├── /track         TrackTicket    ← lib/storage.js
         └── /roadmap       Roadmap        ← data/comingSoon.js
```

Data flows one direction: `data/*` are frozen module-level arrays; `lib/*` are pure-ish helpers (`matcher` fully pure, `storage` wraps `localStorage`); pages own their own `useState`. No global store, no context.

## File Manifest — create exactly these, nothing more

```
src/
  main.jsx                  BrowserRouter + routes
  App.jsx                   Layout: Navbar + <Outlet/> + Footer
  index.css
  data/
    services.js             8 services
    knowledge.js            ~18 AI intents
    announcements.js        4 static announcements
    comingSoon.js           8 roadmap cards
  lib/
    matcher.js              intent matching
    storage.js              localStorage tickets CRUD + seeding
  components/
    Navbar.jsx  Footer.jsx  SectionHeading.jsx
    ServiceCard.jsx  Badge.jsx  StatusBadge.jsx
    SearchBar.jsx  ChatBubble.jsx  EmptyState.jsx
  pages/
    Home.jsx  Assistant.jsx  Services.jsx  ServiceDetail.jsx
    NewRequest.jsx  TrackTicket.jsx  Roadmap.jsx
```

## Design System — exact values, do not improvise. Light theme only, never dark mode.

- Page background: `bg-slate-50`
- Primary: `blue-600` #2563eb; hover `blue-700`; tints `blue-50` / `blue-100`
- Text: headings `text-slate-900`, body `text-slate-600`, muted `text-slate-400`
- Cards: `bg-white rounded-2xl border border-slate-200 shadow-sm p-6`
- Card hover: `hover:shadow-lg hover:border-blue-200 hover:-translate-y-1 transition-all duration-200`
- Primary button: `bg-blue-600 text-white rounded-xl px-5 py-3 font-medium hover:bg-blue-700 transition-colors`
- Ghost button: `bg-white border border-slate-200 rounded-xl px-5 py-3 hover:bg-slate-50`
- Inputs: `w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50`
- Hero: `bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white rounded-3xl` with a soft radial white/10 blob overlay. Glassmorphism ONLY inside the hero: `bg-white/10 backdrop-blur-md border border-white/20`
- Container: `max-w-6xl mx-auto px-4 sm:px-6`; vertical rhythm `py-12 sm:py-16`
- Icon chips: `w-12 h-12 rounded-xl bg-blue-50 text-blue-600 grid place-items-center`
- Status colors: Pending `amber-50`/`amber-700`, In Progress `blue-50`/`blue-700`, Completed `emerald-50`/`emerald-700`
- Icons: lucide-react only. Every service and roadmap card gets one.
- Sticky navbar: `bg-white/80 backdrop-blur border-b border-slate-200`, logo left, links center, "Raise Request" CTA right, hamburger on mobile.
- Responsive grids: `grid gap-6 sm:grid-cols-2 lg:grid-cols-3` (or 4 for roadmap on xl).
- Every list view needs an empty state. Every form needs inline validation + a success state.

## Data Contracts — implement literally

### `data/services.js`

8 items, ids: `admission`, `examination`, `scholarship`, `hostel`, `fee`, `migration`, `id-card`, `academic-records`.

```js
{
  id: 'fee',
  name: 'Fee Payment',
  icon: 'CreditCard',              // lucide name, mapped via a local icon map
  tagline: 'Pay semester fees online, no queue',
  documents: ['Enrollment number', 'Previous fee receipt', 'Bank challan / UPI reference'],
  office: 'Accounts Office, Admin Block, Ground Floor',
  timing: 'Mon–Fri, 10:00 AM – 4:00 PM',
  processingTime: '1–2 working days',
  steps: ['Log in to the fee portal', 'Select semester', 'Pay via UPI/Net banking', 'Download receipt']
}
```

`icon` is a string; each consuming component resolves it through a local `{ CreditCard, ... }` map imported from lucide-react. Never store components in data files.

### `data/knowledge.js`

~18 intents covering: admission process, admission dates, eligibility, scholarship apply, scholarship status, hostel allotment, hostel fee, migration certificate, exam form, exam datesheet, fee payment, fee deadline, fee refund, ID card apply, ID card lost, result issue, revaluation, transcript.

```js
{
  id: 'fee-payment',
  keywords: ['fee','fees','payment','pay','challan','semester fee','tuition','dues','online payment'],
  question: 'How do I pay my semester fee?',   // used for suggestion chips
  answer: 'You can pay your semester fee online without visiting the Accounts Office.',
  steps: ['Open the fee portal', 'Enter enrollment number', 'Pay via UPI or net banking', 'Download the receipt'],
  serviceId: 'fee'                              // renders a "View service details" link
}
```

### `data/announcements.js`

4 static items: title, date, and a short one-line body.

### `data/comingSoon.js`

8 items: `{ icon, title, description }` — Appointment Booking, Smart Notifications, Personalized Dashboard, QR Service Access, Predictive AI, Voice Assistant, Document Scanner, Multi-language Support.

### `lib/storage.js`

- Key: `shd_tickets`
- On first load, seed so tracking demos instantly:
  - `CSJMU-2001` Aman Verma / Fee Payment / Pending
  - `CSJMU-2002` Priya Singh / Migration Certificate / In Progress
  - `CSJMU-2003` Rahul Yadav / Examination / Completed
- Ticket shape: `{ id:'CSJMU-2045', name, enrollment, category, description, status:'Pending', createdAt: ISOString }`
- New IDs: `CSJMU-` + (2045 + count), so they read as sequential and realistic.

Exports: `getTickets()`, `addTicket(fields)` → returns the created ticket, `findTicket(id)` (case-insensitive, trims input), `seedIfEmpty()`. All reads/writes wrapped in try/catch so a broken/absent `localStorage` degrades to an empty list instead of throwing.

## AI Assistant — the highlight feature

### `lib/matcher.js`

```
normalize(text) -> lowercase, strip punctuation, split into tokens
for each intent:
  score = 0
  for each keyword:
    if normalized query includes keyword  -> score += keyword.split(' ').length * 2   // phrase > word
    else if any token startsWith keyword(4+ chars) -> score += 1                      // fuzzy-ish
  normalize by keyword count
pick highest score; if score === 0 -> return null
```

Returns `{ intent, confidence }`. No LLM, no API. Also exports a helper for related questions: pick 3 intents other than the matched one (prefer same `serviceId`, then fill from the rest).

### Chat UX (this is what makes it feel intelligent — do not skip)

- Greeting message on mount + 6 suggested-question chips pulled from `knowledge.js`
- On send: 3-dot typing indicator for ~700ms, then render the answer
- Answer bubble = one-line answer + numbered steps + a "View <Service> details →" link
- After each answer, show 3 related-question chips
- Auto-scroll to newest message; Enter sends; empty input disabled
- No match → "I couldn't find that. Please create a support request." plus a primary button linking to `/new-request`
- Assistant bubbles: white card, left-aligned, bot icon. User bubbles: `bg-blue-600 text-white` right-aligned.

Message model: `{ role: 'bot' | 'user', text, steps?, serviceId?, fallback?, chips? }` held in one `useState` array. The `~700ms` delay is a `setTimeout` cleared on unmount so no state updates land after teardown.

## Page Specs

**Home** — hero (headline, subline, two CTAs, 3 glass stat pills: "8 Services", "24×7 Answers", "0 Queue Time") → global `SearchBar` routing to `/assistant?q=` → Quick Services grid (6 cards) → AI Assistant promo card (gradient, full-width) → Recent Requests (last 3 from localStorage, or empty state) → Announcements list → Coming Soon teaser strip.

**Assistant** — full chat as above. Reads `?q=` on mount and auto-sends it.

**Services** — search/filter input + all 8 cards, each linking to detail.

**ServiceDetail** — breadcrumb, header with icon + tagline, two-column: required documents (checklist with check icons) + steps; sidebar card with office, timing, processing time, and a "Raise a request for this service" button that prefills the category on `/new-request`. Unknown `:id` renders an `EmptyState` with a link back to `/services`.

**NewRequest** — 4 fields (name, enrollment, category select from the 8 services, description textarea). Validate all required, enrollment min 6 chars. On submit: save to localStorage, then show a success panel with a big ticket ID, a copy button, and links to Track / Home. Do not navigate away. Category prefills from a query param when arriving from ServiceDetail.

**TrackTicket** — input + Track button. Found: card with ticket ID, `StatusBadge`, category, description, submitted date, and a 3-step progress tracker (Submitted → In Progress → Completed) with the current step highlighted. Not found: friendly empty state. Also list all stored tickets below.

**Roadmap** — 8 Coming Soon cards. Each: icon, title, one-line description, and a `🚀 Coming Soon` badge. Cards look complete but are non-interactive (`cursor-default`, slightly reduced icon opacity).

## Component Contracts

| Component | Props | Notes |
|---|---|---|
| `Navbar` | — | sticky, hamburger state local, closes on route change |
| `Footer` | — | static, 3 columns collapsing to 1 on mobile |
| `SectionHeading` | `title`, `subtitle?`, `action?` | consistent section rhythm |
| `ServiceCard` | `service` | icon chip + name + tagline, wraps `<Link to={/services/${id}}>` |
| `Badge` | `children`, `tone?` | neutral/blue pill |
| `StatusBadge` | `status` | maps Pending/In Progress/Completed to the status colors |
| `SearchBar` | `value`, `onChange`, `onSubmit`, `placeholder` | form element, Enter submits |
| `ChatBubble` | `message` | renders both roles, steps list, service link, fallback CTA |
| `EmptyState` | `icon`, `title`, `description`, `action?` | used by every list/empty path |

## Error Handling

- Unknown route → redirect to `/` (catch-all `<Route path="*">`).
- Unknown service id → `EmptyState`, never a crash.
- `localStorage` unavailable or malformed JSON → treat as empty, seed skipped, UI still renders.
- Matcher score 0 → explicit fallback message, not an empty bubble.
- Form submit blocked with inline field errors; the submit handler always `preventDefault()`.
- Zero console errors/warnings is a release gate: every list has a stable `key`, no unkeyed fragments, no state updates after unmount.

## Non-Goals

No backend, database, auth, API keys, real LLM. No tests, README, docs, architecture files. No TypeScript. No component library. No animation library. No dark mode.
