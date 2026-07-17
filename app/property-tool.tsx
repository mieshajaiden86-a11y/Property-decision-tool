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
    source: "Sample property feed",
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

const calculatorRecord: PropertyRecord = {
  id: "embedded-calculator",
  address: "Your property inputs",
  city: "",
  state: "",
  zip: "",
  apn: "",
  county: "",
  owner: "",
  propertyType: "",
  beds: 0,
  baths: 0,
  sqft: 0,
  yearBuilt: 0,
  lat: Number.NaN,
  lng: Number.NaN,
  askingPrice: 0,
  arv: 0,
  repairs: 0,
  rent: 0,
  soldPrice: 0,
  saleDate: "",
  signals: [],
  source: "Visitor-entered assumptions",
  refreshed: "Not connected to property data",
  rawFields: {},
};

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
    lat: numberFrom(readFirst(row, ["lat", "latitude"]), Number.NaN),
    lng: numberFrom(readFirst(row, ["lng", "lon", "longitude"]), Number.NaN),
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

type SearchIntent = {
  propertyTypes: string[];
  signals: string[];
  maxPrice: number | null;
  minBeds: number | null;
  minSqft: number | null;
};

const propertyTypeTerms: Array<[string, string]> = [
  ["single family", "single family"], ["house", "single family"], ["duplex", "duplex"],
  ["multifamily", "multifamily"], ["multi family", "multifamily"], ["vacant land", "vacant land"],
  ["land", "land"], ["commercial", "commercial"], ["mobile home", "mobile home"], ["condo", "condo"],
];

const signalTerms = ["tax delinquent", "tax lien", "probate", "pre-foreclosure", "pre foreclosure", "vacant", "code violation", "open permit", "absentee owner", "llc owned", "out-of-state owner", "long-term ownership"];

const searchExamples = [
  "Single family tax delinquent in Fulton County",
  "Probate properties under $250k",
  "Vacant land in my territory",
];

function parseCompactNumber(value: string) {
  const normalized = value.toLowerCase().replace(/[$,]/g, "");
  const amount = Number.parseFloat(normalized);
  if (!Number.isFinite(amount)) return null;
  if (normalized.endsWith("k")) return amount * 1000;
  if (normalized.endsWith("m")) return amount * 1000000;
  return amount;
}

function parseSearchIntent(value: string): SearchIntent {
  const text = value.toLowerCase();
  const propertyTypes = propertyTypeTerms.filter(([term]) => text.includes(term)).map(([, type]) => type);
  const signals = signalTerms.filter((term) => text.includes(term)).map((term) => term.replace("pre foreclosure", "pre-foreclosure"));
  const priceMatch = text.match(/(?:under|below|less than|max(?:imum)?)[\s:$]*([\d,.]+\s*[km]?)/i);
  const bedsMatch = text.match(/(\d+)\s*\+?\s*(?:bed|beds|bedroom|bedrooms)/i);
  const sqftMatch = text.match(/(?:over|above|at least|min(?:imum)?)\s*([\d,.]+)\s*(?:sq\.?\s*ft|sqft|square feet)/i);
  return {
    propertyTypes: [...new Set(propertyTypes)],
    signals: [...new Set(signals)],
    maxPrice: priceMatch ? parseCompactNumber(priceMatch[1].replace(/\s/g, "")) : null,
    minBeds: bedsMatch ? Number(bedsMatch[1]) : null,
    minSqft: sqftMatch ? numberFrom(sqftMatch[1]) : null,
  };
}

function recordMatches(record: PropertyRecord, searchText: string, intent: SearchIntent) {
  const haystack = [record.address, record.city, record.state, record.zip, record.apn, record.county, record.owner, record.propertyType, ...record.signals, ...Object.keys(record.rawFields ?? {}), ...Object.values(record.rawFields ?? {}).map(String)].join(" ").toLowerCase();
  const ignored = new Set(["show", "find", "property", "properties", "records", "record", "with", "that", "are", "the", "and", "for", "from", "under", "below", "less", "than", "over", "above", "at", "least", "minimum", "maximum", "max", "in", "near", "within", "mile", "miles"]);
  const terms = searchText.toLowerCase().replace(/[$,+]/g, " ").split(/\s+/).filter((term) => term.length > 2 && !ignored.has(term) && !/^\d+$/.test(term));
  const typeMatch = !intent.propertyTypes.length || intent.propertyTypes.some((type) => record.propertyType.toLowerCase().includes(type) || (type === "land" && record.propertyType.toLowerCase().includes("land")));
  const signalMatch = !intent.signals.length || intent.signals.every((signal) => record.signals.join(" ").toLowerCase().includes(signal));
  const price = record.askingPrice || record.soldPrice || record.arv;
  const priceMatch = !intent.maxPrice || (price > 0 && price <= intent.maxPrice);
  const bedsMatch = !intent.minBeds || record.beds >= intent.minBeds;
  const sqftMatch = !intent.minSqft || record.sqft >= intent.minSqft;
  const textMatch = !terms.length || terms.every((term) => haystack.includes(term)) || terms.filter((term) => haystack.includes(term)).length >= Math.max(1, Math.ceil(terms.length * .6));
  return typeMatch && signalMatch && priceMatch && bedsMatch && sqftMatch && textMatch;
}

type PropertyToolProps = {
  embedded?: boolean;
  initialBrand?: string;
  initialAccent?: string;
};

export function PropertyTool({ embedded = false, initialBrand, initialAccent }: PropertyToolProps) {
  const initialRecords = embedded ? [calculatorRecord] : demoProperties;
  const [records, setRecords] = useState<PropertyRecord[]>(initialRecords);
  const [selectedId, setSelectedId] = useState(initialRecords[0].id);
  const [query, setQuery] = useState("");
  const [searchNotice, setSearchNotice] = useState("Search by address, APN, owner, category, or describe a situation.");
  const [resultIds, setResultIds] = useState<string[]>([]);
  const [resultTotal, setResultTotal] = useState(0);
  const [searching, setSearching] = useState(false);
  const [strategy, setStrategy] = useState<Strategy>("Flip");
  const [advanced, setAdvanced] = useState(false);
  const [view, setView] = useState<"browse" | "analyze" | "market" | "map">("analyze");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [brandName, setBrandName] = useState(initialBrand || (embedded ? "Deal Decision Tool" : "Property Decision Tool"));
  const [accent, setAccent] = useState(initialAccent || "#0f5a45");
  const [assigned, setAssigned] = useState(false);
  const [copied, setCopied] = useState(false);
  const [connectorStatus, setConnectorStatus] = useState("Not configured");
  const fileInput = useRef<HTMLInputElement>(null);

  const selected = records.find((record) => record.id === selectedId) ?? records[0];
  const [arv, setArv] = useState(selected.arv);
  const [purchase, setPurchase] = useState(selected.askingPrice);
  const [repairs, setRepairs] = useState(selected.repairs);
  const [holdingMonths, setHoldingMonths] = useState(embedded ? 0 : 6);
  const [monthlyHolding, setMonthlyHolding] = useState(embedded ? 0 : 1450);
  const [sellingPct, setSellingPct] = useState(embedded ? 0 : 8);
  const [closingPct, setClosingPct] = useState(embedded ? 0 : 2.5);
  const [targetProfit, setTargetProfit] = useState(embedded ? 0 : 42000);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [monthlyRent, setMonthlyRent] = useState(selected.rent);
  const [monthlyFinancing, setMonthlyFinancing] = useState(0);
  const [monthlyOperating, setMonthlyOperating] = useState(420);
  const [refinanceLtv, setRefinanceLtv] = useState(75);

  useEffect(() => {
    setArv(selected.arv || (embedded ? 0 : 300000));
    setPurchase(selected.askingPrice || 0);
    setRepairs(selected.repairs || 0);
    setMonthlyRent(selected.rent || 0);
    setAssigned(false);
  }, [embedded, selected.id, selected.arv, selected.askingPrice, selected.repairs, selected.rent]);

  useEffect(() => {
    if (embedded) return;
    const savedBrand = window.localStorage.getItem("property-tool-brand-v2");
    const savedAccent = window.localStorage.getItem("property-tool-accent");
    if (savedBrand && savedBrand !== "Your Brand") setBrandName(savedBrand);
    if (savedAccent) setAccent(savedAccent);
  }, [embedded]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedBrand = params.get("brand");
    const requestedProperty = params.get("property");
    if (requestedBrand) setBrandName(requestedBrand);
    if (embedded || !requestedProperty) return;
    const loaded = records.find((record) => record.id === requestedProperty || record.apn === requestedProperty || record.address.toLowerCase() === requestedProperty.toLowerCase());
    if (loaded) {
      setSelectedId(loaded.id);
      setView("analyze");
      return;
    }
    void pullConnectedRecords(requestedProperty).then(({ records: connected }) => {
      if (!connected.length) return;
      const match = connected.find((record) => record.id === requestedProperty || record.apn === requestedProperty) ?? connected[0];
      setSelectedId(match.id);
      setView("analyze");
    }).catch(() => undefined);
    // The URL is read once so an embedded property remains stable during use.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embedded]);

  const results = useMemo(() => {
    const sellingCosts = arv * (sellingPct / 100);
    const holdingCosts = holdingMonths * monthlyHolding;
    const closingCosts = purchase * (closingPct / 100);
    const projectCost = purchase + repairs + holdingCosts + sellingCosts + closingCosts;
    const profit = arv - projectCost;
    const mao = Math.max(0, arv - repairs - holdingCosts - sellingCosts - targetProfit - closingCosts);
    const cashNeeded = purchase * (downPaymentPct / 100) + repairs + holdingCosts + closingCosts;
    const roi = cashNeeded > 0 ? (profit / cashNeeded) * 100 : 0;
    const monthlyCashFlow = monthlyRent - monthlyFinancing - monthlyOperating;
    const wholesaleFee = Math.max(0, mao - purchase);
    const refinance = arv * (refinanceLtv / 100);
    const cashLeft = Math.max(0, projectCost - refinance);
    return { sellingCosts, holdingCosts, closingCosts, projectCost, profit, mao, cashNeeded, roi, monthlyCashFlow, wholesaleFee, refinance, cashLeft };
  }, [arv, sellingPct, closingPct, holdingMonths, monthlyHolding, purchase, repairs, targetProfit, downPaymentPct, monthlyRent, monthlyFinancing, monthlyOperating, refinanceLtv]);

  const comparables = useMemo(() => records
    .filter((record) => record.id !== selected.id && record.sqft > 0 && record.soldPrice > 0)
    .map((record) => {
      const distance = distanceMiles(selected, record);
      const value = record.soldPrice;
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

  const hasCoreInputs = arv > 0 && purchase > 0;
  const verdict = !hasCoreInputs ? "Enter the deal inputs" : purchase <= results.mao ? "Within your target" : purchase <= results.mao * 1.08 ? "Close — verify the numbers" : "Offer needs work";

  async function pullConnectedRecords(searchTerm: string) {
    const response = await fetch(`/api/connectors/search?q=${encodeURIComponent(searchTerm)}&limit=100`);
    const payload = await response.json();
    if (!response.ok || !payload.configured) return { records: [] as PropertyRecord[], total: 0 };
    const rows = Array.isArray(payload.records) ? payload.records : [];
    const imported = rows.map((row: Record<string, unknown>, index: number) => sourceToRecord(row, index, "Connected database")).filter((record: PropertyRecord | null): record is PropertyRecord => Boolean(record));
    if (imported.length) {
      setRecords((current) => {
        const ids = new Set(imported.map((record: PropertyRecord) => record.id));
        return [...imported, ...current.filter((record) => !ids.has(record.id))];
      });
    }
    return { records: imported, total: Number(payload.total ?? imported.length) };
  }

  async function executeSearch(searchText: string) {
    const clean = searchText.trim();
    if (!clean) {
      const ids = records.slice(0, 12).map((record) => record.id);
      setResultIds(ids);
      setResultTotal(records.length);
      setSearchNotice(`${records.length.toLocaleString()} properties are ready to review.`);
      return;
    }

    setSearching(true);
    const intent = parseSearchIntent(clean);
    const localMatches = records.filter((record) => recordMatches(record, clean, intent));
    if (localMatches.length) {
      setResultIds(localMatches.slice(0, 12).map((record) => record.id));
      setResultTotal(localMatches.length);
      setSelectedId(localMatches[0].id);
      setSearchNotice(`${localMatches.length.toLocaleString()} matching records found in loaded lists. Checking the connected territory…`);
    } else {
      setResultIds([]);
      setResultTotal(0);
      setSearchNotice("Searching the connected property database…");
    }

    try {
      const connected = await pullConnectedRecords(clean);
      if (connected.records.length) {
        setResultIds(connected.records.slice(0, 12).map((record) => record.id));
        setResultTotal(connected.total);
        setSelectedId(connected.records[0].id);
        setSearchNotice(`${connected.total.toLocaleString()} matching records found in the authorized territory.`);
      } else if (localMatches.length) {
        setSearchNotice(`${localMatches.length.toLocaleString()} matching records found in loaded lists. Connect the client database to search the full territory.`);
      } else {
        setSearchNotice("No match in loaded lists. Connect the client database or import an outside list to search more records.");
        setPanel("data");
      }
    } catch {
      setSearchNotice(localMatches.length ? `${localMatches.length.toLocaleString()} matching records found in loaded lists.` : "The database connector is not configured yet. Import a list or connect the client source.");
      if (!localMatches.length) setPanel("data");
    } finally {
      setSearching(false);
    }
  }

  async function runSearch(event?: FormEvent) {
    event?.preventDefault();
    await executeSearch(query);
  }

  function importCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data }) => {
        const imported = data.map((row, index) => sourceToRecord(row, index, "Outside list import")).filter((record): record is PropertyRecord => Boolean(record));
        if (imported.length) {
          setRecords((current) => [...imported, ...current]);
          setSelectedId(imported[0].id);
          setResultIds(imported.slice(0, 12).map((record) => record.id));
          setResultTotal(imported.length);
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
      if (imported.records.length) {
        setSelectedId(imported.records[0].id);
        setResultIds(imported.records.slice(0, 12).map((record) => record.id));
        setResultTotal(imported.total);
        setConnectorStatus(`${imported.total.toLocaleString()} found`);
        setSearchNotice(`${imported.total.toLocaleString()} database records found with their available source fields.`);
        setPanel(null);
      } else {
        setConnectorStatus("Ready for server details");
      }
    } catch {
      setConnectorStatus("Could not reach connector");
    }
  }

  function saveBrand() {
    window.localStorage.setItem("property-tool-brand-v2", brandName);
    window.localStorage.setItem("property-tool-accent", accent);
    setPanel(null);
  }

  const embedCode = `<div id="property-decision-tool"></div>\n<script src="${typeof window === "undefined" ? "https://your-domain.com" : window.location.origin}/embed.js" data-target="property-decision-tool" data-brand="${brandName}"></script>`;

  async function copyEmbed() {
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  const searchResults = resultIds.map((id) => records.find((record) => record.id === id)).filter((record): record is PropertyRecord => Boolean(record));
  const sourceCount = new Set(records.map((record) => record.source)).size;

  return (
    <div className={`tool-shell ${embedded ? "embedded-tool-shell" : ""}`} style={{ "--accent": accent } as React.CSSProperties}>
      {!embedded && <aside className="rail" aria-label="Tool navigation">
        <div className="brand-mark"><Buildings weight="fill" size={20} /><span>{brandName}</span></div>
        <nav>
          <button className={`rail-link ${view === "browse" ? "active" : ""}`} onClick={() => setView("browse")}><ListMagnifyingGlass size={19} /> Opportunities</button>
          <button className={`rail-link ${view === "analyze" ? "active" : ""}`} onClick={() => setView("analyze")}><HouseLine size={19} /> Analyze</button>
          <button className={`rail-link ${view === "map" ? "active" : ""}`} onClick={() => setView("map")}><MapPin size={19} /> Map & field</button>
          <button className="rail-link" onClick={() => setPanel("data")}><Database size={19} /> Connect data</button>
          <button className="rail-link" onClick={() => setPanel("embed")}><Code size={19} /> Embed</button>
        </nav>
        <div className="rail-bottom">
          <button className="rail-link" onClick={() => setPanel("brand")}><PaintBrush size={19} /> White label</button>
          <button className="rail-link" onClick={() => setPanel("map")}><GearSix size={19} /> Settings</button>
        </div>
      </aside>}

      <main className="workspace">
        <header className="topbar">
          {embedded ? <div className="embed-topbar"><div className="embed-brand"><Buildings weight="fill" size={20} /><span>{brandName}</span></div><p>Run your own numbers before making an offer.</p></div> : <>
          <form className="search" onSubmit={runSearch}>
            <MagnifyingGlass size={21} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try: tax delinquent single-family homes in Fulton County under $250k" aria-label="Search properties" />
            <button type="submit" disabled={searching}>{searching ? <SpinnerGap size={18} className="spin" /> : "Search"}</button>
          </form>
          <button className="icon-button" aria-label="Open settings" onClick={() => setPanel("data")}><SlidersHorizontal size={20} /></button>
          <div className="profile"><UserCircle size={27} /><span>Workspace</span></div>
          </>}
        </header>

        {!embedded && <><div className="notice">
          <Info size={15} /><span>{searchNotice}</span>
          <div className="dataset-health"><Database size={14} /><strong>{records.length.toLocaleString()}</strong> loaded · {sourceCount} sources · current workspace</div>
        </div>

        {searchResults.length > 0 && <section className="record-navigator" aria-label="Matching property records">
          <div className="navigator-head"><div><ListMagnifyingGlass size={19} /><strong>{resultTotal.toLocaleString()} matching records</strong><span>Showing the best {searchResults.length} from loaded and connected sources</span></div><button className="icon-button" onClick={() => setResultIds([])} aria-label="Close search results"><X size={18} /></button></div>
          <div className="navigator-list">{searchResults.map((record) => <button key={record.id} className={record.id === selected.id ? "active" : ""} onClick={() => { setSelectedId(record.id); setSearchNotice(`Viewing ${record.address} from ${record.source}.`); }}>
            <span className="navigator-address">{record.address}<small>{record.city}, {record.state} {record.zip} · APN {record.apn}</small></span>
            <span className="navigator-type">{record.propertyType}<small>{record.signals.slice(0, 2).join(" · ")}</small></span>
            <strong>{record.askingPrice ? money.format(record.askingPrice) : record.soldPrice ? money.format(record.soldPrice) : "Review"}</strong>
            <ArrowRight size={16} />
          </button>)}</div>
        </section>}

        {view !== "browse" && <><section className="property-strip">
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
          <span className="source-note">Source and imported signals stay tied to the record that supplied them.</span>
        </div></>}</>}

        <div className="view-switch" role="tablist">
          {!embedded && <button className={view === "browse" ? "active" : ""} onClick={() => setView("browse")}><ListMagnifyingGlass size={17} /> Browse opportunities</button>}
          <button className={view === "analyze" ? "active" : ""} onClick={() => setView("analyze")}><Calculator size={17} /> Analyze deal</button>
          {!embedded && <><button className={view === "market" ? "active" : ""} onClick={() => setView("market")}><ChartLineUp size={17} /> Market & record</button>
          <button className={view === "map" ? "active" : ""} onClick={() => setView("map")}><MapPin size={17} /> Map & field</button></>}
        </div>

        {view === "browse" ? (
          <OpportunityBrowser records={records} onSelect={(id) => { setSelectedId(id); setView("analyze"); }} onMap={() => setView("map")} onConnect={() => setPanel("data")} onEmbed={() => setPanel("embed")} onSearch={(example) => { setQuery(example); void executeSearch(example); }} />
        ) : view === "analyze" ? (
          <div className="analysis-layout">
            <section className="deal-panel">
              <div className="panel-heading">
                <div><div className="eyebrow">Deal calculator</div><h2>Test the opportunity</h2>{embedded && <p className="calculator-intro">Start with verified deal assumptions. This public view does not load property or owner records.</p>}</div>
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
                {(strategy === "Rental" || strategy === "BRRRR") && <>
                  <MoneyField label="Monthly rent" value={monthlyRent} onChange={setMonthlyRent} hint="Expected collected rent" />
                  <MoneyField label="Monthly financing" value={monthlyFinancing} onChange={setMonthlyFinancing} hint="Loan payment or financing cost" />
                  <MoneyField label="Monthly operating costs" value={monthlyOperating} onChange={setMonthlyOperating} hint="Taxes, insurance, maintenance and management" />
                </>}
                {strategy === "BRRRR" && <NumberField label="Refinance loan-to-value" value={refinanceLtv} onChange={setRefinanceLtv} suffix="% of ARV" />}
                {advanced && <>
                  <NumberField label="Holding period" value={holdingMonths} onChange={setHoldingMonths} suffix="months" />
                  <MoneyField label="Monthly holding" value={monthlyHolding} onChange={setMonthlyHolding} hint="Taxes, utilities, interest" />
                  <NumberField label="Selling costs" value={sellingPct} onChange={setSellingPct} suffix="% of ARV" />
                  <NumberField label="Closing costs" value={closingPct} onChange={setClosingPct} suffix="% of purchase" />
                  <NumberField label="Cash down" value={downPaymentPct} onChange={setDownPaymentPct} suffix="%" />
                </>}
              </div>

              <div className="formula-line"><span>MAO formula</span><strong>ARV − repairs − holding − selling − closing − target profit</strong></div>
            </section>

            <aside className="decision-panel">
              <div className={`verdict ${hasCoreInputs && purchase <= results.mao ? "good" : "caution"}`}><span>{hasCoreInputs && purchase <= results.mao ? <Check size={18} weight="bold" /> : <Warning size={18} weight="fill" />}</span>{verdict}</div>
              {strategy === "Flip" && <>
                <Result label="Maximum allowable offer" value={money.format(results.mao)} primary />
                <div className="result-pair"><Result label="Projected profit" value={money.format(results.profit)} /><Result label="Cash-on-cash ROI" value={`${results.roi.toFixed(1)}%`} /></div>
                <Result label="Estimated cash needed" value={money.format(results.cashNeeded)} />
              </>}
              {strategy === "Rental" && <>
                <Result label="Estimated monthly cash flow" value={money.format(results.monthlyCashFlow)} primary />
                <div className="result-pair"><Result label="Monthly rent" value={money.format(monthlyRent)} /><Result label="Cash needed" value={money.format(results.cashNeeded)} /></div>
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
                <div className="eyebrow">What the current inputs show</div>
                <h3>{!hasCoreInputs ? "Enter an expected resale value and purchase price to see a usable deal range." : purchase <= results.mao ? "The purchase price is within the calculated MAO." : `The purchase price is ${money.format(purchase - results.mao)} above the calculated MAO.`}</h3>
                <ul>
                  <li>{comparables.length ? `${comparables.length} qualifying sold records are available in the market view.` : "No qualifying sold records are loaded for a comparable-value check."}</li>
                  <li>The repair amount used in this calculation is {money.format(repairs)}.</li>
                  <li>{selected.signals.length ? `This record includes: ${selected.signals.join(", ")}. Review the attached source fields for support.` : "No opportunity signals were supplied with this record."}</li>
                </ul>
              </div>
              {!embedded && <button className="primary-button" onClick={() => setView("map")}><NavigationArrow size={18} weight="fill" /> Prepare field brief</button>}
              <button className="secondary-button full" onClick={() => window.print()}><Printer size={18} /> Print decision report</button>
              <p className="disclaimer">{embedded ? "Calculator only. Results use the assumptions entered here and are not a property valuation, offer, or financial advice." : "Decision support only. Verify source records, title, value, condition, and applicable laws."}</p>
            </aside>
          </div>
        ) : view === "market" ? (
          <MarketRecord selected={selected} comparables={comparables} guidance={compGuidance} onUseValue={() => { setArv(Math.round(compGuidance.midpoint)); setView("analyze"); }} />
        ) : (
          <FieldMap records={records} selected={selected} onSelect={setSelectedId} assigned={assigned} onAssign={() => setAssigned(true)} />
        )}
      </main>

      {!embedded && panel && (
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
              <h3>Make every client database searchable</h3><p>Connect the client’s authorized property database, then let them add outside lists without mixing those records into the original source.</p>
              <div className="connection-flow"><span><strong>1</strong> Client territory</span><ArrowRight size={16} /><span><strong>2</strong> Property database</span><ArrowRight size={16} /><span><strong>3</strong> Optional outside lists</span></div>
              <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={importCsv} />
              <button className="connect-card featured" onClick={testConnector}><span><Database size={25} /></span><div><strong>Search the connected territory</strong><small>Pull matching property records with the source fields that are available.</small></div><em>{connectorStatus}</em></button>
              <button className="connect-card" onClick={() => fileInput.current?.click()}><span><FileCsv size={25} /></span><div><strong>Import an outside list</strong><small>Address is the only required column. Common fields map automatically and unfamiliar columns stay attached.</small></div><UploadSimple size={20} /></button>
              <div className="connector-note"><Info size={18} /><span>Database credentials stay on the server. The connected database must enforce the customer’s territory rules; uploaded lists remain labeled by source.</span></div>
            </div>}

            {panel === "map" && <div className="drawer-body">
              <h3>Active map provider</h3><p>The open-source map is the map provider enabled in this build.</p>
              <div className="provider-row selected"><span><MapPin size={24} /></span><div><strong>MapLibre + open map tiles</strong><small>Active · no user account required</small></div><Check size={21} weight="bold" /></div>
              <div className="connector-note"><Info size={18} /><span>Google Maps and Mapbox are not connected controls in this build. Either can be added later with that provider’s credentials.</span></div>
            </div>}

            {panel === "email" && <div className="drawer-body">
              <h3>Email a decision summary</h3><p>This uses the email application already installed or configured on the user’s device.</p>
              <div className="provider-row"><span><LinkSimple size={24} /></span><div><strong>Use a mail link</strong><small>Works now with the user’s default email application</small></div><a href={`mailto:?subject=Property decision: ${selected.address}&body=Review ${selected.address} — estimated MAO ${money.format(results.mao)}.`}>Open email</a></div>
              <div className="connector-note"><Info size={18} /><span>Direct Gmail sending is not enabled. A client can add Google OAuth later if they want messages sent inside the tool.</span></div>
            </div>}

            {panel === "embed" && <div className="drawer-body">
              <h3>Embed this tool anywhere</h3><p>Place one script on a client page. The tool opens with the property already selected and inherits the configured brand.</p>
              <pre className="code-block"><code>{embedCode}</code></pre>
              <button className="primary-button" onClick={copyEmbed}>{copied ? <Check size={18} /> : <ClipboardText size={18} />}{copied ? "Copied" : "Copy embed code"}</button>
              <div className="embed-options"><span><Check size={16} /> Responsive width</span><span><Check size={16} /> Property prefill</span><span><Check size={16} /> Brand-name parameter</span><span><Check size={16} /> Website or CRM launch</span></div>
            </div>}

            {panel === "brand" && <div className="drawer-body">
              <h3>White-label appearance</h3><p>The default name is Property Decision Tool. A client can use their own name and color without changing the calculations or data connector.</p>
              <label className="text-field"><span>Brand name</span><input value={brandName} onChange={(event) => setBrandName(event.target.value)} /></label>
              <label className="text-field"><span>Primary color</span><div className="color-input"><input type="color" value={accent} onChange={(event) => setAccent(event.target.value)} /><input value={accent} onChange={(event) => setAccent(event.target.value)} /></div></label>
              <div className="brand-preview" style={{ borderColor: accent }}><Buildings size={20} weight="fill" /><strong>{brandName || "Property Decision Tool"}</strong><span>Decision workspace</span></div>
              <button className="primary-button" onClick={saveBrand}><Check size={18} /> Save brand</button>
            </div>}
          </section>
        </div>
      )}
    </div>
  );
}

function OpportunityBrowser({ records, onSelect, onMap, onConnect, onEmbed, onSearch }: {
  records: PropertyRecord[];
  onSelect: (id: string) => void;
  onMap: () => void;
  onConnect: () => void;
  onEmbed: () => void;
  onSearch: (value: string) => void;
}) {
  const [propertyType, setPropertyType] = useState("All property types");
  const [signal, setSignal] = useState("All opportunity signals");
  const [source, setSource] = useState("All sources");

  const propertyTypes = useMemo(() => [...new Set(records.map((record) => record.propertyType).filter(Boolean))].sort(), [records]);
  const sources = useMemo(() => [...new Set(records.map((record) => record.source).filter(Boolean))].sort(), [records]);
  const signalCounts = useMemo(() => {
    const counts = new Map<string, number>();
    records.forEach((record) => record.signals.forEach((item) => counts.set(item, (counts.get(item) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [records]);
  const filtered = useMemo(() => records.filter((record) => {
    const typeMatch = propertyType === "All property types" || record.propertyType === propertyType;
    const signalMatch = signal === "All opportunity signals" || record.signals.includes(signal);
    const sourceMatch = source === "All sources" || record.source === source;
    return typeMatch && signalMatch && sourceMatch;
  }), [propertyType, records, signal, source]);

  function clearFilters() {
    setPropertyType("All property types");
    setSignal("All opportunity signals");
    setSource("All sources");
  }

  return <div className="opportunity-layout">
    <section className="opportunity-main">
      <div className="opportunity-heading">
        <div><div className="eyebrow">Territory workspace</div><h2>Start where the work starts</h2><p>Browse the territory, open a category, choose from the map, or launch a known property from a client system. Search is available, but it is never a required first step.</p></div>
        <span className="territory-badge"><Flag size={15} weight="fill" /> Current record set</span>
      </div>

      <div className="entry-grid" aria-label="Ways to begin">
        <button className="entry-card active" onClick={clearFilters}><ListMagnifyingGlass size={22} /><span><strong>Browse all opportunities</strong><small>Work through the territory by category, source, or property type.</small></span><ArrowRight size={17} /></button>
        <button className="entry-card" onClick={onMap}><MapPin size={22} /><span><strong>Choose from the map</strong><small>Start with location and nearby property activity.</small></span><ArrowRight size={17} /></button>
        <button className="entry-card" onClick={onConnect}><CloudArrowUp size={22} /><span><strong>Connect or add a list</strong><small>Use the client database or keep an outside list clearly labeled.</small></span><ArrowRight size={17} /></button>
        <button className="entry-card" onClick={onEmbed}><Code size={22} /><span><strong>Launch from CRM or website</strong><small>Open the tool with the current property already selected.</small></span><ArrowRight size={17} /></button>
      </div>

      <div className="category-section">
        <div className="section-label"><span>Opportunity categories</span><small>One property can appear in more than one category</small></div>
        <div className="category-grid">
          <button className={signal === "All opportunity signals" ? "active" : ""} onClick={() => setSignal("All opportunity signals")}><strong>{records.length}</strong><span>All records</span></button>
          {signalCounts.slice(0, 7).map(([item, count]) => <button key={item} className={signal === item ? "active" : ""} onClick={() => setSignal(item)}><strong>{count}</strong><span>{item}</span></button>)}
        </div>
      </div>

      <div className="browser-toolbar">
        <label><span>Property type</span><select value={propertyType} onChange={(event) => setPropertyType(event.target.value)}><option>All property types</option>{propertyTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span>Opportunity signal</span><select value={signal} onChange={(event) => setSignal(event.target.value)}><option>All opportunity signals</option>{signalCounts.map(([item]) => <option key={item}>{item}</option>)}</select></label>
        <label><span>Data source</span><select value={source} onChange={(event) => setSource(event.target.value)}><option>All sources</option>{sources.map((item) => <option key={item}>{item}</option>)}</select></label>
        <div className="filtered-count"><strong>{filtered.length.toLocaleString()}</strong><span>loaded matches</span></div>
      </div>

      <div className="opportunity-table-wrap">
        <table className="opportunity-table">
          <thead><tr><th>Property</th><th>Opportunity</th><th>Owner / source</th><th>Value</th><th /></tr></thead>
          <tbody>{filtered.map((record) => <tr key={record.id}>
            <td><strong>{record.address}</strong><small>{record.city}, {record.state} {record.zip} · APN {record.apn}</small></td>
            <td><strong>{record.propertyType}</strong><small>{record.signals.slice(0, 3).join(" · ") || "No signal supplied"}</small></td>
            <td><strong>{record.owner || "Owner not provided"}</strong><small>{record.source}</small></td>
            <td><strong>{record.askingPrice ? money.format(record.askingPrice) : record.arv ? money.format(record.arv) : "Review"}</strong><small>{record.refreshed}</small></td>
            <td><button onClick={() => onSelect(record.id)}>Open <ArrowRight size={14} /></button></td>
          </tr>)}</tbody>
        </table>
        {!filtered.length && <div className="empty-opportunities"><ListMagnifyingGlass size={27} /><strong>No loaded records match these filters</strong><span>Clear the filters or connect the customer territory to search the full database.</span><button onClick={clearFilters}>Clear filters</button></div>}
      </div>
    </section>

    <aside className="opportunity-aside">
      <div className="eyebrow">Optional shortcut</div><h3>Describe the focus</h3><p>When a client knows what they want, plain language can narrow the same territory records without replacing the browse, map, or direct-launch paths.</p>
      <div className="search-examples"><span>Examples</span>{searchExamples.map((example) => <button key={example} onClick={() => onSearch(example)}>{example}</button>)}</div>
      <div className="entry-note"><Database size={20} /><div><strong>The database stays underneath</strong><span>Addresses, names, parcel numbers, source fields, and signals appear when the selected property record contains them.</span></div></div>
      <div className="entry-note"><LinkSimple size={20} /><div><strong>Direct property launch</strong><span>A client CRM button or secure link can pass a property ID, parcel number, or address and open that record directly.</span></div></div>
      <div className="entry-note"><NavigationArrow size={20} /><div><strong>Office to field</strong><span>A selected opportunity can move into the existing map and field-check workflow.</span></div></div>
    </aside>
  </div>;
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
  const [recipientRole, setRecipientRole] = useState("Field representative");
  const [visitGoal, setVisitGoal] = useState("Exterior condition and repair range");
  const [instructions, setInstructions] = useState("Photograph roof, exterior damage, access points, and street condition. Do not enter the property.");
  const fieldSubject = `Field brief: ${selected.address}`;
  const fieldBody = [`Property: ${selected.address}, ${selected.city}, ${selected.state} ${selected.zip}`, `Parcel/APN: ${selected.apn}`, `Recipient role: ${recipientRole}`, `Visit goal: ${visitGoal}`, `Instructions: ${instructions}`, `Record signals: ${selected.signals.join(", ") || "None supplied"}`].join("\n");

  useEffect(() => {
    if (!mapNode.current || mapInstance.current) return;
    const selectedHasCoordinates = Number.isFinite(selected.lat) && Number.isFinite(selected.lng);
    const firstMappedRecord = records.find((record) => Number.isFinite(record.lat) && Number.isFinite(record.lng));
    const initialCenter: [number, number] = selectedHasCoordinates ? [selected.lng, selected.lat] : firstMappedRecord ? [firstMappedRecord.lng, firstMappedRecord.lat] : [-98.5, 39.8];
    mapInstance.current = new maplibregl.Map({
      container: mapNode.current,
      style: "https://demotiles.maplibre.org/style.json",
      center: initialCenter,
      zoom: selectedHasCoordinates || firstMappedRecord ? 12.5 : 3.5,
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
    if (Number.isFinite(selected.lat) && Number.isFinite(selected.lng)) mapInstance.current.flyTo({ center: [selected.lng, selected.lat], zoom: 13.4, essential: true });
  }, [records, selected.id, selected.lat, selected.lng, onSelect]);

  return <div className="field-layout">
    <div className="map-wrap"><div ref={mapNode} className="map-canvas" /><div className="map-label"><MapPin size={17} weight="fill" /> Open-source map active</div></div>
    <aside className="field-card">
      <div className="eyebrow">Field verification</div><h2>{selected.address}</h2><p>{selected.city}, {selected.state} · {selected.signals[0]}</p>
      {(!Number.isFinite(selected.lat) || !Number.isFinite(selected.lng)) && <div className="field-safe"><Info size={18} /><span>This record did not supply coordinates, so it is not shown as a property marker.</span></div>}
      <div className="field-facts"><span><strong>{selected.sqft.toLocaleString()}</strong> sq ft</span><span><strong>{selected.yearBuilt || "—"}</strong> built</span><span><strong>{selected.beds}/{selected.baths}</strong> bed/bath</span></div>
      <label className="text-field"><span>Recipient role</span><select value={recipientRole} onChange={(event) => setRecipientRole(event.target.value)}><option>Field representative</option><option>Acquisitions manager</option><option>Contractor</option><option>Inspector</option></select></label>
      <label className="text-field"><span>Visit goal</span><select value={visitGoal} onChange={(event) => setVisitGoal(event.target.value)}><option>Exterior condition and repair range</option><option>Verify vacancy indicator</option><option>Occupancy observation</option><option>Parcel access check</option></select></label>
      <label className="text-field"><span>Instructions</span><textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} /></label>
      <button className="primary-button" onClick={onAssign}>{assigned ? <Check size={18} /> : <Flag size={18} weight="fill" />}{assigned ? "Field brief prepared" : "Prepare field brief"}</button>
      {assigned && <a className="secondary-button field-email" href={`mailto:?subject=${encodeURIComponent(fieldSubject)}&body=${encodeURIComponent(fieldBody)}`}><EnvelopeSimple size={18} /> Open email to send brief</a>}
      <div className="field-safe"><Info size={18} /><span>This creates a real email-ready brief. Saving assignments to a shared team queue requires the client database connector.</span></div>
    </aside>
  </div>;
}
