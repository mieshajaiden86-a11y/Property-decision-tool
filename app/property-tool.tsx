"use client";

import {
  ArrowRight,
  ChartLineUp,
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
  soldPrice: number;
  saleDate: string;
  signals: string[];
  source: string;
  refreshed: string;
  rawFields: Record<string, unknown>;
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
    soldPrice: 0,
    saleDate: "",
    signals: ["Tax delinquent", "Probate", "Open permit", "Absentee owner"],
    source: "LeadCurate sample feed",
    refreshed: "Today, 8:42 AM",
    rawFields: { "Tax status": "Delinquent", "Probate case": "PR-2026-1842", "Permit status": "Open", "Owner mailing state": "FL" },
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
    soldPrice: 336000,
    saleDate: "2026-05-18",
    signals: ["Vacant", "Code violation", "LLC owned"],
    source: "CSV import",
    refreshed: "Yesterday",
    rawFields: { "Sale type": "Arms length", "Days on market": 18, "Condition": "Renovated" },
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
    soldPrice: 389000,
    saleDate: "2026-03-27",
    signals: ["Out-of-state owner", "Long-term ownership"],
    source: "Client database",
    refreshed: "Jul 15, 2026",
    rawFields: { "Sale type": "Arms length", "Days on market": 24, "Condition": "Updated" },
  },
  {
    id: "atl-1835",
    address: "1835 Mary George Ave NW",
    city: "Atlanta",
    state: "GA",
    zip: "30318",
    apn: "17 019100060210",
    county: "Fulton County",
    owner: "Harbor Street Homes LLC",
    propertyType: "Single family",
    beds: 3,
    baths: 2,
    sqft: 1410,
    yearBuilt: 1957,
    lat: 33.8039,
    lng: -84.4452,
    askingPrice: 0,
    arv: 354000,
    repairs: 0,
    rent: 2525,
    soldPrice: 349000,
    saleDate: "2026-06-06",
    signals: ["Recent sale", "Renovated"],
    source: "County sales sample",
    refreshed: "Jul 14, 2026",
    rawFields: { "Sale type": "Arms length", "Days on market": 12, "Condition": "Renovated" },
  },
  {
    id: "atl-1764",
    address: "1764 Defoor Ave NW",
    city: "Atlanta",
    state: "GA",
    zip: "30318",
    apn: "17 019100050492",
    county: "Fulton County",
    owner: "Crestline Residential Inc",
    propertyType: "Single family",
    beds: 3,
    baths: 2,
    sqft: 1296,
    yearBuilt: 1952,
    lat: 33.8014,
    lng: -84.4375,
    askingPrice: 0,
    arv: 331000,
    repairs: 0,
    rent: 2380,
    soldPrice: 326500,
    saleDate: "2026-04-11",
    signals: ["Recent sale"],
    source: "County sales sample",
    refreshed: "Jul 14, 2026",
    rawFields: { "Sale type": "Arms length", "Days on market": 31, "Condition": "Average" },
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

function sourceToRecord(row: Record<string, unknown>, index: number, source = "CSV import"): PropertyRecord | null {
  const address = String(readFirst(row, ["address", "property address", "street", "site address"]) ?? "").trim();
  if (!address) return null;
  const city = String(readFirst(row, ["city", "municipality"]) ?? "").trim();
  const state = String(readFirst(row, ["state"]) ?? "").trim();
  const zip = String(readFirst(row, ["zip", "zipcode", "postal code"]) ?? "").trim();
  const signalText = String(readFirst(row, ["signals", "signal", "category", "tags", "lead category"]) ?? "Imported");
  return {
    id: String(readFirst(row, ["id", "record id", "property id"]) ?? `import-${Date.now()}-${index}`),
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
    soldPrice: numberFrom(readFirst(row, ["sold price", "sale price", "last sale price", "closed price"])),
    saleDate: String(readFirst(row, ["sale date", "sold date", "close date", "last sale date"]) ?? ""),
    signals: signalText.split(/[|;,]/).map((item) => item.trim()).filter(Boolean),
    source,
    refreshed: String(readFirst(row, ["refreshed", "updated", "last verified", "last updated"]) ?? "Just imported"),
    rawFields: row,
  };
}

const radians = (value: number) => value * Math.PI / 180;

function distanceMiles(a: PropertyRecord, b: PropertyRecord) {
  const earthRadius = 3958.8;
  const latDelta = radians(b.lat - a.lat);
  const lngDelta = radians(b.lng - a.lng);
  const value = Math.sin(latDelta / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(lngDelta / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export function PropertyTool() {
  const [records, setRecords] = useState<PropertyRecord[]>(demoProperties);
  const [selectedId, setSelectedId] = useState(demoProperties[0].id);
  const [query, setQuery] = useState("");
  const [searchNotice, setSearchNotice] = useState("Search by address, APN, owner, category, or describe a situation.");
  const [strategy, setStrategy] = useState<Strategy>("Flip");
  const [advanced, setAdvanced] = useState(false);
  const [view, setView] = useState<"analyze" | "market" | "map">("analyze");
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

  const comparables = useMemo(() => records
    .filter((record) => record.id !== selected.id && record.sqft > 0 && (record.soldPrice > 0 || record.arv > 0))
    .map((record) => {
      const distance = distanceMiles(selected, record);
      const value = record.soldPrice || record.arv;
      const similarity =
        (record.zip === selected.zip ? 35 : record.city === selected.city ? 20 : 0) +
        (record.propertyType.toLowerCase() === selected.propertyType.toLowerCase() ? 25 : 0) +
        Math.max(0, 20 - Math.abs(record.sqft - selected.sqft) / 40) +
        Math.max(0, 10 - Math.abs(record.beds - selected.beds) * 4) +
        Math.max(0, 10 - distance * 5);
      return { record, distance, value, pricePerSqft: value / record.sqft, similarity };
    })
    .filter((comp) => comp.distance <= 10)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 6), [records, selected]);

  const compGuidance = useMemo(() => {
    if (!comparables.length || !selected.sqft) return { low: 0, high: 0, midpoint: 0, averagePpsf: 0 };
    const rates = comparables.map((comp) => comp.pricePerSqft).sort((a, b) => a - b);
    const averagePpsf = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
    const lowRate = rates[Math.max(0, Math.floor(rates.length * 0.2))];
    const highRate = rates[Math.min(rates.length - 1, Math.ceil(rates.length * 0.8) - 1)];
    return { low: lowRate * selected.sqft, high: highRate * selected.sqft, midpoint: averagePpsf * selected.sqft, averagePpsf };
  }, [comparables, selected.sqft]);

  const verdict = purchase <= results.mao ? "Within your target" : purchase <= results.mao * 1.08 ? "Close — verify the numbers" : "Offer needs work";

  async function pullConnectedRecords(searchTerm: string) {
    const response = await fetch(`/api/connectors/search?q=${encodeURIComponent(searchTerm)}`);
    const payload = await response.json();
    if (!response.ok || !payload.configured) return [];
    const rows = Array.isArray(payload.records) ? payload.records : [];
    const imported = rows.map((row: Record<string, unknown>, index: number) => sourceToRecord(row, index, "Connected database")).filter((record: PropertyRecord | null): record is PropertyRecord => Boolean(record));
    if (imported.length) {
      setRecords((current) => {
        const ids = new Set(imported.map((record: PropertyRecord) => record.id));
        return [...imported, ...current.filter((record) => !ids.has(record.id))];
      });
    }
    return imported;
  }

  async function runSearch(event?: FormEvent) {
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
      setSearchNotice("Searching the connected property source…");
      try {
        const connected = await pullConnectedRecords(query);
        if (connected.length) {
          setSelectedId(connected[0].id);
          setSearchNotice(`${connected.length} connected records loaded with all available source fields.`);
        } else {
          setSearchNotice("No local match. Connect a source or import a CSV to search more records.");
          setPanel("data");
        }
      } catch {
        setSearchNotice("No local match. The database connector is not configured yet.");
        setPanel("data");
      }
    }
  }

  function importCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data }) => {
        const imported = data.map((row, index) => sourceToRecord(row, index)).filter((record): record is PropertyRecord => Boolean(record));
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
    setConnectorStatus("Pulling records…");
    try {
      const imported = await pullConnectedRecords(query || selected.apn || selected.address);
      if (imported.length) {
        setSelectedId(imported[0].id);
        setConnectorStatus(`${imported.length} loaded`);
        setSearchNotice(`${imported.length} database records loaded with complete source fields.`);
        setPanel(null);
      } else {
        setConnectorStatus("Ready for server details");
      }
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
          <button className={view === "market" ? "active" : ""} onClick={() => setView("market")}><ChartLineUp size={17} /> Market & record</button>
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
        ) : view === "market" ? (
          <MarketRecord selected={selected} comparables={comparables} guidance={compGuidance} onUseValue={() => { setArv(Math.round(compGuidance.midpoint)); setView("analyze"); }} />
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
              <h3>Bring in complete property data</h3><p>Upload a file or connect one source. Every source column is preserved, searchable, and available in the property record.</p>
              <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={importCsv} />
              <button className="connect-card featured" onClick={() => fileInput.current?.click()}><span><FileCsv size={25} /></span><div><strong>Upload CSV</strong><small>Address is the only required column. Common fields map automatically.</small></div><UploadSimple size={20} /></button>
              <button className="connect-card" onClick={testConnector}><span><Database size={25} /></span><div><strong>LeadCurate or client database</strong><small>Pull matching properties, complete source fields, and nearby records for comparisons.</small></div><em>{connectorStatus}</em></button>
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
  return <label className="number-field"><span>{label}</span><div><b>$</b><input type="text" inputMode="numeric" value={Math.round(value).toLocaleString("en-US")} onChange={(event) => onChange(numberFrom(event.target.value))} /></div><small>{hint}</small></label>;
}

function NumberField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (value: number) => void; suffix: string }) {
  return <label className="number-field"><span>{label}</span><div><input type="number" min="0" value={value} onChange={(event) => onChange(numberFrom(event.target.value))} /><b>{suffix}</b></div><small>Editable assumption</small></label>;
}

function Result({ label, value, primary = false }: { label: string; value: string; primary?: boolean }) {
  return <div className={primary ? "result primary" : "result"}><span>{label}</span><strong>{value}</strong></div>;
}

type Comparable = { record: PropertyRecord; distance: number; value: number; pricePerSqft: number; similarity: number };

function MarketRecord({ selected, comparables, guidance, onUseValue }: {
  selected: PropertyRecord;
  comparables: Comparable[];
  guidance: { low: number; high: number; midpoint: number; averagePpsf: number };
  onUseValue: () => void;
}) {
  const standardFacts: Array<[string, string]> = [
    ["Owner", selected.owner], ["Parcel / APN", selected.apn], ["County", selected.county], ["Property type", selected.propertyType],
    ["Beds / baths", `${selected.beds || "—"} / ${selected.baths || "—"}`], ["Building size", selected.sqft ? `${selected.sqft.toLocaleString()} sq ft` : "Not provided"],
    ["Year built", selected.yearBuilt ? String(selected.yearBuilt) : "Not provided"], ["Monthly rent", selected.rent ? money.format(selected.rent) : "Not provided"],
    ["Source", selected.source], ["Last refreshed", selected.refreshed],
  ];
  const rawEntries = Object.entries(selected.rawFields ?? {}).filter(([, value]) => value !== "" && value !== null && value !== undefined);
  const displayValue = (value: unknown) => typeof value === "object" ? JSON.stringify(value) : String(value);

  return <div className="market-layout">
    <section className="market-main">
      <div className="panel-heading market-heading">
        <div><div className="eyebrow">Nearby market</div><h2>Comparable property check</h2><p>Ranked from the records currently loaded or returned by the connected database.</p></div>
        <span className="comp-count">{comparables.length} best matches</span>
      </div>
      <div className="market-summary">
        <Result label="Comp-based midpoint" value={guidance.midpoint ? money.format(guidance.midpoint) : "Need comp records"} primary />
        <Result label="Indicated range" value={guidance.low ? `${money.format(guidance.low)}–${money.format(guidance.high)}` : "—"} />
        <Result label="Average price / sq ft" value={guidance.averagePpsf ? money.format(guidance.averagePpsf) : "—"} />
        <button className="primary-button" disabled={!guidance.midpoint} onClick={onUseValue}><ArrowRight size={17} /> Use midpoint as ARV</button>
      </div>
      <div className="comp-table-wrap">
        <table className="comp-table">
          <thead><tr><th>Comparable</th><th>Distance</th><th>Size</th><th>Sale / value</th><th>Price / sq ft</th><th>Match</th></tr></thead>
          <tbody>{comparables.map(({ record, distance, value, pricePerSqft, similarity }) => <tr key={record.id}>
            <td><strong>{record.address}</strong><small>{record.city}, {record.state} {record.zip} · {record.saleDate || "Current value"}</small></td>
            <td>{distance.toFixed(1)} mi</td><td>{record.sqft.toLocaleString()} sq ft</td><td>{money.format(value)}</td><td>{money.format(pricePerSqft)}</td><td><span className="match-pill">{Math.round(similarity)}%</span></td>
          </tr>)}</tbody>
        </table>
        {!comparables.length && <div className="empty-comps"><ListMagnifyingGlass size={28} /><strong>No comparable records loaded yet</strong><span>Connect a database or import nearby sold properties with coordinates, square footage, and sale price.</span></div>}
      </div>
      <div className="method-note"><Info size={17} /><span>This is transparent decision support: nearby records are ranked by location, property type, size, and bedroom similarity. Confirm sale validity and condition before relying on the range.</span></div>
    </section>

    <aside className="record-panel">
      <div className="eyebrow">Complete property record</div><h2>Everything the source provided</h2><p>Standard fields are organized first. Extra database columns remain visible below.</p>
      <div className="fact-list">{standardFacts.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="raw-heading"><strong>Additional source fields</strong><span>{rawEntries.length} fields</span></div>
      <div className="raw-fields">{rawEntries.length ? rawEntries.map(([label, value]) => <div key={label}><span>{label}</span><strong>{displayValue(value)}</strong></div>) : <p>No extra fields were supplied for this record.</p>}</div>
      <div className="signal-stack"><span>Signals</span><div>{selected.signals.map((signal) => <em key={signal}>{signal}</em>)}</div></div>
    </aside>
  </div>;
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
