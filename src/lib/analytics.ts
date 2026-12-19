import type { CaptureResult, PostHog, PostHogConfig, Properties } from "posthog-js/dist/module.no-external";

type AnalyticsEvent =
  | "ai_chat_opened"
  | "ai_chat_message_sent"
  | "ai_chat_response_received"
  | "ai_chat_response_failed"
  | "fit_assessment_started"
  | "fit_assessment_completed"
  | "fit_assessment_failed"
  | "jd_review_panel_opened"
  | "jd_review_skipped"
  | "jd_review_completed"
  | "decision_brief_copied"
  | "booking_cta_clicked"
  | "email_clicked"
  | "footer_link_clicked"
  | "nav_section_clicked"
  | "experience_context_toggled"
  | "ai_usage_dashboard_clicked"
  | "page_viewed";

const EVENT_PROPERTY_KEYS = [
  "source", "lengthBucket", "mode", "status", "verdict", "flagCount", "edited",
  "block", "fitVerdict", "section", "expanded", "link", "tailored",
] as const;
const allowedEventProperties = new Set<string>(EVENT_PROPERTY_KEYS);
type AnalyticsProperties = Partial<Record<(typeof EVENT_PROPERTY_KEYS)[number], string | number | boolean | null>>;
type TrackOptions = {
  immediate?: boolean;
};

const key = import.meta.env.VITE_POSTHOG_KEY;
const host = import.meta.env.VITE_POSTHOG_HOST || "https://us.i.posthog.com";
const enabled =
  Boolean(key) &&
  typeof window !== "undefined" &&
  !import.meta.env.SSR &&
  import.meta.env.MODE !== "test";

let client: PostHog | null = null;
let clientPromise: Promise<PostHog | null> | null = null;
let warnedMissingConfig = false;

const analyticsDebugEnabled = () => {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).has("analytics_debug");
};

// Visitor kill switch. `?analytics=off` stores one localStorage key and no event is sent from
// this browser until `?analytics=on` removes it. In cookieless mode posthog-js ignores
// `opt_out_capturing()`, so this is the only reliable way to keep a browser (Sam's own testing,
// or any visitor who asks) out of the counts. The key is written only at the visitor's request,
// holds no identifier, and is never sent anywhere. Storage failures leave analytics as it was.
export const ANALYTICS_OFF_STORAGE_KEY = "analyticsOff";

// Set when this page load saw `?analytics=off`, so the choice holds after client-side
// navigation drops the parameter even where storage is blocked.
let offForThisLoad = false;

export const analyticsOffByVisitor = (): boolean => {
  if (typeof window === "undefined") return false;
  const choice = new URLSearchParams(window.location.search).get("analytics");
  if (choice === "off") offForThisLoad = true;
  if (choice === "on") offForThisLoad = false;
  try {
    if (choice === "off") window.localStorage.setItem(ANALYTICS_OFF_STORAGE_KEY, "1");
    if (choice === "on") window.localStorage.removeItem(ANALYTICS_OFF_STORAGE_KEY);
    return offForThisLoad || window.localStorage.getItem(ANALYTICS_OFF_STORAGE_KEY) === "1";
  } catch {
    // Storage blocked: the choice lasts for this page load only.
    return offForThisLoad;
  }
};

const warnIfMisconfigured = () => {
  if (
    warnedMissingConfig ||
    import.meta.env.PROD ||
    import.meta.env.MODE === "test" ||
    key
  ) {
    return;
  }

  warnedMissingConfig = true;
  console.warn(
    "PostHog analytics disabled: VITE_POSTHOG_KEY is not set for this build.",
  );
};

// PostHog stamps the page URL and referrer onto every event. Tailored links carry
// `?for=` and `?target=` params that identify which employer preset a reader used, and
// those must never leave the browser. Strip query string and hash from every URL-shaped
// property before it is queued, so only the path survives.
const URL_PROPERTY_KEYS = [
  "$current_url",
  "$referrer",
  "$initial_current_url",
  "$initial_referrer",
  "$pathname",
] as const;

export const stripUrlParams = (value: unknown): unknown => {
  if (typeof value !== "string" || value === "" || value === "$direct") return value;
  const cut = value.search(/[?#]/);
  return cut === -1 ? value : value.slice(0, cut);
};

// Referrers keep only their origin. A job-board or ATS path often names the employer
// (for example a board slug before the job id), so the path cannot leave the browser.
const REFERRER_KEYS = new Set<string>(["$referrer", "$initial_referrer"]);

export const referrerOrigin = (value: unknown): unknown => {
  if (typeof value !== "string" || value === "" || value === "$direct") return value;
  try {
    return new URL(value).origin;
  } catch {
    return stripUrlParams(value);
  }
};

// URL-shaped PostHog properties lose their query string and hash; referrers keep only their
// origin. Applied to the event's own properties and to the `$set` / `$set_once` buckets, which
// carry the initial URL and referrer as person properties. Keys are never removed here.
export const stripUrlProperties = (properties: Properties): Properties => {
  const stripped: Properties = { ...properties };
  for (const key of URL_PROPERTY_KEYS) {
    if (key in stripped) {
      stripped[key] = REFERRER_KEYS.has(key) ? referrerOrigin(stripped[key]) : stripUrlParams(stripped[key]);
    }
  }
  for (const bucket of ["$set", "$set_once"] as const) {
    const nested = stripped[bucket];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      stripped[bucket] = stripUrlProperties(nested as Properties);
    }
  }
  return stripped;
};

// Applied to the properties this application passes to `track()`, before they reach the SDK.
// Custom application properties are allowlisted: context labels, employer selectors, and
// submitted text cannot ride alongside coarse metadata. PostHog's own $ properties pass and
// get the URL stripping. This function must not run on the SDK's assembled event: posthog-js
// stores `token` and `distinct_id` in properties without a $ prefix, and from 2026-10-18 to
// 2026-12-09 this allowlist, wired as `sanitize_properties`, stripped both, so PostHog rejected
// every event with HTTP 401 and stored nothing. The SDK hook is `stripOutgoingEventUrls` below.
export const sanitizeAnalyticsProperties = (properties: Properties): Properties => {
  const allowed: Properties = Object.fromEntries(Object.entries(properties).filter(
    ([name]) => name.startsWith("$") || allowedEventProperties.has(name),
  ));
  for (const bucket of ["$set", "$set_once"] as const) {
    const nested = allowed[bucket];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      allowed[bucket] = sanitizeAnalyticsProperties(nested as Properties);
    }
  }
  return stripUrlProperties(allowed);
};

// The SDK's `before_send` hook. It only strips URLs; it never removes a key, so the SDK's
// transport fields survive whatever posthog-js adds in a future version.
export const stripOutgoingEventUrls = (event: CaptureResult | null): CaptureResult | null => {
  if (!event) return event;
  const next: CaptureResult = { ...event, properties: stripUrlProperties(event.properties ?? {}) };
  if (next.$set) next.$set = stripUrlProperties(next.$set);
  if (next.$set_once) next.$set_once = stripUrlProperties(next.$set_once);
  return next;
};

// The production init options, exported so the contract test in `analytics.contract.test.ts`
// drives the real posthog-js with exactly this configuration.
export const postHogInitOptions = (overrides: Partial<PostHogConfig> = {}): Partial<PostHogConfig> => ({
  api_host: host,
  defaults: "2026-01-30",
  autocapture: false,
  capture_pageview: false,
  capture_pageleave: false,
  disable_session_recording: true,
  cookieless_mode: "always",
  person_profiles: "identified_only",
  respect_dnt: true,
  before_send: stripOutgoingEventUrls,
  debug: analyticsDebugEnabled(),
  ...overrides,
});

export const initAnalytics = () => {
  warnIfMisconfigured();
  if (!enabled || clientPromise || analyticsOffByVisitor()) return;

  clientPromise = import("posthog-js/dist/module.no-external").then(({ default: posthog }) => {
    posthog.init(key, postHogInitOptions());
    client = posthog;
    return posthog;
  });
};

export const track = (
  event: AnalyticsEvent,
  properties?: AnalyticsProperties,
  options: TrackOptions = {},
) => {
  warnIfMisconfigured();
  if (!enabled || analyticsOffByVisitor()) return;
  const captureOptions = options.immediate
    ? { send_instantly: true, transport: "sendBeacon" as const }
    : undefined;
  const safeProperties = sanitizeAnalyticsProperties(properties ?? {});

  if (client) {
    client.capture(event, safeProperties, captureOptions);
    return;
  }
  initAnalytics();
  clientPromise?.then((posthog) => posthog?.capture(event, safeProperties, captureOptions));
};
