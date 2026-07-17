# Property Decision Tool - Complete Project Handoff

## 1. Product purpose

Property Decision Tool is a reusable browser product that helps real-estate professionals navigate property records, understand a property, test potential deal structures, review nearby sold records, and prepare the next action.

It is deliberately separate from the upstream business or database brand. The default product name is **Property Decision Tool** until an approved branding kit or paying client white-label configuration is supplied.

The product is designed to work in four delivery forms:

1. A standalone browser application
2. A secure link opened to a known property
3. An embedded module inside a website, dashboard, portal, or CRM
4. A white-label client product backed by a client-specific property database

## 2. Current status

This is a functional application with sample data. It is not a static design mockup.

### Works now without a connected database

- Browse the records loaded in the current browser session
- Filter by property type, opportunity signal, and source
- Search by address, APN, owner, category, and supported rule-based phrases
- Import a CSV containing an address column
- Preserve additional imported columns in the complete property record
- Calculate flip/MAO, rental, BRRRR, and wholesale scenarios
- Edit assumptions and immediately recalculate results
- Compare the selected property with loaded sold-price records
- Display records on a map when valid coordinates were supplied
- Select map markers and move between property views
- Print the browser decision report
- Open a prefilled email decision summary
- Prepare an email-ready field brief
- Copy working embed code
- Prefill an embedded or directly launched property by ID, APN, or address
- Apply a local demonstration name and accent color

### Requires a configured client database or production service

- Permanent customer records across devices
- Persistent saved searches and client-specific filters
- Authentication and secure user roles
- Territory enforcement beyond the upstream connector
- A shared assignment queue and field-rep status updates
- Photos and document uploads
- Persistent client branding across users and devices
- Direct Gmail sending
- Google Maps or Mapbox providers
- Production parcel polygons, geocoding, AVM, MLS, or licensed sales feeds
- Audit logs, billing, seat limits, and customer administration

The interface must never describe a connection-dependent function as completed until the corresponding service exists.

## 3. Truth and evidence rules

The product must not manufacture property facts.

- Sample records are demonstration data.
- Imported or connected values are displayed as supplied by their source.
- Additional source fields remain attached to the property record.
- Missing coordinates do not generate a fake property location.
- Comparable guidance uses records with a positive `soldPrice`; ARV is not silently substituted as a sale.
- Calculations are estimates based on visible or editable assumptions.
- Signals such as probate, vacancy, liens, permits, or foreclosure are not independently verified by the application.
- Users must review the original source, title, condition, valuation, and applicable laws.

## 4. User entry paths

Search is optional, not mandatory. A user can begin by:

- Browsing the entire loaded opportunity set
- Choosing an opportunity category
- Filtering property type, source, or signal
- Selecting a record from the map
- Opening a property from a CRM or secure link
- Importing an outside list
- Searching by known property information
- Describing supported criteria in plain language

## 5. Application architecture

### Frontend

- React 19
- Next.js-compatible app structure
- vinext/Vite production runtime
- TypeScript
- MapLibre GL
- Papa Parse for browser CSV import
- Phosphor icons
- Responsive CSS in `app/globals.css`

### Server surface

`app/api/connectors/search/route.ts` is the server-side database adapter. It keeps the upstream URL and API key out of browser code.

The route accepts:

```text
GET /api/connectors/search?q=<search>&limit=<1-250>
```

It forwards the following upstream query parameters:

```text
q=<search>
limit=<bounded limit>
territory=<configured territory ID, when present>
```

Environment variables:

```text
PROPERTY_DATA_API_URL=
PROPERTY_DATA_API_KEY=
PROPERTY_DATA_TERRITORY_ID=
```

The upstream service should return one of these shapes:

```json
{
  "records": [],
  "total": 0,
  "nextCursor": null
}
```

or:

```json
{
  "data": [],
  "count": 0,
  "next_cursor": null
}
```

An array response is also accepted. The upstream database remains responsible for authentication, authorization, and territory enforcement.

## 6. Normalized property record

The browser currently normalizes incoming rows into this working record:

```ts
type PropertyRecord = {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  apn: string;
  county: string;
  owner: string;
  propertyType: string;
  beds: number;
  baths: number;
  sqft: number;
  yearBuilt: number;
  lat: number;
  lng: number;
  askingPrice: number;
  arv: number;
  repairs: number;
  rent: number;
  soldPrice: number;
  saleDate: string;
  signals: string[];
  source: string;
  refreshed: string;
  rawFields: Record<string, unknown>;
};
```

Unknown fields are preserved in `rawFields`. Do not discard the raw source record when a persistent database is added.

### Recognized CSV aliases

The importer recognizes common aliases for:

- Address/property address/street/site address
- APN/parcel/parcel number/parcel ID
- Owner/owner name/property owner
- Property type/type/land use
- Beds/bedrooms and baths/bathrooms
- Square feet/building size
- Latitude/longitude
- Asking price/purchase price
- ARV/after-repair value/estimated value
- Repair cost/rehab
- Rent/monthly rent
- Sold price/sale price/closed price
- Sale date/sold date/close date
- Signals/category/tags/lead category
- Last verified/updated/refreshed

Address is the only required CSV field. Records without coordinates remain usable but are not placed on the map.

## 7. Calculations

All displayed calculation outputs are derived from input values. They are not AI-generated.

### Flip and MAO

```text
selling costs = ARV x selling-cost percentage
holding costs = holding months x monthly holding cost
closing costs = purchase price x closing-cost percentage
project cost = purchase + repairs + holding + selling + closing
projected profit = ARV - project cost
MAO = ARV - repairs - holding - selling - target profit - closing
cash needed = down payment + repairs + holding + closing
cash-on-cash ROI = projected profit / estimated cash needed
```

### Rental

```text
monthly cash flow = monthly rent - monthly financing - monthly operating costs
```

### BRRRR

```text
estimated refinance = ARV x editable refinance LTV
cash left in deal = project cost - estimated refinance
```

### Wholesale

```text
available assignment spread = max(0, investor MAO - current purchase price)
```

These are decision-support calculations, not underwriting approval or a guarantee of value or profit.

## 8. Comparable-property logic

The selected property is compared with loaded records that:

- Are not the selected property
- Have square footage
- Have a positive sold price
- Are within 10 miles when both records have coordinates

Similarity considers ZIP/city, property type, size, bedrooms, and distance. The view uses up to six best matches.

The indicated value range is calculated from the selected property's square footage and comparable price-per-square-foot values. Sale validity, condition, concessions, relationship, and arms-length status must still be checked.

## 9. Embed and direct launch

The loader is `public/embed.js`.

Example:

```html
<div id="property-decision-tool"></div>
<script
  src="https://property-decision-tool.mimiderrick.chatgpt.site/embed.js"
  data-target="property-decision-tool"
  data-property="PROPERTY_ID_OR_APN"
  data-brand="Client Name">
</script>
```

The script creates a responsive-width iframe and passes the property and brand parameters to the application. If the requested property is not already loaded, the application queries the configured server connector.

The current public product still exposes owner-oriented controls. Before broad client distribution, add the access modes below.

## 10. Required access modes

### Owner/admin

Can access:

- Data connection setup
- Embed code
- White-label configuration
- Customer/territory configuration
- User and billing administration when added

### Client team member

Can access:

- Authorized property records
- Search and browse
- Calculators and comparable views
- Maps and field briefs
- Approved exports and reports

Should not see master connection credentials or platform-wide controls.

### Shared or embedded viewer

Should receive only the permitted property and decision views. Hide connection, embed, white-label, and owner settings automatically.

True permission enforcement requires server-side authentication and tenant-aware authorization. A query-string mode alone is not security.

## 11. White-label behavior

Current behavior:

- The default product name is Property Decision Tool.
- Save Brand writes a demonstration name and accent color to local browser storage.
- The saved value affects only that browser/device.
- The embed code can pass the current brand name into the iframe.

Production behavior to add:

- Store brand configuration by customer/tenant in the database.
- Restrict brand editing to owner/admin or approved reseller roles.
- Load brand configuration server-side for every authorized user and embed.
- Add approved logos, fonts, domains, email sender settings, and report templates.

## 12. Field workflow

Current behavior prepares a real email-ready field brief containing property, APN, recipient role, visit goal, instructions, and supplied signals.

It does not yet save or deliver a team assignment. A production assignment service should add:

- Assignment ID
- Customer and territory ID
- Assigned user
- Status and due date
- Instructions and safety restrictions
- Photos/documents
- GPS/time metadata where lawful and appropriate
- Notes and completion result
- Audit timestamps
- Webhook or CRM update

## 13. Security and privacy

- Never place database credentials in frontend code or GitHub.
- Keep API keys in hosting environment settings.
- Enforce territory access in the upstream database/API.
- Use authenticated, tenant-aware server checks for customer data.
- Do not rely on hidden buttons or URL parameters as authorization.
- Apply data retention and deletion policies.
- Log source, collection time, freshness, and user-added changes.
- Clearly distinguish confirmed, inferred, incomplete, stale, imported, and user-entered values.
- Review DNC, outreach, privacy, public-record, court-record, fair-housing, and local legal requirements before operational use.

## 14. Development and validation

Requirements:

```text
Node.js >= 22.13.0
```

Install and run:

```bash
npm install
npm run dev
```

Production build and tests:

```bash
npm test
```

The current automated checks verify:

- Server rendering
- Product metadata
- Calculator, connector, map, embed, and field-brief surfaces
- Removal of known placeholder controls
- Safe behavior when no upstream database is configured

## 15. Deployment

The current live product is hosted at:

[https://property-decision-tool.mimiderrick.chatgpt.site](https://property-decision-tool.mimiderrick.chatgpt.site)

`.openai/hosting.json` binds this source to the existing Sites project. Do not replace the opaque `project_id` unless intentionally creating a separate deployment.

For another host, provide a Node/Cloudflare-compatible build environment and set the same server environment variables. Run `npm test` before deployment.

## 16. Source control handoff

Recommended clone flow:

```bash
git clone https://github.com/mieshajaiden86-a11y/Property-decision-tool.git
cd Property-decision-tool
npm install
npm test
```

Recommended branch protection after the initial import:

- Keep `main` deployable.
- Require pull requests for product changes.
- Require the production test before merge.
- Do not commit `.env.local`, archives, screenshots, or generated build folders.

## 17. Priority roadmap

1. Add secure owner, client-team, and shared/embed access modes.
2. Connect the first real client database and enforce territory authorization.
3. Store persistent tenant branding and workspace configuration.
4. Add persistent saved records, notes, statuses, and assignments.
5. Add a production tile/geocoding provider and parcel layers as required.
6. Connect a licensed comparable-sales source where available.
7. Add document/photo storage and source-evidence views.
8. Add audit logs, exports, alerts, and CRM webhooks.
9. Add client onboarding, seat/territory administration, and billing.
10. Complete the planned HyperFrames product video after the customer-safe access mode is implemented.

## 18. Important files

```text
app/property-tool.tsx                  Main product and calculations
app/globals.css                        Responsive product styling
app/api/connectors/search/route.ts     Server-side database adapter
public/embed.js                        Website/CRM embed loader
tests/rendered-html.test.mjs           Production behavior checks
hyperframes-video-plan.md              Product video plan
.env.example                           Environment variable template
.openai/hosting.json                   Existing Sites binding
```

## 19. Handoff acceptance checklist

- [ ] Clone the repository successfully
- [ ] Install dependencies
- [ ] Run `npm test`
- [ ] Open the sample product locally
- [ ] Review calculation formulas with the business owner
- [ ] Confirm the first property-data API contract
- [ ] Decide customer authentication and tenant model
- [ ] Implement customer-safe shared/embed mode
- [ ] Configure production secrets outside GitHub
- [ ] Test mobile, laptop, print, email, map, CSV, and embed flows
- [ ] Review legal and data-use requirements for each lead category and territory
