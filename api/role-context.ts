import {
  composeRoleContext,
  parseRoleSelection,
  toPublicRoleContext,
} from "../src/lib/role-context.js";
import { boundaryResponse } from "./boundaries.js";
import { loadCompanyPresets } from "./role-context-store.js";
import { createLimiters, enforceLimiters } from "./rate-limit.js";
import { ROLE_CONTEXT_LIMITS } from "./limit-specs.js";
import { withVercelAdapter } from "./vercel-adapter.js";

// GET /api/role-context?company=<key>&target=<target>  (`for` and `role` are aliases)
// Returns the public-safe role context for one selection, or null when the selection
// resolves to nothing. An unknown company key produces the same body as no company
// key at all, so the endpoint cannot be used to enumerate which employers exist.
// promptContext is stripped server-side and never reaches the client.
//
// The company key space is a validated shape, not a secret, so a correct guess reveals
// the public-safe context the tailored link's reader already sees. The per-IP limit
// makes dictionary guessing slow. The lookup is free and holds no prompt text, so a
// missing or failing limiter fails open rather than taking tailored links down.
const roleContextLimiters = createLimiters(ROLE_CONTEXT_LIMITS);

export async function handleRoleContextRequest(req: Request): Promise<Response> {
  if (req.method !== "GET") {
    return boundaryResponse({
      status: 405,
      error: "method_not_allowed",
      detail: "Use GET to read role context.",
      why: "/api/role-context is a read-only lookup keyed by the URL query string.",
      headers: { Allow: "GET" },
    });
  }

  const limited = await enforceLimiters(req, roleContextLimiters, "fail-open");
  if (limited) return limited;

  const search = new URL(req.url).search;
  const selection = parseRoleSelection(search);
  const context = composeRoleContext(selection, loadCompanyPresets());
  const body = context ? toPublicRoleContext(context) : null;

  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export default withVercelAdapter(handleRoleContextRequest);
