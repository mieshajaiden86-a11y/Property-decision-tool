# Property Decision Tool

Property Decision Tool is a browser-based real-estate opportunity workspace. It turns loaded property records into a searchable territory view, transparent comparable-property guidance, editable deal calculations, maps, printable decision summaries, website/CRM embeds, and email-ready field briefs.

This repository contains a working product, not a static mockup. It runs with included sample records and CSV imports today. A server-side connector is provided for a customer property database.

## Working capabilities

- Browse and filter property opportunities by category, property type, and source
- Search loaded records by address, owner, APN, signal, and rule-based natural-language criteria
- Import CSV property lists while preserving unfamiliar source columns
- Calculate MAO, flip profit, rental cash flow, BRRRR refinance, and wholesale spread
- Build comparable guidance from loaded records that have actual sold-price fields
- Display mapped records with supplied coordinates using MapLibre
- Print decision reports and open prefilled email summaries
- Prepare and email field briefs
- Embed the complete workspace in a website, including search, records, maps, data connection, imports, calculators, and field workflow
- Change the local product name and accent color for white-label demonstrations

See [HANDOFF.md](HANDOFF.md) for the complete product, data, integration, deployment, and security handoff.

## Local setup

Requirements: Node.js `>=22.13.0`.

```bash
npm install
npm run dev
```

Production validation:

```bash
npm test
```

## Database connector

Copy `.env.example` to `.env.local` and configure:

```text
PROPERTY_DATA_API_URL=
PROPERTY_DATA_API_KEY=
PROPERTY_DATA_TERRITORY_ID=
```

Secrets must remain in environment settings and must never be committed.

## Main project surfaces

- `app/property-tool.tsx` - product UI and calculation logic
- `app/api/connectors/search/route.ts` - server-side property database adapter
- `public/embed.js` - website/CRM embed loader
- `tests/rendered-html.test.mjs` - production behavior checks
- `hyperframes-video-plan.md` - product-video production plan
- `.openai/hosting.json` - current Sites project binding

## Current live product

[https://property-decision-tool.mimiderrick.chatgpt.site](https://property-decision-tool.mimiderrick.chatgpt.site)

The live product is currently public. Review the access and role plan in `HANDOFF.md` before onboarding paying customers.

## Website embed behavior

`public/embed.js` opens the complete workspace by default and accepts `data-brand`, `data-accent`, and an optional `data-property` preselection. Use `data-mode="calculator"` only when a restricted, public calculator is specifically desired. The workspace includes the original opportunity browser, search, owner/source fields, CSV import, connector controls, maps, property records, market comparisons, field preparation, and all four strategy calculators.
