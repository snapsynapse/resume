// The browser enforces vercel.json's Content-Security-Policy before any analytics request
// leaves the page. If the PostHog API host, or the asset host the SDK pulls remote config
// from, drops out of connect-src, every capture is blocked client-side and nothing records
// the loss: no server log, no ingestion warning, no console error in production builds.
// This pins the hosts the SDK actually uses to the policy that ships.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { postHogInitOptions } from "@/lib/analytics";

const vercel = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8")) as {
  headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
};

const cspValue = (): string => {
  for (const rule of vercel.headers) {
    for (const header of rule.headers) {
      if (header.key.toLowerCase() === "content-security-policy") return header.value;
    }
  }
  throw new Error("vercel.json has no Content-Security-Policy header");
};

const directive = (csp: string, name: string): string[] => {
  const entry = csp.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name} `));
  expect(entry, `CSP has no ${name} directive`).toBeDefined();
  return entry!.split(/\s+/).slice(1);
};

// posthog-js fetches remote config from the matching `-assets` host; see the SDK's
// `api_host.replace(".i.posthog.com", "-assets.i.posthog.com")` convention.
const analyticsOrigins = (): { api: string; assets: string } => {
  const apiHost = postHogInitOptions().api_host;
  expect(typeof apiHost, "init options carry an api_host").toBe("string");
  const api = new URL(apiHost as string);
  const assets = new URL(apiHost as string);
  assets.hostname = assets.hostname.replace(".i.posthog.com", "-assets.i.posthog.com");
  return { api: api.origin, assets: assets.origin };
};

describe("analytics hosts versus the shipped CSP", () => {
  it("lists the PostHog API host and its assets host in connect-src", () => {
    const { api, assets } = analyticsOrigins();
    const connect = directive(cspValue(), "connect-src");
    expect(connect).toContain(api);
    expect(connect).toContain(assets);
  });

  it("does not let PostHog-hosted scripts in through script-src", () => {
    // The no-external SDK entrypoint never injects remote scripts; the policy must not invite
    // them either, so a future config change cannot widen the script boundary unnoticed.
    const script = directive(cspValue(), "script-src");
    expect(script.some((source) => source.includes("posthog"))).toBe(false);
  });
});
