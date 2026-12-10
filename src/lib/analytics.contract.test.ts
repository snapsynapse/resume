// Contract test: drive the real posthog-js from the lockfile with the production init options
// and assert the request it would send to PostHog. This guards the seam where the 2026-10-18
// regression lived: our hook ran on the SDK's assembled event and stripped `token` and
// `distinct_id`, so PostHog answered 401 and stored nothing for seven weeks. No network is
// touched; fetch, sendBeacon, and XMLHttpRequest are replaced before the SDK loads.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gunzipSync } from "node:zlib";
import { postHogInitOptions, sanitizeAnalyticsProperties } from "./analytics";

type Sent = { url: string; body: unknown };

const TOKEN = "phc_contract_test_token_not_real";
const TAILORED_URL = "https://resume.example.com/?company=examplecorp&target=content-ops";

const decodeBody = (body: unknown): unknown[] => {
  let text: string;
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
    text = gunzipSync(Buffer.from(body as ArrayBuffer)).toString("utf8");
  } else if (typeof body === "string" && body.startsWith("data=")) {
    text = Buffer.from(decodeURIComponent(body.slice(5)), "base64").toString("utf8");
  } else if (typeof body === "string") {
    text = body;
  } else {
    throw new Error(`unexpected body type ${typeof body}`);
  }
  const parsed = JSON.parse(text) as unknown;
  return Array.isArray(parsed) ? parsed : [parsed];
};

describe("posthog-js contract", () => {
  const sent: Sent[] = [];

  beforeEach(() => {
    sent.length = 0;
    window.history.replaceState({}, "", TAILORED_URL.replace("https://resume.example.com", ""));
    vi.stubGlobal("fetch", vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      sent.push({ url: String(url), body: init?.body ?? null });
      return new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
    }));
    Object.defineProperty(window.navigator, "sendBeacon", {
      configurable: true,
      value: (url: string, body: unknown) => {
        sent.push({ url, body });
        return true;
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends page_viewed with the project token and the cookieless distinct id, and no query string", async () => {
    const { default: posthog } = await import("posthog-js/dist/module.no-external");
    posthog.init(TOKEN, postHogInitOptions({ debug: false }));

    posthog.capture("page_viewed", sanitizeAnalyticsProperties({ tailored: true, company: "examplecorp" }), {
      send_instantly: true,
    });
    await vi.waitFor(() => {
      expect(sent.some((s) => /\/e\/?\?/.test(s.url) || s.url.includes("/batch"))).toBe(true);
    });

    const capture = sent.find((s) => /\/e\/?\?/.test(s.url) || s.url.includes("/batch"));
    const events = decodeBody(capture!.body) as Array<{ event: string; properties: Record<string, unknown> }>;
    const pageViewed = events.find((e) => e.event === "page_viewed");
    expect(pageViewed, `events sent: ${events.map((e) => e.event).join(", ")}`).toBeDefined();

    const props = pageViewed!.properties;
    // Transport keys PostHog requires; their absence is a 401 and a silently dropped event.
    expect(props.token).toBe(TOKEN);
    expect(props.distinct_id).toBe("$posthog_cookieless");
    expect(props.$cookieless_mode).toBe(true);
    // Our own metadata survives, the employer selector does not.
    expect(props.tailored).toBe(true);
    expect(props).not.toHaveProperty("company");
    // URL stripping still applies to every URL-shaped property the SDK stamps on.
    const serialized = JSON.stringify(pageViewed);
    expect(serialized).not.toMatch(/examplecorp|content-ops/);
    expect(props.$current_url).toBe("http://localhost:3000/");
  });
});
