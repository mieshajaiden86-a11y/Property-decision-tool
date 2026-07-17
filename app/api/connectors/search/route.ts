import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const upstream = process.env.LEADCURATE_API_URL ?? process.env.PROPERTY_DATA_API_URL;
  const apiKey = process.env.LEADCURATE_API_KEY ?? process.env.PROPERTY_DATA_API_KEY;
  const query = request.nextUrl.searchParams.get("q") ?? "";

  if (!upstream) {
    return NextResponse.json({
      configured: false,
      message: "Set LEADCURATE_API_URL or PROPERTY_DATA_API_URL on the server to activate this connector.",
      records: [],
    }, { status: 503 });
  }

  const url = new URL(upstream);
  url.searchParams.set("q", query);
  const response = await fetch(url, {
    headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ configured: true, message: "The configured source returned an error.", records: [] }, { status: 502 });
  }

  const payload = await response.json();
  return NextResponse.json({ configured: true, records: payload.records ?? payload.data ?? payload });
}
