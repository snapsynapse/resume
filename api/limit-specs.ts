// Rate-limit specifications for every public endpoint, in one dependency-free module so
// /api/limits can publish exactly what the handlers enforce. Per-IP entries come before
// the global entry for each endpoint: one abusive client is throttled on its own key
// before it draws down the window every client shares.
import type { LimiterSpec } from "./rate-limit.js";

// Per-IP burst and sustained windows, then a global ceiling shared by every client.
export const CHAT_LIMITS: LimiterSpec[] = [
  {
    prefix: "rl:burst",
    tokens: 5,
    window: "60 s",
    scope: "ip",
    limit: "5 requests per 60 seconds for /api/chat.",
    detail: "Slow down. You are sending messages faster than the burst limit allows. Try again in a moment.",
  },
  {
    prefix: "rl:hour",
    tokens: 50,
    window: "1 h",
    scope: "ip",
    limit: "50 requests per 1 hour for /api/chat.",
    detail:
      "You have hit the hourly cap for this conversation. Try again later, or email hire@sam-rogers.com to keep talking.",
  },
  {
    prefix: "rl:chat-global",
    tokens: 600,
    window: "1 h",
    scope: "global",
    limit: "600 requests per 1 hour for /api/chat across all clients.",
    detail:
      "The chat service has reached its shared hourly ceiling. Try again later, or email hire@sam-rogers.com.",
  },
];

// Per-IP sustained window, then a global ceiling shared by every client. Each call is
// a large structured generation, so both are tighter than chat.
export const FIT_LIMITS: LimiterSpec[] = [
  {
    prefix: "rl:fit",
    tokens: 10,
    window: "1 h",
    scope: "ip",
    limit: "10 requests per 1 hour for /api/analyze-fit.",
    detail:
      "Fit assessments are capped at 10 per hour. Try again later or email hire@sam-rogers.com with the JD directly.",
  },
  {
    prefix: "rl:fit-global",
    tokens: 100,
    window: "1 h",
    scope: "global",
    limit: "100 requests per 1 hour for /api/analyze-fit across all clients.",
    detail:
      "The fit assessment service has reached its shared hourly ceiling. Try again later or email hire@sam-rogers.com with the JD directly.",
  },
];

// Per-IP window on the zero-cost lookup. Slows dictionary guessing of company keys
// without touching a normal page load, which costs one lookup. See api/role-context.ts.
export const ROLE_CONTEXT_LIMITS: LimiterSpec[] = [
  {
    prefix: "rl:role-context",
    tokens: 30,
    window: "60 s",
    scope: "ip",
    limit: "30 requests per 60 seconds for /api/role-context.",
    detail: "Role-context lookups are capped per minute. Try again in a moment.",
  },
];
