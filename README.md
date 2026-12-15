# Gasha (ጋሻ)

An insurance comparison and quote-request marketplace for Ethiopia. Amharic first, English second.

## Run it

```bash
npm install
vercel env pull .env.local   # gets DATABASE_URL from the linked Vercel project
npm run dev                  # http://localhost:3000
```

The database is Postgres (Neon, provisioned through Vercel). Tables are created and filled with sample data the first time the app connects to an empty database. Set `PORTAL_PASSWORD` to put a password on the insurer portal. See `.env.example`.

## What is in it

| Page | What it does |
| --- | --- |
| `/compare/motor`, `/compare/health` | Side-by-side comparison on a standard cover schema, with estimated premiums, exclusions, and what you give up with the cheapest option. Tick insurers and send one quote request. |
| `/business` | One request for several kinds of company insurance (fleet, staff health, property, cargo…), with vehicle and staff lists pasted from Excel. |
| `/track/[ref]` | The customer sees each insurer's status, reply deadline and quotes side by side, and picks one. |
| `/insurer/[id]` | Insurer inbox with deadlines; open a request, send a quote or decline with a reason. |
| `/insurers` | Public scorecard of reply rate and reply time per insurer, plus how ranking works. |

## Code map

- `src/lib/catalog.ts`: the standard cover features per line, and the business lines. Add a line here first.
- `src/lib/pricing.ts`: indicative premium formulas.
- `src/lib/seed.ts`: sample insurers and products. Replace with data from partner insurers.
- `src/lib/queries.ts`: all database access.
- `src/app/actions.ts`: form handlers.

## Not built yet

- Real sign-in for insurer staff and an admin console (the portal only has one shared demo password).
- SMS / Telegram notifications and reminders to late insurers.
- Online payment and policy issuance (depends on the licence Gasha holds).
