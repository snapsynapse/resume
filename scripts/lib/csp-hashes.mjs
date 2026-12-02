import { createHash } from "node:crypto";

// Shared by validate-metadata.mjs (the build check) and rotate-csp-hash.mjs (the fix), so the
// two can never disagree about what counts as an inline script or how it is hashed.
export function inlineScriptHashes(html) {
  return [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter((match) => !/\ssrc=/.test(match[1]))
    .map((match) => {
      const hash = createHash("sha256").update(match[2]).digest("base64");
      return `'sha256-${hash}'`;
    });
}

export function cspHashes(csp) {
  return [...csp.matchAll(/'sha256-[A-Za-z0-9+/=]+'/g)].map((match) => match[0]);
}

// Decide what to do with the CSP given the hashes it lists and the hashes the built pages
// need. Rotates only the unambiguous case: exactly one hash went stale and exactly one new
// hash appeared. Anything else is refused, so a wider change gets a human look.
export function planRotation(listed, needed) {
  const listedSet = new Set(listed);
  const neededSet = new Set(needed);
  const missing = [...neededSet].filter((hash) => !listedSet.has(hash));
  const stale = [...listedSet].filter((hash) => !neededSet.has(hash));
  if (missing.length === 0) return { action: "none", stale };
  if (missing.length === 1 && stale.length === 1) {
    return { action: "rotate", from: stale[0], to: missing[0] };
  }
  return { action: "refuse", missing, stale };
}
