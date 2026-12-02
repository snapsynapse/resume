import { describe, expect, it } from "vitest";
import { cspHashes, inlineScriptHashes, planRotation } from "../../scripts/lib/csp-hashes.mjs";

describe("CSP hash rotation planning", () => {
  it("hashes inline scripts only, never external ones", () => {
    const html = `<script type="application/ld+json">{"a":1}</script><script src="/app.js"></script>`;
    const hashes = inlineScriptHashes(html);
    expect(hashes).toHaveLength(1);
    expect(hashes[0]).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);
  });

  it("reads the hashes a CSP lists", () => {
    expect(cspHashes("script-src 'self' 'sha256-AAA=' 'sha256-BBB='")).toEqual(["'sha256-AAA='", "'sha256-BBB='"]);
  });

  it("does nothing when every needed hash is listed", () => {
    expect(planRotation(["'sha256-A'", "'sha256-B'"], ["'sha256-A'"])).toEqual({ action: "none", stale: ["'sha256-B'"] });
  });

  it("rotates exactly one stale hash to exactly one new hash", () => {
    expect(planRotation(["'sha256-A'", "'sha256-OLD'"], ["'sha256-A'", "'sha256-NEW'"])).toEqual({
      action: "rotate",
      from: "'sha256-OLD'",
      to: "'sha256-NEW'",
    });
  });

  it("refuses anything wider than a one-for-one swap", () => {
    expect(planRotation(["'sha256-A'"], ["'sha256-A'", "'sha256-NEW'"]).action).toBe("refuse");
    expect(planRotation(["'sha256-O1'", "'sha256-O2'"], ["'sha256-N1'", "'sha256-N2'"]).action).toBe("refuse");
  });
});
