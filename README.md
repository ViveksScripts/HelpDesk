# CSJMU Sahayak — Smart Student Help Desk

A client-side student help desk for CSJM University. Instead of queueing at university
offices for the same handful of questions, students get self-serve answers from a keyword
assistant, per-service document checklists and step lists, and support requests that
produce a trackable ticket ID. Department staff can publish current admission dates, fees,
timings and notices from a simple admin form, and the assistant serves those values back to
students. Live: https://helpdesk-blond-tau.vercel.app

## Stack

React 19, Vite 8, React Router 7, Tailwind CSS v4 (wired through `@tailwindcss/vite`, so
there is no `tailwind.config.js`), and lucide-react for icons.

There is no backend, no database, no authentication and no LLM. Everything runs in the
browser and persists to `localStorage`.

## Running locally

```
npm install
npm run dev
npm run build
```

## Routes

Routes are declared in `src/main.jsx`; all of them render inside the `App` layout
(navbar + footer).

| Path | Page | What it does |
| --- | --- | --- |
| `/` | Home | Hero search, quick services, recent tickets from this device, announcements, coming-soon list |
| `/assistant` | Assistant | Chat UI; accepts an optional `?q=` which is auto-sent once on mount |
| `/services` | Services | Searchable list of every student service |
| `/services/:id` | ServiceDetail | Documents, steps and details for one service; unknown id shows a not-found state |
| `/new-request` | NewRequest | Form that creates a ticket and returns its ID |
| `/track` | TrackTicket | Look up a ticket by ID and see its status |
| `/roadmap` | Roadmap | Planned features, not live functionality |
| `/admin` | AdminLogin | Department picker for staff |
| `/admin/dashboard` | AdminDashboard | Edit one department's published info, selected via `?dept=<id>` |

Any unmatched path (`*`) redirects to `/` with `replace`.

## How the AI Assistant works

It is not an LLM. It is a local keyword scorer over a static intent table, with an
admin-published department layer on top. Replies are delayed ~700ms purely to make the
typing indicator feel natural.

`send()` in `src/pages/Assistant.jsx` resolves an answer in this order:

1. `detectDepartment(query)` runs first. It scans the query for department keywords (BCA,
   B.Tech CSE, Scholarship Cell) and keeps the longest match. If a department is detected
   and has any saved data, the reply is built **only** from that stored record — fees,
   admission dates, office timing, contact, documents, notice. If a department is detected
   but nothing is saved, the reply is exactly
   `No information available for this query. Please contact the respective department.`
   and resolution stops there; it does not fall through to the static answers.
2. Otherwise `matchIntent(query)` scores the 18 static intents in `src/data/knowledge.js`
   and returns the best one, along with its steps, linked service and related-question
   chips.
3. If `matchIntent` returns `null`, the assistant shows the fallback message with a CTA to
   `/new-request`.

Scoring in `src/lib/matcher.js`: the query is lowercased, punctuation-stripped and
whitespace-collapsed. For each of an intent's keywords, a substring/phrase hit anywhere in
the query scores `words * 2` (so multi-word phrases weigh more); failing that, a keyword of
4+ characters scores 1 if any query token `startsWith` it. The total is divided by the
intent's keyword count, which normalises intents with long keyword lists. A total score of
0 returns `null`.

One deliberate consequence: because department detection wins over static matching, a query
like "scholarship" routes to the Scholarship Cell and returns the not-found message until an
admin saves data for that department. That shadows the older static scholarship answer,
which is expected — live department data is meant to be authoritative.

## Department Admin Portal

`/admin` is a department picker (BCA, B.Tech CSE, Scholarship Cell) with a Login button and
intentionally no password, session or auth check. Selecting a department navigates to
`/admin/dashboard?dept=<id>`.

The dashboard is a single form with 9 fields: Department Name, Admission Start Date,
Admission End Date, Admission Fee, Course Fee, Office Timing, Contact Number, Required
Documents and Important Notice. Saving writes one record per department id. Opening the
dashboard without a valid `?dept=` shows a "no department selected" state.

There is **no access control**. Anyone who knows the URL can open `/admin` and overwrite
what students see. That is acceptable for a demo, but this must not ship to real users
without real authentication.

## Data storage

| Key | Shape | Notes |
| --- | --- | --- |
| `shd_tickets` | Array of `{ id, name, enrollment, category, description, status, createdAt }` | Seeded on first load with `CSJMU-2001` / `2002` / `2003` (Pending, In Progress, Completed) so ticket tracking demos instantly. New IDs are `CSJMU-` + `(2045 + count)`. New tickets start as `Pending`. Reads are sorted newest-first by `createdAt`. |
| `shd_departments` | Object map keyed by department id (`bca`, `cse`, `scholarship-cell`) | Each value holds the 9 admin fields, coerced to strings |

Every read and write in `src/lib/storage.js` and `src/lib/departments.js` is try/catch
guarded, so unavailable or malformed storage degrades to an empty list or empty map rather
than throwing. Clearing browser storage resets everything, including the seed tickets,
which are re-created on the next load.

## Project structure

```
src/
  main.jsx              route table, BrowserRouter
  App.jsx               shared layout (navbar, outlet, footer)
  index.css             Tailwind entry
  data/                 static content
    knowledge.js        18 assistant intents: keywords, answer, steps, serviceId
    services.js         service catalogue with documents and steps
    announcements.js    home page notices
    comingSoon.js       not-yet-live feature list
  lib/
    matcher.js          keyword scorer, related and suggested questions
    departments.js      department list, detection, localStorage record store
    storage.js          ticket store, seeding, lookup by ID
  components/           Navbar, Footer, SearchBar, SectionHeading, ServiceCard,
                        ChatBubble, Badge, StatusBadge, EmptyState
  pages/                one file per route
```

## Deployment

Deployed on Vercel with the Vite preset auto-detected: build command `npm run build`, output
directory `dist`. `vercel.json` adds an SPA rewrite sending every path to `/index.html`.
That rewrite is required because routing is client-side only — without it, refreshing or
deep-linking a route like `/services/fee` would ask Vercel for a file that does not exist
and return a 404.

## Known limitations

- Data is per-browser and per-device. Nothing is shared between users, staff edits are only
  visible in the browser that made them, and clearing storage wipes everything.
- The admin portal has no authentication whatsoever.
- The assistant only matches keywords, so genuinely novel phrasing falls through to the
  support-request fallback.
- 2 high-severity npm advisories remain in the scaffold's transitive dependency tree.
