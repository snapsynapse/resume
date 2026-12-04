import { boundaryResponse } from "./boundaries.js";
import { CHAT_LIMITS, FIT_LIMITS, ROLE_CONTEXT_LIMITS } from "./limit-specs.js";
import type { LimiterSpec } from "./rate-limit.js";
import { withVercelAdapter } from "./vercel-adapter.js";

type PublishedLimit = {
  id: string;
  window?: string;
  maxRequests?: number;
  maxMessages?: number;
  maxCharacters?: number;
  minCharacters?: number;
  scope?: "per_client" | "all_clients";
  enforcedWhen: string;
};

const CONDITIONAL = "Upstash Redis is configured.";

function publish(spec: LimiterSpec): PublishedLimit {
  return {
    id: spec.prefix.replace(/^rl:/, "").replace(/-/g, "_"),
    window: spec.window,
    maxRequests: spec.tokens,
    scope: spec.scope === "global" ? "all_clients" : "per_client",
    enforcedWhen: CONDITIONAL,
  };
}

const limits = {
  schemaVersion: "1.1",
  spec: "https://gracefulboundaries.dev/",
  conformance: {
    standard: "Graceful Boundaries",
    level: 2,
    scope:
      "Rate-limited public resume API endpoints. Each AI-backed endpoint carries per-client windows and one all-clients ceiling that caps total spend. /api/role-context is a read-only GET lookup with a per-client window only.",
  },
  endpoints: [
    {
      path: "/api/chat",
      method: "POST",
      limits: [
        ...CHAT_LIMITS.map(publish),
        {
          id: "chat_turns",
          maxMessages: 20,
          enforcedWhen: "Always.",
        },
        {
          id: "chat_message_length",
          maxCharacters: 8000,
          enforcedWhen: "Always.",
        },
      ] satisfies PublishedLimit[],
    },
    {
      path: "/api/analyze-fit",
      method: "POST",
      limits: [
        ...FIT_LIMITS.map(publish),
        {
          id: "fit_job_description_length",
          maxCharacters: 8000,
          enforcedWhen: "Always.",
        },
        {
          id: "fit_job_description_minimum",
          minCharacters: 50,
          enforcedWhen: "Always.",
        },
      ] satisfies PublishedLimit[],
    },
    {
      path: "/api/role-context",
      method: "GET",
      limits: ROLE_CONTEXT_LIMITS.map(publish),
    },
  ],
  operationalBehavior: {
    missingRateLimitConfig:
      "Local development skips Redis limits. The AI-backed POST endpoints fail closed in production with HTTP 503. /api/role-context is a zero-cost lookup and fails open.",
    allClientsCeiling:
      "The all_clients windows are keyed on a fixed identifier, so they cap total requests regardless of how many client addresses are in use. Per-client windows are checked first.",
    nonSuccessResponses: "JSON responses include error, detail, and why. HTTP 429 responses also include limit and retryAfterSeconds.",
  },
};

export async function handleLimitsRequest(req: Request): Promise<Response> {
  if (req.method !== "GET") {
    return boundaryResponse({
      status: 405,
      error: "method_not_allowed",
      detail: "Use GET to retrieve the API limits document.",
      why: "/api/limits is a read-only discovery endpoint.",
    });
  }

  return new Response(JSON.stringify(limits), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export default withVercelAdapter(handleLimitsRequest);
