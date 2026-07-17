import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const upstream = process.env.LEADCURATE_API_URL ?? process.env.PROPERTY_DATA_API_URL;
  const apiKey = process.env.LEADCURATE_API_KEY ?? process.env.PROPERTY_DATA_API_KEY;
  const territory = process.env.LEADCURATE_TERRITORY_ID ?? process.env.PROPERTY_DATA_TERRITORY_ID;
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const requestedLimit = Number(request.nextUrl.searchParams.get("limit") ?? "100");
  const limit = Math.min(250, Math.max(1, Number.isFinite(requestedLimit) ? requestedLimit : 100));

  if (!upstream) {
    return NextResponse.json({
      configured: false,
      message: "Set LEADCURATE_API_URL or PROPERTY_DATA_API_URL on the server to activate this connector.",
      records: [],
    }, { status: 503 });
  }

  const url = new URL(upstream);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(limit));
  if (territory) url.searchParams.set("territory", territory);
  const response = await fetch(url, {
    headers: { Accept: "application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ configured: true, message: "The configured source returned an error.", records: [] }, { status: 502 });
  }

  const payload = await response.json();
  const records = payload.records ?? payload.data ?? (Array.isArray(payload) ? payload : []);
  return NextResponse.json({
    configured: true,
    records,
    total: Number(payload.total ?? payload.count ?? records.length ?? 0),
    nextCursor: payload.nextCursor ?? payload.next_cursor ?? null,
    territoryConfigured: Boolean(territory),
  });
}
