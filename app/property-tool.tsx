"use client";

import {
  ArrowRight,
  Buildings,
  Calculator,
  Check,
  ClipboardText,
  CloudArrowUp,
  Code,
  Database,
  EnvelopeSimple,
  FileCsv,
  Flag,
  GearSix,
  HouseLine,
  Info,
  LinkSimple,
  ListMagnifyingGlass,
  MagnifyingGlass,
  MapPin,
  NavigationArrow,
  PaintBrush,
  Printer,
  SlidersHorizontal,
  SpinnerGap,
  UploadSimple,
  UserCircle,
  Warning,
  X,
} from "@phosphor-icons/react";
import maplibregl, { Map as MapLibreMap, Marker } from "maplibre-gl";
import Papa from "papaparse";
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Strategy = "Flip" | "Rental" | "BRRRR" | "Wholesale";
type Panel = "data" | "map" | "email" | "embed" | "brand";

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
  signals: string[];
  source: string;
  refreshed: string;
};

const demoProperties: PropertyRecord[] = [
  {
    id: "atl-1842",
    address: "1842 Laurel Ridge Dr",
    city: "Atlanta",
    state: "GA",
    zip: "30318",
    apn: "17 019100060317",
    county: "Fulton County",
    owner: "Estate of Mary L. Carter",
    propertyType: "Single family",
    beds: 3,
    baths: 2,
    sqft: 1348,
    yearBuilt: 1954,
    lat: 33.8058,
    lng: -84.4416,
    askingPrice: 164000,
    arv: 342000,
    repairs: 58500,
    rent: 2450,
    signals: ["Tax delinquent", "Probate", "Open permit", "Absentee owner"],
    source: "LeadCurate sample feed",
    refreshed: "Today, 8:42 AM",
  },
  {
    id: "atl-1979",
    address: "1979 Collier Rd NW",
    city: "Atlanta",
    state: "GA",
    zip: "30318",
    apn: "17 019000040128",
    county: "Fulton County",
    owner: "Northway Holdings LLC",
    propertyType: "Single family",
    beds: 3,
    baths: 2,
    sqft: 1512,
    yearBuilt: 1961,
    lat: 33.8074,
    lng: -84.4488,
    askingPrice: 218000,
    arv: 365000,
    repairs: 42000,
    rent: 2600,
    signals: ["Vacant", "Code violation", "LLC owned"],
    source: "CSV import",
    refreshed: "Yesterday",
  },
  {
    id: "atl-1627",
    address: "1627 Huff Rd NW",
    city: "Atlanta",
    state: "GA",
    zip: "30318",
    apn: "17 018700020212",
    county: "Fulton County",
    owner: "J. R. Bennett",
    propertyType: "Duplex",
    beds: 4,
    baths: 2,
    sqft: 1880,
    yearBuilt: 1958,
    lat: 33.7898,
    lng: -84.4419,
    askingPrice: 245000,
    arv: 405000,
    repairs: 67000,
    rent: 3400,
    signals: ["Out-of-state owner", "Long-term ownership"],
    source: "Client database",
    refreshed: "Jul 15, 2026",
  },
];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFrom = (value: unknown, fallback = 0) => {
  const parsed = Number(String(value ?? "").replace(/[$,]/g, ""));
  return Number.isFinite(parsed) ? parsed : fallback;
};

const readFirst = (row: Record<string, unknown>, names: string[]) => {
  const keys = Object.keys(row);
  const found = keys.find((key) => names.includes(key.toLowerCase().trim()));
  return found ? row[found] : undefined;
};

function csvToRecord(row: Record<string, unknown>, index: number): PropertyRecord | null {
  const address = String(readFirst(row, ["address", "property address", "street", "site address"]) ?? "").trim();
  if (!address) return null;
  const city = String(readFirst(row, ["city", "municipality"]) ?? "").trim();
  const state = String(readFirst(row, ["state"]) ?? "").trim();
  const zip = String(readFirst(row, ["zip", "zipcode", "postal code"]) ?? "").trim();
  const signalText = String(readFirst(row, ["signals", "signal", "category", "tags", "lead category"]) ?? "Imported");
  return {
    id: `import-${Date.now()}-${index}`,
    address,
    city,
    state,
    zip,
    apn: String(readFirst(row, ["apn", "parcel", "parcel number", "parcel id"]) ?? "Not provided"),
    county: String(readFirst(row, ["county"]) ?? "County not provided"),
    owner: String(readFirst(row, ["owner", "owner name", "property owner"]) ?? "Owner not provided"),
    propertyType: String(readFirst(row, ["property type", "type", "land use"]) ?? "Property"),
    beds: numberFrom(readFirst(row, ["beds", "bedrooms"])),
    baths: numberFrom(readFirst(row, ["baths", "bathrooms"])),
    sqft: numberFrom(readFirst(row, ["sqft", "square feet", "building size"])),
    yearBuilt: numberFrom(readFirst(row, ["year built", "year"])),
    lat: numberFrom(readFirst(row, ["lat", "latitude"]), 33.749),
    lng: numberFrom(readFirst(row, ["lng", "lon", "longitude"]), -84.388),
    askingPrice: numberFrom(readFirst(row, ["asking price", "price", "purchase price"])),
    arv: numberFrom(readFirst(row, ["arv", "after repair value", "estimated value"])),
    repairs: numberFrom(readFirst(row, ["repairs", "repair cost", "rehab"])),
    rent: numberFrom(readFirst(row, ["rent", "monthly rent"])),
    signals: signalText.split(/[|;,]/).map((item) => item.trim()).filter(Boolean),
    source: "CSV import",
    refreshed: "Just imported",
  };
}

export function PropertyTool() {
  const [records, setRecords] = useState<PropertyRecord[]>(demoProperties);
  const [selectedId, setSelectedId] = useState(demoProperties[0].id);
  const [query, setQuery] = useState("");
  const [searchNotice, setSearchNotice] = useState("Search by address, APN, owner, category, or describe a situation.");
  const [strategy, setStrategy] = useState<Strategy>("Flip");
  const [advanced, setAdvanced] = useState(false);
  const [view, setView] = useState<"analyze" | "map">("analyze");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [brandName, setBrandName] = useState("Your Brand");
  const [accent, setAccent] = useState("#0f5a45");
  const [assigned, setAssigned] = useState(false);
  const [copied, setCopied] = useState(false);
  const [connectorStatus, setConnectorStatus] = useState("Not configured");
  const fileInput = useRef<HTMLInputElement>(null);

  const selected = records.find((record) => record.id === selectedId) ?? records[0];
  const [arv, setArv] = useState(selected.arv);
  const [purchase, setPurchase] = useState(selected.askingPrice);
  const [repairs, setRepairs] = useState(selected.repairs);
  const [holdingMonths, setHoldingMonths] = useState(6);
  const [monthlyHolding, setMonthlyHolding] = useState(1450);
  const [sellingPct, setSellingPct] = useState(8);
  const [targetProfit, setTargetProfit] = useState(42000);
  const [downPaymentPct, setDownPaymentPct] = useState(20);

  useEffect(() => {
    setArv(selected.arv || 300000);
    setPurchase(selected.askingPrice || 0);
    setRepairs(selected.repairs || 0);
  }, [selected.id, selected.arv, selected.askingPrice, selected.repairs]);

  useEffect(() => {
    const savedBrand = window.localStorage.getItem("property-tool-brand");
    const savedAccent = window.localStorage.getItem("property-tool-accent");
    if (savedBrand) setBrandName(savedBrand);
    if (savedAccent) setAccent(savedAccent);
  }, []);

  const results = useMemo(() => {
    const sellingCosts = arv * (sellingPct / 100);
    const holdingCosts = holdingMonths * monthlyHolding;
    const closingCosts = purchase * 0.025;
    const projectCost = purchase + repairs + holdingCosts + sellingCosts + closingCosts;
    const profit = arv - projectCost;
    const mao = Math.max(0, arv - repairs - holdingCosts - sellingCosts - targetProfit - closingCosts);
    const cashNeeded = purchase * (downPaymentPct / 100) + repairs + holdingCosts + closingCosts;
    const roi = cashNeeded > 0 ? (profit / cashNeeded) * 100 : 0;
    const monthlyCashFlow = selected.rent - purchase * 0.0062 - 420;
    const wholesaleFee = Math.max(0, mao - purchase);
    const refinance = arv * 0.75;
    const cashLeft = Math.max(0, projectCost - refinance);
    return { sellingCosts, holdingCosts, closingCosts, projectCost, profit, mao, cashNeeded, roi, monthlyCashFlow, wholesaleFee, refinance, cashLeft };
  }, [arv, sellingPct, holdingMonths, monthlyHolding, purchase, repairs, targetProfit, downPaymentPct, selected.rent]);

  const verdict = purchase <= results.mao ? "Within your target" : purchase <= results.mao * 1.08 ? "Close — verify the numbers" : "Offer needs work";

  function runSearch(event?: FormEvent) {
    event?.preventDefault();
    const terms = query.toLowerCase().split(/\s+/).filter((term) => term.length > 2);
    if (!terms.length) {
      setSearchNotice(`${records.length} properties are ready to review.`);
      return;
    }
    const match = records.find((record) => {
      const haystack = [record.address, record.city, record.state, record.zip, record.apn, record.county, record.owner, ...record.signals].join(" ").toLowerCase();
      return terms.every((term) => haystack.includes(term)) || terms.some((term) => haystack.includes(term));
    });
    if (match) {
      setSelectedId(match.id);
      setSearchNotice(`Best match selected from ${records.length} connected records.`);
    } else {
      setSearchNotice("No local match. Connect a source or import a CSV to search more records.");
      setPanel("data");
    }
  }

  function importCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data }) => {
        const imported = data.map(csvToRecord).filter((record): record is PropertyRecord => Boolean(record));
        if (imported.length) {
          setRecords((current) => [...imported, ...current]);
          setSelectedId(imported[0].id);
          setSearchNotice(`${imported.length} properties imported and ready to search.`);
          setPanel(null);
        } else {
          setSearchNotice("The file needs at least an Address or Property Address column.");
        }
      },
    });
    event.target.value = "";
  }

  async function testConnector() {
    setConnectorStatus("Checking…");
    try {
      const response = await fetch("/api/connectors/search?q=property");
      const payload = await response.json();
      setConnectorStatus(payload.configured ? "Connected" : "Ready for server details");
    } catch {
      setConnectorStatus("Could not reach connector");
    }
  }

  function saveBrand() {
    window.localStorage.setItem("property-tool-brand", brandName);
    window.localStorage.setItem("property-tool-accent", accent);
    setPanel(null);
  }

  const embedCode = `<div id="property-decision-tool"></div>\n<script src="${typeof window === "undefined" ? "https://your-domain.com" : window.location.origin}/embed.js" data-target="property-decision-tool" data-property="${selected.id}" data-brand="${brandName}"></script>`;

  async function copyEmbed() {
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="tool-shell" style={{ "--accent": accent } as React.CSSProperties}>
      <aside className="rail" aria-label="Tool navigation">
        <div className="brand-mark"><Buildings weight="fill" size={20} /><span>{brandName}</span></div>
        <nav>
          <button className="rail-link active"><HouseLine size={19} /> Analyze</button>
          <button className="rail-link" onClick={() => setView("map")}><MapPin size={19} /> Map & field</button>
          <button className="rail-link" onClick={() => setPanel("data")}><Database size={19} /> Connect data</button>
          <button className="rail-link" onClick={() => setPanel("embed")}><Code size={19} /> Embed</button>
        </nav>
        <div className="rail-bottom">
          <button className="rail-link" onClick={() => setPanel("brand")}><PaintBrush size={19} /> White label</button>
          <button className="rail-link" onClick={() => setPanel("map")}><GearSix size={19} /> Settings</button>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <form className="search" onSubmit={runSearch}>
            <MagnifyingGlass size={21} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search address, APN, owner, category, or describe a situation…" aria-label="Search properties" />
            <button type="submit">Search</button>
          </form>
          <button className="icon-button" aria-label="Open settings" onClick={() => setPanel("data")}><SlidersHorizontal size={20} /></button>
          <button className="profile"><UserCircle size={27} /><span>Workspace</span></button>
        </header>

        <div className="notice"><Info size={15} /> {searchNotice}</div>

        <section className="property-strip">
          <div>
            <div className="eyebrow">Selected property</div>
            <h1>{selected.address}, <span>{selected.city}, {selected.state} {selected.zip}</span></h1>
            <p>APN {selected.apn} · {selected.county} · {selected.propertyType}</p>
          </div>
          <div className="property-actions">
            <div className="source-health"><span className="status-dot" /> {selected.source}<small>Updated {selected.refreshed}</small></div>
            <button className="secondary-button" onClick={() => setPanel("embed")}><Code size={17} /> Embed</button>
          </div>
        </section>

        <div className="signal-row" aria-label="Property signals">
          {selected.signals.map((signal, index) => <span key={signal} className={index < 2 ? "signal hot" : "signal"}>{signal}</span>)}
          <span className="source-note">Confirmed and imported signals stay tied to their source.</span>
        </div>

        <div className="view-switch" role="tablist">
          <button className={view === "analyze" ? "active" : ""} onClick={() => setView("analyze")}><Calculator size={17} /> Analyze deal</button>
          <button className={view === "map" ? "active" : ""} onClick={() => setView("map")}><MapPin size={17} /> Map & field</button>
        </div>

        {view === "analyze" ? (
          <div className="analysis-layout">
            <section className="deal-panel">
              <div className="panel-heading">
                <div><div className="eyebrow">Deal calculator</div><h2>Test the opportunity</h2></div>
                <div className="mode-toggle"><button className={!advanced ? "active" : ""} onClick={() => setAdvanced(false)}>Basic</button><button className={advanced ? "active" : ""} onClick={() => setAdvanced(true)}>Advanced</button></div>
              </div>

              <div className="strategy-tabs" role="tablist">
                {(["Flip", "Rental", "BRRRR", "Wholesale"] as Strategy[]).map((item) => <button key={item} className={strategy === item ? "active" : ""} onClick={() => setStrategy(item)}>{item}</button>)}
              </div>

              <div className="input-grid">
                <MoneyField label="After repair value" value={arv} onChange={setArv} hint="Expected resale value" />
                <MoneyField label="Purchase price" value={purchase} onChange={setPurchase} hint="Seller ask or offer" />
                <MoneyField label="Repairs" value={repairs} onChange={setRepairs} hint="Rehab estimate" />
                <MoneyField label="Target profit" value={targetProfit} onChange={setTargetProfit} hint="Your minimum goal" />
                {advanced && <>
                  <NumberField label="Holding period" value={holdingMonths} onChange={setHoldingMonths} suffix="months" />
                  <MoneyField label="Monthly holding" value={monthlyHolding} onChange={setMonthlyHolding} hint="Taxes, utilities, interest" />
                  <NumberField label="Selling costs" value={sellingPct} onChange={setSellingPct} suffix="% of ARV" />
                  <NumberField label="Cash down" value={downPaymentPct} onChange={setDownPaymentPct} suffix="%" />
                </>}
              </div>

              <div className="formula-line"><span>MAO formula</span><strong>ARV − repairs − holding − selling − closing − target profit</strong></div>
            </section>

            <aside className="decision-panel">
              <div className={`verdict ${purchase <= results.mao ? "good" : "caution"}`}><span>{purchase <= results.mao ? <Check size={18} weight="bold" /> : <Warning size={18} weight="fill" />}</span>{verdict}</div>
              {strategy === "Flip" && <>
                <Result label="Maximum allowable offer" value={money.format(results.mao)} primary />
                <div className="result-pair"><Result label="Projected profit" value={money.format(results.profit)} /><Result label="Cash-on-cash ROI" value={`${results.roi.toFixed(1)}%`} /></div>
                <Result label="Estimated cash needed" value={money.format(results.cashNeeded)} />
              </>}
              {strategy === "Rental" && <>
                <Result label="Estimated monthly cash flow" value={money.format(results.monthlyCashFlow)} primary />
                <div className="result-pair"><Result label="Monthly rent" value={money.format(selected.rent)} /><Result label="Cash needed" value={money.format(results.cashNeeded)} /></div>
              </>}
              {strategy === "BRRRR" && <>
                <Result label="Estimated refinance" value={money.format(results.refinance)} primary />
                <div className="result-pair"><Result label="Cash left in deal" value={money.format(results.cashLeft)} /><Result label="Monthly cash flow" value={money.format(results.monthlyCashFlow)} /></div>
              </>}
              {strategy === "Wholesale" && <>
                <Result label="Available assignment spread" value={money.format(results.wholesaleFee)} primary />
                <div className="result-pair"><Result label="Investor MAO" value={money.format(results.mao)} /><Result label="Current ask" value={money.format(purchase)} /></div>
              </>}

              <div className="direction-box">
                <div className="eyebrow">Suggested direction</div>
                <h3>{purchase <= results.mao ? "Verify condition and seller authority." : "Rework the offer or find a stronger exit."}</h3>
                <ul>
                  <li>Confirm the open permit and final inspection status.</li>
                  <li>Validate ARV with three local sold comparables.</li>
                  <li>Request a field repair estimate before finalizing.</li>
                </ul>
              </div>
              <button className="primary-button" onClick={() => setView("map")}><NavigationArrow size={18} weight="fill" /> Assign field check</button>
              <button className="secondary-button full" onClick={() => window.print()}><Printer size={18} /> Print decision report</button>
              <p className="disclaimer">Decision support only. Verify source records, title, value, condition, and applicable laws.</p>
            </aside>
          </div>
        ) : (
          <FieldMap records={records} selected={selected} onSelect={setSelectedId} assigned={assigned} onAssign={() => setAssigned(true)} />
        )}
      </main>

      {panel && (
        <div className="modal-backdrop" onMouseDown={() => setPanel(null)}>
          <section className="connect-drawer" onMouseDown={(event) => event.stopPropagation()} aria-modal="true" role="dialog">
            <div className="drawer-head"><div><div className="eyebrow">Make it yours</div><h2>Connect & embed</h2></div><button className="icon-button" onClick={() => setPanel(null)} aria-label="Close"><X size={21} /></button></div>
            <div className="drawer-tabs">
              <button className={panel === "data" ? "active" : ""} onClick={() => setPanel("data")}><Database size={17} /> Data</button>
              <button className={panel === "map" ? "active" : ""} onClick={() => setPanel("map")}><MapPin size={17} /> Maps</button>
              <button className={panel === "email" ? "active" : ""} onClick={() => setPanel("email")}><EnvelopeSimple size={17} /> Email</button>
              <button className={panel === "embed" ? "active" : ""} onClick={() => setPanel("embed")}><Code size={17} /> Embed</button>
              <button className={panel === "brand" ? "active" : ""} onClick={() => setPanel("brand")}><PaintBrush size={17} /> Brand</button>
            </div>

            {panel === "data" && <div className="drawer-body">
              <h3>Bring in property data</h3><p>Start without an API. Upload a file now, then connect one database only when you need it.</p>
              <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={importCsv} />
              <button className="connect-card featured" onClick={() => fileInput.current?.click()}><span><FileCsv size={25} /></span><div><strong>Upload CSV</strong><small>Address is the only required column. Common fields map automatically.</small></div><UploadSimple size={20} /></button>
              <button className="connect-card" onClick={testConnector}><span><Database size={25} /></span><div><strong>LeadCurate or client API</strong><small>One secure server connector; no credentials stored in the browser.</small></div><em>{connectorStatus}</em></button>
              <div className="connector-note"><Info size={18} /><span>The connector reads <code>LEADCURATE_API_URL</code> and <code>LEADCURATE_API_KEY</code> on the server. A client database can use the same adapter.</span></div>
            </div>}

            {panel === "map" && <div className="drawer-body">
              <h3>Choose a map provider</h3><p>The open-source option works immediately. Clients can switch providers later without changing the calculator.</p>
              <div className="provider-row selected"><span><MapPin size={24} /></span><div><strong>MapLibre + open map tiles</strong><small>Active · no user account required</small></div><Check size={21} weight="bold" /></div>
              <div className="provider-row"><span><MapPin size={24} /></span><div><strong>Google Maps</strong><small>Optional · client provides a Google Maps Platform key</small></div><button>Configure later</button></div>
              <div className="provider-row"><span><MapPin size={24} /></span><div><strong>Mapbox</strong><small>Optional · client provides a Mapbox token</small></div><button>Configure later</button></div>
              <div className="connector-note"><Info size={18} /><span>Gmail login is not required for maps. Map access and email access stay separate.</span></div>
            </div>}

            {panel === "email" && <div className="drawer-body">
              <h3>Email a decision report</h3><p>Gmail is optional and only used to send reports or open a client’s existing communication workflow.</p>
              <div className="provider-row"><span><EnvelopeSimple size={24} /></span><div><strong>Gmail</strong><small>Requires the client’s Google OAuth app credentials</small></div><button>Setup required</button></div>
              <div className="provider-row"><span><LinkSimple size={24} /></span><div><strong>Use a mail link</strong><small>Works now with the user’s default email application</small></div><a href={`mailto:?subject=Property decision: ${selected.address}&body=Review ${selected.address} — estimated MAO ${money.format(results.mao)}.`}>Open email</a></div>
            </div>}

            {panel === "embed" && <div className="drawer-body">
              <h3>Embed this tool anywhere</h3><p>Place one script on a client page. The tool opens with the property already selected and inherits the configured brand.</p>
              <pre className="code-block"><code>{embedCode}</code></pre>
              <button className="primary-button" onClick={copyEmbed}>{copied ? <Check size={18} /> : <ClipboardText size={18} />}{copied ? "Copied" : "Copy embed code"}</button>
              <div className="embed-options"><span><Check size={16} /> Secure iframe boundary</span><span><Check size={16} /> Responsive height</span><span><Check size={16} /> Property prefill</span><span><Check size={16} /> White-label theme</span></div>
            </div>}

            {panel === "brand" && <div className="drawer-body">
              <h3>White-label appearance</h3><p>These settings change the shell without changing the calculator or data connector.</p>
              <label className="text-field"><span>Brand name</span><input value={brandName} onChange={(event) => setBrandName(event.target.value)} /></label>
              <label className="text-field"><span>Primary color</span><div className="color-input"><input type="color" value={accent} onChange={(event) => setAccent(event.target.value)} /><input value={accent} onChange={(event) => setAccent(event.target.value)} /></div></label>
              <div className="brand-preview" style={{ borderColor: accent }}><Buildings size={20} weight="fill" /><strong>{brandName || "Your Brand"}</strong><span>Property Decision Tool</span></div>
              <button className="primary-button" onClick={saveBrand}><Check size={18} /> Save brand</button>
            </div>}
          </section>
        </div>
      )}
    </div>
  );
}

function MoneyField({ label, value, onChange, hint }: { label: string; value: number; onChange: (value: number) => void; hint: string }) {
  return <label className="number-field"><span>{label}</span><div><b>$</b><input type="number" min="0" value={Math.round(value)} onChange={(event) => onChange(numberFrom(event.target.value))} /></div><small>{hint}</small></label>;
}

function NumberField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (value: number) => void; suffix: string }) {
  return <label className="number-field"><span>{label}</span><div><input type="number" min="0" value={value} onChange={(event) => onChange(numberFrom(event.target.value))} /><b>{suffix}</b></div><small>Editable assumption</small></label>;
}

function Result({ label, value, primary = false }: { label: string; value: string; primary?: boolean }) {
  return <div className={primary ? "result primary" : "result"}><span>{label}</span><strong>{value}</strong></div>;
}

function FieldMap({ records, selected, onSelect, assigned, onAssign }: { records: PropertyRecord[]; selected: PropertyRecord; onSelect: (id: string) => void; assigned: boolean; onAssign: () => void }) {
  const mapNode = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<MapLibreMap | null>(null);
  const markers = useRef<Marker[]>([]);

  useEffect(() => {
    if (!mapNode.current || mapInstance.current) return;
    mapInstance.current = new maplibregl.Map({
      container: mapNode.current,
      style: "https://demotiles.maplibre.org/style.json",
      center: [selected.lng, selected.lat],
      zoom: 12.5,
      attributionControl: false,
    });
    mapInstance.current.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    mapInstance.current.addControl(new maplibregl.AttributionControl({ compact: true }));
    return () => { mapInstance.current?.remove(); mapInstance.current = null; };
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;
    markers.current.forEach((marker) => marker.remove());
    markers.current = records.filter((record) => Number.isFinite(record.lat) && Number.isFinite(record.lng)).map((record) => {
      const node = document.createElement("button");
      node.className = `map-marker ${record.id === selected.id ? "selected" : ""}`;
      node.setAttribute("aria-label", `Select ${record.address}`);
      node.addEventListener("click", () => onSelect(record.id));
      return new maplibregl.Marker({ element: node }).setLngLat([record.lng, record.lat]).addTo(mapInstance.current!);
    });
    mapInstance.current.flyTo({ center: [selected.lng, selected.lat], zoom: 13.4, essential: true });
  }, [records, selected.id, selected.lat, selected.lng, onSelect]);

  return <div className="field-layout">
    <div className="map-wrap"><div ref={mapNode} className="map-canvas" /><div className="map-label"><MapPin size={17} weight="fill" /> Open-source map active</div></div>
    <aside className="field-card">
      <div className="eyebrow">Field verification</div><h2>{selected.address}</h2><p>{selected.city}, {selected.state} · {selected.signals[0]}</p>
      <div className="field-facts"><span><strong>{selected.sqft.toLocaleString()}</strong> sq ft</span><span><strong>{selected.yearBuilt || "—"}</strong> built</span><span><strong>{selected.beds}/{selected.baths}</strong> bed/bath</span></div>
      <label className="text-field"><span>Assign to</span><select defaultValue="Jasmine Patel"><option>Jasmine Patel</option><option>Alex Morgan</option><option>Unassigned</option></select></label>
      <label className="text-field"><span>Visit goal</span><select defaultValue="Exterior condition + repair range"><option>Exterior condition + repair range</option><option>Verify vacancy</option><option>Occupancy check</option><option>Parcel access check</option></select></label>
      <label className="text-field"><span>Instructions</span><textarea defaultValue="Photograph roof, exterior damage, access points, and street condition. Do not enter the property." /></label>
      <button className="primary-button" onClick={onAssign}>{assigned ? <Check size={18} /> : <Flag size={18} weight="fill" />}{assigned ? "Field check assigned" : "Assign field check"}</button>
      <div className="field-safe"><Info size={18} /><span>Reps receive only the information and instructions included in this assignment.</span></div>
    </aside>
  </div>;
}
