# Property Decision Tool - HyperFrames Video Plan

## Objective

Create a 70-second product explainer showing how Property Decision Tool turns thousands of curated territory records into navigable opportunities, market context, deal calculations, and field action without asking the client to replace their current software.

Primary audience: real-estate investors, acquisitions teams, consultants, contractors, and potential white-label clients.

Primary CTA: `Bring your property data to life.`

## Format

- Master: 1920 x 1080, 16:9, 70 seconds, 30 fps.
- Optional cutdown: 1080 x 1920, 9:16, 35 seconds.
- Composition: eight timed scenes in one root HyperFrames composition.
- Audio: warm, confident narration with restrained instrumental bed.
- Captions: sentence-level captions, two lines maximum, centered in the safe lower third.

## Visual Identity

- Style: warm editorial property intelligence; professional, evidence-led, and calm rather than futuristic.
- Background: warm ivory `#FBFAF6`.
- Primary: deep forest `#073B2E`.
- Accent: decision green `#0F5A45`.
- Supporting signals: clay `#A34A2B` and amber `#AE7216`.
- Text: ink `#18231F`; muted `#647069`.
- Display type: Lora, 700-800, 64-104 px.
- Interface/body type: Geist, 350-700, 22-34 px.
- Data values: Geist Mono with tabular numerals, 42-92 px.
- Avoid neon gradients, generic technology grids, fake AI particles, six-panel dashboard montages, and CRM pipeline imagery.

## Motion Language

- Energy: medium, editorial SaaS explainer.
- Primary transition: horizontal push slide, 0.4 seconds, `power3.inOut`.
- Topic-change accent: staggered forest blocks, 0.35 seconds.
- Closing transition: gentle blur crossfade, 0.65 seconds.
- Every scene enters with varied `gsap.from()` choreography; no scene performs a separate exit before its transition.
- Category cards and record rows resolve from low contrast to full color as a path is selected.
- Numbers use short vertical reveals with tabular figures; no rolling-slot-machine animation.

## Scene Plan

### 1. Records are not decisions - 0:00-0:07

Hero frame: scattered permit, tax, probate, parcel, and violation records surround one dim property address.

On-screen copy: `Thousands of records. One question: what matters now?`

Narration: "Property opportunities are buried across tax files, permits, violations, probate records, client lists, and public data."

Motion: source labels enter from different directions; the property address sharpens last. Transition with staggered forest blocks.

### 2. Start where the work starts - 0:07-0:16

Hero frame: five equally weighted entry routes appear around the Property Decision Tool workspace: browse opportunity categories, choose from the map, open a field brief, launch from a CRM, or use plain-language search.

On-screen copy: `Browse. Map. Launch. Search. Continue.`

Narration: "Every team works differently. Start with a territory category, a map, a field brief, a property already open in the CRM, or a plain-language request."

Motion: each entry route attaches to the same workspace in sequence; none is presented as the required first step. Push slide.

### 3. Navigate thousands of records - 0:16-0:25

Hero frame: opportunity category counts, property/source filters, and a realistic record table from one configured client record set. One category selection narrows the rows; a brief search chip appears as an optional shortcut.

On-screen copy: `One customer. One authorized territory. Many ways in.`

Narration: "Clients can browse and narrow thousands of records from their own territory, while outside lists remain optional and clearly labeled."

Motion: category counts reveal first; table rows stagger upward after a category is chosen. Push slide.

### 4. See the complete record - 0:25-0:34

Hero frame: one property profile with address, APN, owner, signals, source, freshness, and additional database fields.

On-screen copy: `Original source preserved. Extra fields included.`

Narration: "Open a property to see the complete source record, not just a name and address."

Motion: standard fields reveal left to right; additional fields expand as a single vertical strip. Push slide.

### 5. Understand the market - 0:34-0:43

Hero frame: selected property on a map with four nearby sold records, then a clean value range and price-per-square-foot figure.

On-screen copy: `Nearby sold records -> Comp-based value range`

Narration: "Nearby sold properties are ranked by location, type, size, and similarity to create transparent market guidance."

Motion: map points pulse once; connecting lines draw toward the selected property; midpoint value rises into focus. Topic-change block transition.

### 6. Test every exit - 0:43-0:53

Hero frame: Flip, Rental, BRRRR, and Wholesale tabs, with MAO as the dominant result.

On-screen values: `MAO`, `Projected profit`, `Cash needed`, `Rental cash flow`.

Narration: "Then test the opportunity as a flip, rental, BRRRR, or wholesale deal using editable assumptions, not a black-box answer."

Motion: strategy tabs enter in sequence; MAO and profit values reveal vertically. Push slide.

### 7. Fit the client's workflow - 0:53-1:02

Hero frame: the client property database at center, with a client dashboard, CRM button, secure link, and outside CSV connecting around it.

On-screen copy: `One decision tool. Client systems stay connected.`

Narration: "Clients can use it as a secure standalone workspace, embed it in a dashboard, or launch it from the CRM they already use."

Motion: center database enters first; integration surfaces attach one at a time. Push slide.

### 8. Move from intelligence to action - 1:02-1:10

Hero frame: laptop analysis hands off to a phone field brief, then resolves to the Property Decision Tool title and CTA.

On-screen copy: `Find. Understand. Decide. Act.`

CTA: `Bring your property data to life.`

Narration: "From office research to field verification, Property Decision Tool turns curated data into decisions your clients can act on."

Motion: phone card rises beside the laptop; final four verbs enter with distinct timing; gentle blur crossfade to forest end card. Final-scene elements may fade out during the last 0.5 seconds.

## Source Captures Needed

- Browse opportunities screen with category counts and filters.
- The multiple starting paths: browse, map, CRM launch, field brief, import, and search.
- Selected property header and source signals.
- Complete property record panel.
- Market and comparable-property view.
- Flip, Rental, BRRRR, and Wholesale calculator states.
- Connect-data drawer showing territory, client database, and outside lists.
- Map and email-ready field-brief view.
- White-label and embed controls.

## Production Checklist

- Create `DESIGN.md` from the visual identity above before composition HTML.
- Build each scene at its fully visible hero frame before adding GSAP motion.
- Use transitions between every scene and entrance animations for every visible element.
- Add narration, then generate captions from the final audio timing.
- Run `hyperframes lint`, `hyperframes validate`, and `hyperframes inspect`.
- Run the animation map and resolve collision, off-screen, invisible, or pacing flags.
- Render the 16:9 master first; adapt the layout rather than cropping for the 9:16 cutdown.
