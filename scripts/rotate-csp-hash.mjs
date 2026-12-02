// Replace the one stale inline-script hash in the vercel.json CSP after a copy change.
// Run after a build has generated dist/ (a build that failed only on the CSP check is fine):
//   npm run build; npm run csp:rotate; npm run build
// Refuses unless exactly one hash went stale and exactly one new hash is needed.
import { readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { cspHashes, inlineScriptHashes, planRotation } from "./lib/csp-hashes.mjs";

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return entry.name.endsWith(".html") ? [path] : [];
    }),
  );
  return nested.flat();
}

if (!existsSync("dist/index.html")) {
  console.error("dist/ has no built pages. Run `npm run build` first.");
  process.exit(1);
}

const needed = [];
for (const file of await htmlFiles("dist")) {
  needed.push(...inlineScriptHashes(await readFile(file, "utf8")));
}

const vercelText = await readFile("vercel.json", "utf8");
const plan = planRotation(cspHashes(vercelText), needed);

if (plan.action === "none") {
  console.log(`CSP already lists every inline script hash (${plan.stale.length} unused).`);
} else if (plan.action === "rotate") {
  await writeFile("vercel.json", vercelText.split(plan.from).join(plan.to));
  console.log(`Rotated CSP hash ${plan.from} -> ${plan.to}. Rebuild to confirm.`);
} else {
  console.error(
    `Refusing to rotate: ${plan.missing.length} hash(es) missing and ${plan.stale.length} stale. ` +
      "Only a one-for-one swap is automatic; update vercel.json by hand and rebuild.",
  );
  process.exit(1);
}
