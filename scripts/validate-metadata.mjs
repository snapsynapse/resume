import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { inlineScriptHashes } from "./lib/csp-hashes.mjs";
import {
  assistantGuideMetadata,
  validateAssistantGuideContract,
} from "./lib/assistant-guide.mjs";

const siteUrl = "https://resume.sam-rogers.com";
const routes = ["/", "/about/", "/experience/", "/fit-assessment/", "/portfolio/", "/contact/"];
const publicFiles = [
  "public/llms.txt",
  "public/llms-full.txt",
  "public/agents.json",
  "public/api-manifest.json",
  "public/resume.txt",
  "public/changelog.txt",
  "public/sitemap.xml",
  "public/.well-known/assistant-guide.txt",
  "public/.well-known/security.txt",
];

const failures = [];

function fail(message) {
  failures.push(message);
}

async function text(path) {
  return readFile(path, "utf8");
}

function routeFile(route) {
  return route === "/" ? "dist/index.html" : `dist${route}index.html`;
}

function absoluteUrl(route) {
  return route === "/" ? `${siteUrl}/` : `${siteUrl}${route}`;
}

function extractJsonLd(html, file) {
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (matches.length === 0) {
    fail(`${file}: missing JSON-LD script`);
    return [];
  }
  return matches.map((match, index) => {
    try {
      return JSON.parse(match[1]);
    } catch (error) {
      fail(`${file}: JSON-LD script ${index + 1} does not parse: ${error.message}`);
      return null;
    }
  }).filter(Boolean);
}

for (const file of publicFiles) {
  if (!existsSync(file)) {
    fail(`${file}: missing`);
    continue;
  }
  const info = await stat(file);
  if (info.size === 0) {
    fail(`${file}: empty`);
  }
}

for (const file of ["public/agents.json", "public/api-manifest.json"]) {
  try {
    JSON.parse(await text(file));
  } catch (error) {
    fail(`${file}: invalid JSON: ${error.message}`);
  }
}

const apiManifest = JSON.parse(await text("public/api-manifest.json"));
if (apiManifest.schema_version !== "1.1") {
  fail("api-manifest.json: schema_version must be 1.1");
}
if (apiManifest.standards?.graceful_boundaries?.conformance_level !== 2) {
  fail("api-manifest.json: must declare Graceful Boundaries Level 2");
}
if (apiManifest.standards?.guidecheck?.conformance_level !== 3) {
  fail("api-manifest.json: must declare GuideCheck Level 3");
}
if (apiManifest.standards?.graceful_boundaries?.url !== "https://gracefulboundaries.dev/") {
  fail("api-manifest.json: must link canonical Graceful Boundaries spec");
}
if (apiManifest.standards?.guidecheck?.url !== "https://guidecheck.org/") {
  fail("api-manifest.json: must link canonical GuideCheck spec");
}

const assistantGuidePath = "public/.well-known/assistant-guide.txt";
const assistantGuide = await text(assistantGuidePath);
const changelog = await text("public/changelog.txt");
if (Buffer.byteLength(assistantGuide, "utf8") > 8192) {
  fail(`${assistantGuidePath}: must be 8 KiB or smaller`);
}
if (!/^[\x00-\x7F]*$/.test(assistantGuide)) {
  fail(`${assistantGuidePath}: must be ASCII-only`);
}

for (const error of validateAssistantGuideContract(assistantGuide)) {
  fail(`${assistantGuidePath}: ${error}`);
}
const latestChangelogDate = changelog.match(/^(\d{4}-\d{2}-\d{2})$/m)?.[1];
const assistantGuideLastReviewed = assistantGuideMetadata(assistantGuide).lastReviewed;
if (!latestChangelogDate) {
  fail("changelog.txt: missing latest dated entry");
}
if (!assistantGuideLastReviewed) {
  fail(`${assistantGuidePath}: missing dated last-reviewed`);
}
if (
  latestChangelogDate &&
  assistantGuideLastReviewed &&
  assistantGuideLastReviewed < latestChangelogDate
) {
  fail(`${assistantGuidePath}: last-reviewed must not lag latest changelog date ${latestChangelogDate}`);
}

const expectedRateLimits = new Map([
  [
    "/api/chat",
    [
      { window: "60 s", max_requests: 5, scope: "per_client" },
      { window: "1 h", max_requests: 50, scope: "per_client" },
      { window: "1 h", max_requests: 600, scope: "all_clients" },
    ],
  ],
  [
    "/api/analyze-fit",
    [
      { window: "1 h", max_requests: 10, scope: "per_client" },
      { window: "1 h", max_requests: 100, scope: "all_clients" },
    ],
  ],
  ["/api/role-context", [{ window: "60 s", max_requests: 30, scope: "per_client" }]],
]);
// The AI-backed POST endpoints fail closed in production; the zero-cost lookup fails open.
const expectedMissingConfig = new Map([
  ["/api/chat", "fail_open_local_dev_fail_closed_production"],
  ["/api/analyze-fit", "fail_open_local_dev_fail_closed_production"],
  ["/api/role-context", "fail_open"],
]);

for (const endpoint of apiManifest.endpoints ?? []) {
  const expected = expectedRateLimits.get(endpoint.path);
  if (!expected) continue;
  const rateLimit = endpoint.rate_limit;
  if (!rateLimit) {
    fail(`api-manifest.json: ${endpoint.path} missing rate_limit`);
    continue;
  }
  if (rateLimit.enabled !== "conditional") {
    fail(`api-manifest.json: ${endpoint.path} rate_limit.enabled must be conditional`);
  }
  if (rateLimit.provider !== "Upstash Redis") {
    fail(`api-manifest.json: ${endpoint.path} rate_limit.provider must be Upstash Redis`);
  }
  for (const envName of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) {
    if (!rateLimit.required_env?.includes(envName)) {
      fail(`api-manifest.json: ${endpoint.path} missing required env ${envName}`);
    }
  }
  if (rateLimit.missing_config_behavior !== expectedMissingConfig.get(endpoint.path)) {
    fail(`api-manifest.json: ${endpoint.path} must disclose ${expectedMissingConfig.get(endpoint.path)}`);
  }
  if (!(rateLimit.limits ?? []).some((limit) => limit.scope === "all_clients") && endpoint.method === "POST") {
    fail(`api-manifest.json: ${endpoint.path} must publish an all_clients ceiling`);
  }
  const actualLimits = JSON.stringify(rateLimit.limits ?? []);
  if (actualLimits !== JSON.stringify(expected)) {
    fail(`api-manifest.json: ${endpoint.path} rate limits do not match expected values`);
  }
}

const vercelConfig = JSON.parse(await text("vercel.json"));
const headersBySource = new Map((vercelConfig.headers ?? []).map((entry) => [entry.source, entry.headers ?? []]));
const rewrites = vercelConfig.rewrites ?? [];
if (rewrites.some((rewrite) => rewrite.source === "/(.*)" && rewrite.destination === "/index.html")) {
  fail("vercel.json: global SPA fallback masks unknown paths with HTTP 200");
}
const globalHeaderKeys = new Set(headersBySource.get("/(.*)")?.map((header) => header.key));
for (const key of [
  "Content-Security-Policy",
  "X-Content-Type-Options",
  "Referrer-Policy",
  "Permissions-Policy",
]) {
  if (!globalHeaderKeys.has(key)) {
    fail(`vercel.json: missing global security header ${key}`);
  }
}

const csp = headersBySource.get("/(.*)")?.find((header) => header.key === "Content-Security-Policy")?.value ?? "";
for (const directive of [
  "default-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com",
]) {
  if (!csp.includes(directive)) {
    fail(`vercel.json: Content-Security-Policy missing ${directive}`);
  }
}
const scriptSrc = csp
  .split(";")
  .map((directive) => directive.trim())
  .find((directive) => directive.startsWith("script-src ")) ?? "";
if (scriptSrc.includes("'unsafe-inline'")) {
  fail("vercel.json: script-src must not allow unsafe-inline");
}


const apiHeaders = headersBySource.get("/api/:path*") ?? [];
const apiCache = apiHeaders.find((header) => header.key === "Cache-Control")?.value;
if (apiCache !== "no-store") {
  fail("vercel.json: /api/:path* Cache-Control must be no-store");
}
if (!apiHeaders.some((header) => header.key === "X-Content-Type-Options" && header.value === "nosniff")) {
  fail("vercel.json: /api/:path* missing X-Content-Type-Options nosniff");
}

for (const file of ["public/.DS_Store", "dist/.DS_Store"]) {
  if (existsSync(file)) {
    fail(`${file}: must not exist in public or generated build output`);
  }
}

const sitemap = await text("public/sitemap.xml");
const sitemapEntries = sitemap.match(/<url>[\s\S]*?<\/url>/g) ?? [];
for (const route of routes) {
  const url = absoluteUrl(route);
  if (!sitemap.includes(`<loc>${url}</loc>`)) {
    fail(`sitemap.xml: missing ${url}`);
  }
}
for (const entry of sitemapEntries) {
  if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(entry)) {
    fail("sitemap.xml: entry missing dated lastmod value");
    break;
  }
}

for (const route of routes) {
  const file = routeFile(route);
  if (!existsSync(file)) {
    fail(`${file}: missing generated route`);
    continue;
  }
  const html = await text(file);
  const canonical = absoluteUrl(route);
  if (!html.includes(`<link rel="canonical" href="${canonical}"`)) {
    fail(`${file}: missing canonical ${canonical}`);
  }
  if (!html.includes('<meta name="description"')) {
    fail(`${file}: missing meta description`);
  }
  if (!html.includes('property="og:image"')) {
    fail(`${file}: missing OpenGraph image`);
  }
  for (const hash of inlineScriptHashes(html)) {
    if (!csp.includes(hash)) {
      fail(`${file}: inline script hash ${hash} missing from vercel.json CSP`);
    }
  }
  if (route === "/fit-assessment/") {
    for (const required of [
      "local browser-only review",
      "configured cloud LLM provider",
      "Do not paste confidential",
      "email Sam directly",
    ]) {
      if (!html.includes(required)) {
        fail(`${file}: missing fit-assessment sensitive-context guidance ${required}`);
      }
    }
  }
  const jsonLd = extractJsonLd(html, file);
  const graphNodes = jsonLd.flatMap((entry) => entry["@graph"] ?? [entry]);
  for (const profilePage of graphNodes.filter((entry) => entry["@type"] === "ProfilePage")) {
    if (profilePage.mainEntity?.["@id"] !== `${siteUrl}/#sam-rogers`) {
      fail(`${file}: ProfilePage mainEntity must identify ${siteUrl}/#sam-rogers`);
    }
  }
}

const rootHtml = await text("dist/index.html");
for (const required of [
  "Sam Rogers",
  "PAICE.work PBC",
  "Snap Synapse LLC",
  "mailto:hire@sam-rogers.com",
  "/about/",
  "/portfolio/",
]) {
  if (!rootHtml.includes(required)) {
    fail(`dist/index.html: missing no-JS fallback content ${required}`);
  }
}

const urlPolicyFiles = [
  "index.html",
  "public/llms.txt",
  "public/llms-full.txt",
  "public/agents.json",
  "public/api-manifest.json",
  "public/.well-known/assistant-guide.txt",
  "public/resume.txt",
  "public/changelog.txt",
  "scripts/generate-static-html.mjs",
];
for (const file of urlPolicyFiles) {
  const content = await text(file);
  if (content.includes("http://")) {
    fail(`${file}: contains http://`);
  }
  if (content.includes("https://www.")) {
    fail(`${file}: contains https://www.`);
  }
}

// Client bundle boundary. The private role-context store is server-only; if any of its
// identifiers, or a fixture-only company name, reaches dist/assets the boundary has broken.
const { readdir } = await import("node:fs/promises");
const bundleForbidden = ["ROLE_CONTEXT_PRESETS", "loadCompanyPresets", "examplecorp", "Northwind"];
if (existsSync("dist/assets")) {
  for (const asset of await readdir("dist/assets")) {
    if (!asset.endsWith(".js")) continue;
    const content = await text(`dist/assets/${asset}`);
    for (const needle of bundleForbidden) {
      if (content.includes(needle)) fail(`dist/assets/${asset}: client bundle contains server-only identifier "${needle}"`);
    }
  }
} else {
  fail("dist/assets missing: run vite build before validate-metadata");
}

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log("Metadata validation passed.");
