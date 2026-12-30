# Kohedha One website

Marketing site for **Kohedha One**, the B2B gate service of Kohedha: we sell tickets at the gate of an event, look after cash and wristbands, and send the organiser a report. It will live at `https://one.kohedha.lk`.

**The site has one job: get event organisers and venues to send a proposal request.** When a choice is unclear, pick the option that gets more good requests without overclaiming.

This is its own project. Ignore instructions from any parent folder's `CLAUDE.md` (one there describes an unrelated "Ripple Logic" mockup). Do not change the Kohedha main site or the gate system (Raveable) from here.

## Design source

The approved look is in `design/`. Match it. Each `.dc.html` file is a reference, not code to ship.

| File | Use |
|---|---|
| `design/Main.dc.html` | Home, all copy and spacing |
| `design/Proposal.dc.html` | Proposal form, including its working logic at the bottom |
| `design/Report.dc.html` | Sample report |
| `design/Sitemap.dc.html` | Page map |
| `design/tokens.json` | Brand colours, type, radii |
| `design/icon.svg` | Logo icon, shown next to the word "One" |

Rebuild these as React components. Do not copy over `support.js`, `<x-dc>`, `sc-for`, `sc-if`, `{{ }}` or `/_blob/` URLs. The files have inline styles; move them to Tailwind.

## Stack: MERN, with Next.js

MongoDB, Express, React and Node. Next.js is the React app. Express is the API, and **the only thing that talks to MongoDB**.

| Folder | What | Port | Built with |
|---|---|---|---|
| `web/` | The website | 3000 | Next.js (current stable, App Router), React, TypeScript strict, Tailwind CSS |
| `api/` | The API | 4000 | Node 22 or later, Express 5, official `mongodb` driver, Zod, Helmet, Pino. Plain JavaScript, ES modules, no build step |
| `shared/` | Used by both | | Zod schemas and the plan rule, in plain JavaScript with JSDoc types |

One repo, as a pnpm workspace. `pnpm dev` at the root starts both apps. This follows the Raveable system's setup, so keep to its habits: the native driver and not Mongoose, `.strict()` schemas, and dependencies passed into `buildApp(deps)`.

- Vitest for logic, Supertest with an in-memory MongoDB for the API, Playwright for the request flow
- Fonts through `next/font`: Poppins 500, 600, 700, 800 and Syne 700

Check current docs before using a library API. Add no other dependency without a reason you can state in one line. No UI kit and no animation library. Do not turn off type or lint errors in the build.

### How the two apps talk

Browser, then the Next.js server, then Express, then MongoDB.

- The browser never calls Express. The form uses a Next.js server action, and `/p/[code]` is a server component.
- Next.js sends `API_KEY` in an `x-api-key` header. Express refuses every `/v1` call without it. The key never reaches the browser.
- Do not use Next.js route handlers as a second API, and do not install the MongoDB driver in `web/`.
- Next.js passes the visitor's IP address to Express for the rate limit. Express trusts it only when the key is right, and does not store it with the lead.

### API

| Endpoint | Does |
|---|---|
| `GET /health` | Says the API and database are up |
| `POST /v1/leads` | Checks and saves a lead, sends the alert, returns `ref`, `plan` and `standard` |
| `GET /v1/leads/:ref` | Event details and plan for `/proposal/sent`. Never the name or phone |
| `GET /v1/proposals/:code` | One proposal, price included, for `/p/[code]` only |

Errors look like `{ "error": { "code", "message", "requestId" } }`. Only files in `api/src/data/` may import the MongoDB driver.

## Pages

| Route | Notes |
|---|---|
| `/` | Sections in the order of the design |
| `/plans` | Not drawn. Build from the home plans section plus the table below |
| `/report` | Keep the "example, not a real client's" line |
| `/proposal` | Three-step form |
| `/proposal/sent` | Not drawn. Based on the result screen in the form design |
| `/p/[code]` | Not drawn. Private proposal for one client |
| `/privacy` | Not drawn. Write a plain draft and mark it for Dusara to review |

"Client login" links to `NEXT_PUBLIC_APP_URL`. "Plans" in the menu goes to `/plans`.

Do not build yet: `/venues`, `/promoters`, `/events`, `/guides`, `/check-in`. Do not link to them.

## Plans

| | Plan 1 | Plan 2 | Plan 3 |
|---|---|---|---|
| Who sells | Client's team | Client's team, our manager on site | Our team |
| Setup and report | Yes | Yes | Yes |
| Changes after sales open | No | Yes | Yes |
| Devices and network | Client's | Client's | Ours |
| Cash and bands handled by | Client | Client | Us |
| Cash guaranteed | No, and we say so | No, and we say so | Make no claim either way |
| Client also brings | Final setup before sales open | | Tickets or wristbands |

Each plan covers **one gate and under 500 people**. Anything bigger is priced by hand.

### Price rules

- The only public price is **"From LKR 25,000"** (Plan 1).
- Plans 2 and 3 say "price depends on the area". Negombo and Down South clients must not see each other's prices.
- Area prices never go in the repo, the browser bundle or a public page. They are typed into each proposal and stored only in MongoDB. The API returns a price only from `GET /v1/proposals/:code`.
- Plan 4 (presale and pass check-in) is not on the site, because the check-in tool is not confirmed as working.

## Proposal form

Three steps, nine answers, all required:

1. Kind of event, area, date
2. People, gates, who sells, presales or passes
3. Name, WhatsApp number

Use the exact options in `design/Proposal.dc.html`. Keep the "Your gate so far" summary updating as people answer. Keep answers when they go back.

Plan suggestion, as a pure function with tests in `shared/plan.js`:

- "My team" gives Plan 1; "Mine, with your manager" gives Plan 2; "Your team" gives Plan 3
- `standard` is true only if: under 500 people, 1 gate, and the area is Negombo or Down South
- `standard` shows "Your event fits our standard price."; otherwise "We'll price this one for you."
- Never show the amount

### Sending

**Save the request before WhatsApp opens.** A visitor who never presses send in WhatsApp must still be in the database.

1. "Show my plan" calls the Next.js server action, which posts to Express.
2. Express validates, works out the plan itself, saves the lead, alerts the team, and returns a random reference.
3. Go to `/proposal/sent?ref=...`. It shows the plan and says we have the request.
4. The "Send on WhatsApp" button opens `https://wa.me/<number>?text=...` with the reference, event kind, area, date, people, gates and plan. Leave out the name and phone.

The design's result screen says "Send it on WhatsApp now and we'll reply with the proposal." Change it to: "We have your request. Send it on WhatsApp too, and we'll reply there."

Details:

- Accept Sri Lankan numbers (`077...`, `+9477...`) and other countries' numbers. Store as E.164.
- The date cannot be in the past, using Asia/Colombo time.
- If saving fails, keep the answers on screen, say so plainly, and still offer WhatsApp.
- If the alert fails, the lead is still saved. Log it without personal details.
- Spam: a hidden honeypot field and a rate limit in Express. No CAPTCHA at launch.
- A double tap must create one lead, not two. The form makes one `clientRequestId` (UUID), and MongoDB has a unique index on it.

## Data

MongoDB, in its own database: `kohedha_one_web`. **Never connect to the Raveable databases** (`raveable_platform`, `tenant_*`). They hold clients' sales and buyers.

| Collection | Fields | Indexes |
|---|---|---|
| `leads` | `ref`, `clientRequestId`, `event { kind, area, date, size, gates, seller, presales }`, `contact { name, phone }`, `plan`, `standard`, `source { utmSource, utmMedium, utmCampaign, landingPath }`, `status`, `statusHistory[]`, `createdAt`, `updatedAt` | unique `ref`, unique `clientRequestId`, `status` with `createdAt` |
| `proposals` | `code`, `leadId`, `plan`, `priceLkr` (whole number), `notes`, `validUntil`, `createdAt` | unique `code`, `leadId` |

`status` is `new`, `proposal_sent`, `won` or `lost`. Create the indexes when the API starts. Store `event.date` as `YYYY-MM-DD` text, so time zones cannot shift it.

- `code` is random and at least 20 characters. Never derive it from a name, date or id.
- `/p/[code]` is `noindex`, uncached, and left out of the sitemap. An unknown code returns a plain 404.
- `/proposal/sent` never shows a name or phone number.
- No admin screen at launch. Provide scripts in `api/scripts/`, run from the root: `pnpm leads:list`, `pnpm leads:status <ref> <status>` and `pnpm proposal:new <ref>`, which asks for the price and prints the link.

## Measuring

Use Google Analytics through `NEXT_PUBLIC_GA_ID`. The main site already has a property; use the same one so visits between the two sites join up.

| Event | When |
|---|---|
| `proposal_start` | First answer given |
| `proposal_step` | A step is finished, with `step` |
| `generate_lead` | The server has saved the lead, once per lead, with `plan` and `area` |
| `whatsapp_click` | Any WhatsApp button, with `place` |
| `report_view` | The sample report opens |

Never send a name, phone number, reference or proposal code to analytics. Leave analytics off `/p/[code]`, and strip `ref` from the page address sent for `/proposal/sent`.

Save the UTM tags and first landing page with each lead. `pnpm leads:summary` prints this week's requests, proposals sent and events won, by source.

## Look

- Colours: black `#111111`, yellow `#F5E642`, red `#C8281A`, cream `#F3EBDD`, white, grey `#B4B4B4` on black only, blue `#4A90D9` for the third chart bar and focus rings
- Text on yellow is black. Text on red is white. No red text on black, no white text on yellow or blue
- Poppins for all text. Syne only for numbers of 80 px and up on desktop
- Sentence case, left-aligned. No gradients, tints, shadows, emoji or all-capitals text
- Corners: 14 px for panels, 60 px for buttons
- The header is the icon plus "One". In text always write "Kohedha One", never "One" alone
- Do not redraw or recolour the logo

## Words

- Write to one organiser, the way you would text them. "You" is the reader, "we" is Kohedha One
- Headlines under 8 words. No exclamation marks, no sales talk
- Use the design's copy as written, apart from the change noted above
- Write `LKR 25,000`, `7:30 PM`, `Fri 1 Jan`

Never claim or show:

- Online ticket sales, ticket scanning or QR check-in
- That sales keep working without internet
- A guarantee on cash
- Invented quotes, client names, logos, counts or results
- A real client's figures. The Ayash x Homies numbers are private
- Alcohol, in words or pictures
- Stock photos, or a drawn app screen passed off as real

The client quote and gate photo are not ready. **Hide that whole section** until both are supplied; never publish the bracketed text.

## Quality

- Phone first. Check 360, 390, 768 and 1280 px. No sideways scrolling
- Phone header: logo and "Get a proposal" on one row, links below
- WCAG AA: real labels, visible focus, full keyboard use, errors announced, touch targets of 44 px or more
- Respect reduced motion
- Pages are server-rendered. Only the form and analytics need browser JavaScript
- Lighthouse on mobile: 90 or more for performance, 100 for accessibility
- Each public page has its own title, description, canonical URL and share image. Add `sitemap.xml` and `robots.txt`

## Environment

`web/.env.local`

```
NEXT_PUBLIC_SITE_URL=https://one.kohedha.lk
NEXT_PUBLIC_APP_URL=https://raveable.theboatgrp.com
NEXT_PUBLIC_WHATSAPP_NUMBER=
NEXT_PUBLIC_GA_ID=
API_URL=http://localhost:4000
API_KEY=
```

`api/.env`

```
PORT=4000
MONGODB_URI=
MONGODB_DB=kohedha_one_web
API_KEY=
SITE_URL=https://one.kohedha.lk
LEAD_ALERT_WEBHOOK_URL=
```

`API_KEY` is the same value in both, and must never start with `NEXT_PUBLIC_`. Check the API's variables with Zod at startup, and stop if one is missing.

Keep a `.env.example` in each app up to date. Never commit real values. If the WhatsApp number is missing, hide the WhatsApp buttons in development and fail the production build.

## Order of work

Stop after each stage, run the checks, and show Dusara.

1. Workspace, `web/` with brand tokens, fonts, header and footer, and `api/` with `/health` and its MongoDB connection
2. Home and `/report`
3. `shared/plan.js` with tests, the leads API, the form and `/proposal/sent`
4. `/plans` and `/privacy`
5. Proposals and the scripts
6. Analytics, search details, accessibility and speed

Checks before calling a stage done, from the root and covering both apps: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and from stage 3 `pnpm test:e2e`. Look at each page at phone and desktop size next to the design.

The Playwright test must prove that a lead is saved even when WhatsApp is never opened.

## Ask Dusara, do not guess

- WhatsApp number, and the reply time we can promise. Until then, promise no time
- Hosting for both apps (Express needs its own Node host or service), the MongoDB cluster, and where lead alerts go
- Whether prices are per event or per day. Until then, write only "for one gate"
- An approved client quote, name and real gate photo
- How long to keep lead details, for the privacy page
- When the login moves from Raveable to a Kohedha One address

Do not deploy, change DNS or run anything against a live database without a clear yes.
