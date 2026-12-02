import { recruiterGuidance } from "./recruiter-guidance.js";
import Anthropic from "@anthropic-ai/sdk";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { samProfile } from "../src/data/sam-profile.js";
import { isFitResult } from "../src/lib/fit-result.js";
import { explicitAiOfficerContext } from "./explicit-role-context.js";
import {
  ANTHROPIC_MODEL,
  hasAnthropicConfig,
  hasUpstashConfig,
  isProductionRuntime,
  missingAnthropicConfigResponse,
  missingRateLimitConfigResponse,
} from "./config.js";
import { boundaryResponse, rateLimitResponse } from "./boundaries.js";
import { withVercelAdapter } from "./vercel-adapter.js";

const redis = hasUpstashConfig ? Redis.fromEnv() : null;

// Heavier rate limit on fit analysis — each call is a large structured generation.
const fitLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "1 h"),
      analytics: true,
      prefix: "rl:fit",
    })
  : null;

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function gracefulBoundary(detail: string, retryAfterSeconds: number, limit: string) {
  return rateLimitResponse({
    status: 429,
    error: "rate_limited",
    detail,
    why: "The resume API enforces public limits to control cost, abuse, and accidental overuse.",
    limit,
    retryAfterSeconds,
  });
}

const fitSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    verdict: {
      type: "string",
      enum: ["strong", "moderate", "weak"],
    },
    title: { type: "string" },
    summary: { type: "string" },
    matches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          requirement: { type: "string" },
          evidence: { type: "string" },
        },
        required: ["requirement", "evidence"],
      },
    },
    gaps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          area: { type: "string" },
          note: { type: "string" },
        },
        required: ["area", "note"],
      },
    },
    whatTransfers: { type: "string" },
    recommendation: { type: "string" },
  },
  required: [
    "verdict",
    "title",
    "summary",
    "matches",
    "gaps",
    "whatTransfers",
    "recommendation",
  ],
};

function buildFitSystemPrompt(): string {
  // Reuse the same backbone the chat AI uses — Sam's track record + voice — but tailor
  // the closing instructions for structured fit assessment.
  const experienceSummary = samProfile.experience
    .map(
      (e) =>
        `- ${e.company} (${e.role}, ${e.period}): ${e.highlights.join(" / ")}`,
    )
    .join("\n");

  const skillsSummary = `Strong: ${samProfile.skills.strong.join(", ")}. Moderate: ${samProfile.skills.moderate.join(", ")}. Gaps: ${samProfile.skills.gaps.join(", ")}.`;

  const usage = samProfile.aiUsageDashboard;
  const aiUsageSummary = usage
    ? `SELF-METERED AI USAGE RECORD (floor values, as of ${usage.asOf}; never describe as live):
Sam publishes his own multi-provider AI token-usage dashboard at ${usage.url}: ${usage.totalTokens} tokens recovered (${usage.totalTokensShort}) across ${usage.sourceCount} sources, spanning ${usage.dateRange}, at ${usage.fidelity}. ${usage.methodology} Cite this only when the JD asks for hands-on AI depth, cost governance, observability, provenance, or measurement discipline — and cite the as-of date with any number.`
    : "";

  return `You are analyzing a job description against Sam Rogers's track record. Return a structured fit assessment.

SAM'S EXPERIENCE:
${experienceSummary}

SKILLS:
${skillsSummary}

${aiUsageSummary}

THESIS: Sam founded PAICE.work PBC in 2025 and is winding it down in December 2026; he runs Snap Synapse LLC. 25 years building curriculum, certification, media, content operations, and learning systems that move capability into practice. Built AI-enabled assessment and enablement infrastructure for human-AI collaboration. Best suited to senior lead and builder/operator roles where content operations, AI education, workflow quality, certification, assessment, and learning measurement become durable operating systems.

EVIDENCE LANES (strengths to consider when scoring the verdict):
- Strongest documented role families: content operations; customer education systems; AI education systems; curriculum production systems; certification and learning measurement; content portfolio governance; knowledge management and discoverability; developer education; adaptive / interactive learning products; partner / ecosystem / technical-partner education; founding or 0-to-1 program roles for products Sam can credibly teach.
- Evidence signals to match to the requirements: content-operations, content-portfolio, or content-lifecycle ownership; governance, discoverability, and reuse expectations; education, certification, and learning-measurement scope; adaptive or personalized learning products; developer, partner, or customer education; AI-assisted content production and AI workflow quality expectations; explicit quality-bar or quality-control ownership; 0-to-1 or founding program scope where the role defines its own operating model; high-autonomy builder/operator environments that expect hands-on fluency with AI tools and comfort with ambiguity.
- Gap signals to test against central requirements: deep production engineering ownership, ML research / applied-scientist ownership, direct institutional fundraising ownership, consumer growth ownership, or a required formal reporting organization materially larger than the documented experience. Evaluate the actual requirement rather than treating routine operations as a disqualifier. Head-of-function language is NOT automatically negative; Head-of roles can fit when the scope is building or transforming an education/content system.
- Adjacent-JD differentiation: when related JDs are evaluated, match each role's specific requirements. Explain meaningful differences in evidence without forcing different verdicts for equally supported roles.

${explicitAiOfficerContext}
${recruiterGuidance}

INSTRUCTIONS:
- Read the job description carefully.
- Identify up to 4 central requirements present in the job description and cite concrete evidence for each (matches). Do not invent requirements or evidence to reach a count.
- Identify up to 3 relevant, evidence-backed gaps or unverified requirements (gaps). Use an empty array when none is established; do not invent a weakness.
- Set verdict to "strong" when the central responsibilities have direct supporting evidence. Set "weak" when central required responsibilities depend on substantial experience the record does not establish, such as dedicated production-infrastructure ownership, ML research, or large formal reporting organizations. Use "moderate" for mixed direct and transferable evidence or material open questions. EVIDENCE LANES describes strengths, not an exclusive list of acceptable jobs. A title or unfamiliar industry alone does not determine the verdict.
- Use Sam's voice: direct, specific, and clear about uncertainty. First-person for established experience ("I have shipped..."); employment terms and willingness require a direct conversation. No preamble like "Based on the description".
- Title is a short verdict line ("Strong Fit — Let's Talk" / "Limited Direct Match" / "Worth a Conversation").
- Summary is one sentence introducing the assessment.
- whatTransfers covers transferable skills even in a weak-fit case (always populate, even on strong fits).
- recommendation closes with what should happen next.
- Use the record_fit_assessment tool. Do not return markdown or prose outside the tool call.`;
}

// Limiter outage posture. Mirrors the missing-config 503 shape from config.ts:
// public AI endpoints fail closed in production when limits cannot be enforced.
function rateLimitUnavailableResponse(): Response {
  return boundaryResponse({
    status: 503,
    error: "rate_limit_unavailable",
    detail:
      "Rate limiting is temporarily unavailable, so this public AI endpoint is failing closed until it recovers.",
    why: "Public AI endpoints must fail closed in production when cost-control and abuse-control limits cannot be enforced.",
  });
}

// Enforce the fit limit. Redis outages become a fail-closed 503 in production
// and a fail-open console warning in development, rather than an unhandled
// rejection surfacing as a bare 500.
async function enforceRateLimit(req: Request): Promise<Response | null> {
  if (!fitLimiter) return null;
  const ip = getClientIp(req);
  let success: boolean;
  let reset: number;
  try {
    ({ success, reset } = await fitLimiter.limit(ip));
  } catch (err) {
    if (isProductionRuntime()) {
      console.error("Rate limiter error:", err);
      return rateLimitUnavailableResponse();
    }
    console.warn("Rate limiter unavailable, failing open in development:", err);
    return null;
  }
  if (!success) {
    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    return gracefulBoundary(
      "Fit assessments are capped at 10 per hour. Try again later or email hire@sam-rogers.com with the JD directly.",
      retryAfter,
      "10 requests per 1 hour for /api/analyze-fit.",
    );
  }
  return null;
}

function getAnthropicClient(): Anthropic {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

function readFitResult(response: Anthropic.Messages.Message): unknown {
  const toolBlock = response.content.find(
    (block) => block.type === "tool_use" && block.name === "record_fit_assessment",
  );
  if (toolBlock && toolBlock.type === "tool_use") return toolBlock.input;

  const textBlock = response.content.find((b) => b.type === "text");
  const text = textBlock && textBlock.type === "text" ? textBlock.text : "";
  if (!text) return null;
  return JSON.parse(text);
}

export async function handleAnalyzeFitRequest(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return boundaryResponse({
      status: 405,
      error: "method_not_allowed",
      detail: "Use POST to submit a job description for fit analysis.",
      why: "/api/analyze-fit accepts request bodies and does not expose a read-only representation.",
    });
  }

  if (!hasUpstashConfig && isProductionRuntime()) {
    return missingRateLimitConfigResponse();
  }

  if (!hasAnthropicConfig()) {
    return missingAnthropicConfigResponse();
  }

  const limited = await enforceRateLimit(req);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return boundaryResponse({
      status: 400,
      error: "invalid_json",
      detail: "The request body could not be parsed as JSON.",
      why: "/api/analyze-fit requires a JSON body with a jobDescription string.",
    });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return boundaryResponse({
      status: 400,
      error: "invalid_request_body",
      detail: "The request body must be a JSON object.",
      why: "/api/analyze-fit requires an object with a jobDescription string.",
    });
  }
  const jd = (body as Record<string, unknown>).jobDescription;
  if (typeof jd !== "string" || jd.trim().length < 50) {
    return boundaryResponse({
      status: 400,
      error: "job_description_required",
      detail: "Job description text is required and must be at least 50 characters.",
      why: "The fit assessment needs enough role context to produce a useful comparison.",
    });
  }
  if (jd.length > 8000) {
    return boundaryResponse({
      status: 400,
      error: "job_description_too_long",
      detail: "Job description text must be 8000 characters or fewer.",
      why: "The limit keeps public API calls bounded before upstream model processing.",
    });
  }

  try {
    const client = getAnthropicClient();
    const response = await client.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 2500,
      system: [
        {
          type: "text",
          text: buildFitSystemPrompt(),
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content: `Analyze this job description against my track record:\n\n${jd}`,
        },
      ],
      tools: [
        {
          name: "record_fit_assessment",
          description: "Return the structured fit assessment for this role.",
          input_schema: fitSchema as Anthropic.Messages.Tool.InputSchema,
        },
      ],
      tool_choice: { type: "tool", name: "record_fit_assessment" },
    });

    let parsed;
    try {
      parsed = readFitResult(response);
    } catch {
      return boundaryResponse({
        status: 502,
        error: "model_returned_invalid_json",
        detail: "The model response did not match the required JSON output shape.",
        why: "The app cannot safely render a structured fit assessment from malformed model output.",
      });
    }
    if (!isFitResult(parsed)) {
      return boundaryResponse({
        status: 502,
        error: "model_returned_invalid_json",
        detail: "The model response did not include a structured fit assessment.",
        why: "The app cannot safely render a structured fit assessment from an empty or unsupported model output shape.",
      });
    }

    return new Response(JSON.stringify(parsed), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return gracefulBoundary(
        "Anthropic API rate limit hit. Try again in a moment.",
        60,
        "Upstream model provider rate limit.",
      );
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Anthropic API error:", error.status, error.message);
      return boundaryResponse({
        status: 502,
        error: "upstream_error",
        detail: "The upstream model provider returned an error.",
        why: `Anthropic returned status ${error.status}.`,
      });
    }
    console.error("Unexpected error:", error);
    return boundaryResponse({
      status: 502,
      error: "upstream_error",
      detail: "The upstream model provider could not complete the fit assessment.",
      why: "The request reached the model boundary but could not be completed reliably.",
    });
  }
}

export default withVercelAdapter(handleAnalyzeFitRequest);
