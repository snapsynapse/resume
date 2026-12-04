// Shared Upstash limiter plumbing for the public API handlers.
//
// Two layers guard the AI-backed endpoints. Per-IP windows stop one client from
// monopolizing the service. A global window, keyed on a fixed identifier rather than
// the client address, caps total spend across every client at once, so an attacker
// rotating through many addresses still hits a ceiling. The per-IP limit is checked
// first so a single abusive client is told to slow down before it consumes any of
// the shared budget.
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { boundaryResponse, rateLimitResponse } from "./boundaries.js";
import { hasUpstashConfig, isProductionRuntime } from "./config.js";

export const GLOBAL_LIMIT_KEY = "all-clients";

type Window = Parameters<typeof Ratelimit.slidingWindow>[1];

export interface LimiterSpec {
  /** Upstash key prefix. Keep distinct per endpoint and scope. */
  prefix: string;
  tokens: number;
  window: Window;
  /** Human-readable description surfaced in 429 bodies and /api/limits. */
  limit: string;
  /** Visitor-facing explanation for the 429 body. */
  detail: string;
  /** "ip" keys the window on the client address; "global" shares one window for all clients. */
  scope: "ip" | "global";
}

export interface Limiter {
  spec: LimiterSpec;
  ratelimit: Ratelimit;
}

let redis: Redis | null | undefined;

function getRedis(): Redis | null {
  if (redis === undefined) redis = hasUpstashConfig ? Redis.fromEnv() : null;
  return redis;
}

// Returns null when Upstash is not configured. Callers decide whether a missing
// limiter is acceptable (local development, zero-cost lookups) or must fail closed.
export function createLimiters(specs: LimiterSpec[]): Limiter[] | null {
  const client = getRedis();
  if (!client) return null;
  return specs.map((spec) => ({
    spec,
    ratelimit: new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(spec.tokens, spec.window),
      analytics: true,
      prefix: spec.prefix,
    }),
  }));
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export function rateLimitedResponse(spec: LimiterSpec, reset: number): Response {
  const retryAfterSeconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
  return rateLimitResponse({
    status: 429,
    error: "rate_limited",
    detail: spec.detail,
    why: "The resume API enforces public limits to control cost, abuse, and accidental overuse.",
    limit: spec.limit,
    retryAfterSeconds,
  });
}

// Limiter outage posture. Mirrors the missing-config 503 shape from config.ts:
// public AI endpoints fail closed in production when limits cannot be enforced.
export function rateLimitUnavailableResponse(): Response {
  return boundaryResponse({
    status: 503,
    error: "rate_limit_unavailable",
    detail:
      "Rate limiting is temporarily unavailable, so this public AI endpoint is failing closed until it recovers.",
    why: "Public AI endpoints must fail closed in production when cost-control and abuse-control limits cannot be enforced.",
  });
}

export type OutagePosture = "fail-closed-in-production" | "fail-open";

// Checks every limiter in order and returns the first 429, or null when all pass.
// Per-IP specs come before the global spec in each endpoint's list so one abusive
// client is throttled on its own key before it draws down the shared window.
// A Redis outage follows `posture`: AI endpoints fail closed in production (503)
// and open elsewhere with a warning; zero-cost lookups fail open everywhere.
export async function enforceLimiters(
  req: Request,
  limiters: Limiter[] | null,
  posture: OutagePosture,
): Promise<Response | null> {
  if (!limiters || limiters.length === 0) return null;
  const ip = getClientIp(req);
  let results: Awaited<ReturnType<Ratelimit["limit"]>>[];
  try {
    results = await Promise.all(
      limiters.map(({ spec, ratelimit }) =>
        ratelimit.limit(spec.scope === "global" ? GLOBAL_LIMIT_KEY : ip),
      ),
    );
  } catch (err) {
    if (posture === "fail-closed-in-production" && isProductionRuntime()) {
      console.error("Rate limiter error:", err);
      return rateLimitUnavailableResponse();
    }
    console.warn("Rate limiter unavailable, failing open:", err);
    return null;
  }
  for (let i = 0; i < limiters.length; i++) {
    if (!results[i].success) return rateLimitedResponse(limiters[i].spec, results[i].reset);
  }
  return null;
}

// Test seam: the Redis client is memoized at first use.
export function resetRateLimitClient(): void {
  redis = undefined;
}
