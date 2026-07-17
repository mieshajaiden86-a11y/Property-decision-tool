import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function worker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  return (await import(workerUrl.href)).default;
}

async function render(path = "/") {
  const app = await worker();
  return app.fetch(
    new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the property decision tool", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Property Decision Tool<\/title>/i);
  assert.match(html, /A white-label territory search, property intelligence, deal analysis, mapping, and field-action tool/i);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("ships the calculator, connector, and embed surfaces", async () => {
  const [tool, embed, packageJson] = await Promise.all([
    readFile(new URL("../app/property-tool.tsx", import.meta.url), "utf8"),
    readFile(new URL("../public/embed.js", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  assert.match(tool, /Maximum allowable offer/);
  assert.match(tool, /Market & record/);
  assert.match(tool, /Comparable property check/);
  assert.match(tool, /Everything the source provided/);
  assert.match(tool, /rawFields/);
  assert.match(tool, /parseSearchIntent/);
  assert.match(tool, /matching records/);
  assert.match(tool, /Optional outside lists/);
  assert.match(tool, /Start where the work starts/);
  assert.match(tool, /Browse all opportunities/);
  assert.match(tool, /Import an outside list/);
  assert.match(tool, /MapLibre \+ open map tiles/);
  assert.match(tool, /Copy embed code/);
  assert.match(tool, /new URLSearchParams/);
  assert.match(tool, /Prepare field brief/);
  assert.match(tool, /Open email to send brief/);
  assert.match(tool, /Calculator only/);
  assert.match(tool, /embedded-tool-shell/);
  assert.match(embed, /frameUrl\.searchParams\.set\("embed", "1"\)/);
  assert.match(embed, /script\.dataset\.mode \|\| "workspace"/);
  assert.match(embed, /frameUrl\.searchParams\.set\("mode", mode\)/);
  assert.doesNotMatch(tool, /Verify condition and seller authority/);
  assert.doesNotMatch(tool, /Configure later/);
  assert.doesNotMatch(tool, /Setup required/);
  assert.match(embed, /document\.createElement\("iframe"\)/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});

test("keeps unconfigured database connectors safe", async () => {
  const response = await render("/api/connectors/search?q=property");
  assert.equal(response.status, 503);
  const payload = await response.json();
  assert.equal(payload.configured, false);
  assert.deepEqual(payload.records, []);
});
