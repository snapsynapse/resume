import { describe, expect, it } from "vitest";
import { sanitizeAnalyticsProperties, stripUrlParams } from "./analytics";

describe("analytics URL sanitizer", () => {
  it("strips query string and hash from a URL, keeping origin and path", () => {
    expect(stripUrlParams("https://resume.example.com/?for=examplecorp&target=content-ops#about")).toBe(
      "https://resume.example.com/",
    );
    expect(stripUrlParams("https://resume.example.com/page#section")).toBe("https://resume.example.com/page");
    expect(stripUrlParams("https://resume.example.com/page")).toBe("https://resume.example.com/page");
  });

  it("leaves non-string and sentinel values untouched", () => {
    expect(stripUrlParams(undefined)).toBeUndefined();
    expect(stripUrlParams(null)).toBeNull();
    expect(stripUrlParams("$direct")).toBe("$direct");
    expect(stripUrlParams(42)).toBe(42);
  });

  it("removes ?for= from every URL-shaped PostHog property, including person properties", () => {
    const tailored = "https://resume.example.com/?for=examplecorp&target=content-ops";
    const result = sanitizeAnalyticsProperties({
      $current_url: tailored,
      $referrer: "https://jobs.example.com/listing?ref=examplecorp",
      $pathname: "/",
      source: "hero",
      $set: { $initial_current_url: tailored, $initial_referrer: "$direct" },
      $set_once: { $initial_current_url: tailored, $initial_referrer: "https://jobs.example.com/?x=1" },
    });

    expect(result.$current_url).toBe("https://resume.example.com/");
    expect(result.$referrer).toBe("https://jobs.example.com");
    expect(result.$pathname).toBe("/");
    expect(result.source).toBe("hero");
    expect(result.$set).toEqual({
      $initial_current_url: "https://resume.example.com/",
      $initial_referrer: "$direct",
    });
    expect(result.$set_once).toEqual({
      $initial_current_url: "https://resume.example.com/",
      $initial_referrer: "https://jobs.example.com",
    });
    expect(JSON.stringify(result)).not.toContain("examplecorp");
    expect(JSON.stringify(result)).not.toContain("for=");
  });

  it("reduces referrers to their origin so a job-board path cannot name the employer", () => {
    const result = sanitizeAnalyticsProperties({
      $referrer: "https://boards.example.com/examplecorp/jobs/123?gh_src=abc",
      $initial_referrer: "https://ats.example.com/examplecorp/apply#form",
      $current_url: "https://resume.example.com/?company=examplecorp&target=content-ops",
      tailored: true,
    });
    expect(result.$referrer).toBe("https://boards.example.com");
    expect(result.$initial_referrer).toBe("https://ats.example.com");
    expect(result.$current_url).toBe("https://resume.example.com/");
    expect(result.tailored).toBe(true);
    expect(JSON.stringify(result)).not.toContain("examplecorp");
  });

  it("does not mutate the input object", () => {
    const input = { $current_url: "https://resume.example.com/?for=examplecorp" };
    sanitizeAnalyticsProperties(input);
    expect(input.$current_url).toBe("https://resume.example.com/?for=examplecorp");
  });

  it("removes custom employer and application context while retaining coarse metadata", () => {
    const sanitized = sanitizeAnalyticsProperties({
      source: "initial",
      lengthBucket: "0-499",
      roleContext: "ExampleCorp - Example Application Role",
      company: "examplecorp",
      sourceRole: "Example Application Role",
    });
    expect(sanitized.source).toBe("initial");
    expect(sanitized.lengthBucket).toBe("0-499");
    expect(JSON.stringify(sanitized)).not.toMatch(/examplecorp|Example Application Role/i);
  });

  it("keeps the posthog-js transport keys so PostHog accepts the event", () => {
    // Regression: from 2026-10-18 to 2026-12-09 the allowlist stripped `token` and
    // `distinct_id`, PostHog answered 401, and no event was stored. This mirrors the
    // property bag posthog-js hands to `sanitize_properties` in cookieless mode.
    const sanitized = sanitizeAnalyticsProperties({
      token: "phc_public_project_token",
      distinct_id: "$posthog_cookieless",
      $lib: "web",
      $cookieless_mode: true,
      $current_url: "https://resume.example.com/?company=examplecorp&target=content-ops",
      tailored: true,
      company: "examplecorp",
    });
    expect(sanitized.token).toBe("phc_public_project_token");
    expect(sanitized.distinct_id).toBe("$posthog_cookieless");
    expect(sanitized.$lib).toBe("web");
    expect(sanitized.$cookieless_mode).toBe(true);
    expect(sanitized.tailored).toBe(true);
    expect(sanitized.$current_url).toBe("https://resume.example.com/");
    expect(sanitized).not.toHaveProperty("company");
  });

  it("drops unknown fields and nested application context without changing allowed metadata", () => {
    const sanitized = sanitizeAnalyticsProperties({
      source: "initial", flagCount: 2, edited: true,
      arbitraryText: "A submitted question",
      $set_once: { companyLabel: "ExampleCorp", $initial_current_url: "https://example.test/?company=examplecorp" },
    });
    expect(sanitized).toEqual({
      source: "initial", flagCount: 2, edited: true,
      $set_once: { $initial_current_url: "https://example.test/" },
    });
  });
});
