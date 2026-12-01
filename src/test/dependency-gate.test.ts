// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const AUDIT = "npm audit --audit-level=high";

function auditLine(workflow: string) {
  return workflow.split("\n").find((line) => line.includes(AUDIT));
}

it("keeps the blocking dependency audit in CI ahead of the other checks", () => {
  const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
  const audit = workflow.indexOf(AUDIT);
  expect(audit).toBeGreaterThan(workflow.indexOf("npm ci"));
  expect(audit).toBeLessThan(workflow.indexOf("npm run lint"));
  // A pipeline or shell exemption must not turn a finding into a successful gate.
  expect(auditLine(workflow)?.trim()).toBe(`- run: ${AUDIT}`);
  expect(workflow).not.toContain("continue-on-error: true");
});

it("audits the lockfile on a schedule so advisory drift surfaces without a push", () => {
  const workflow = readFileSync(".github/workflows/dependency-audit.yml", "utf8");
  expect(workflow).toMatch(/^on:\n\s+schedule:\n\s+- cron: "[^"]+"/m);
  expect(workflow).toContain("workflow_dispatch:");
  expect(auditLine(workflow)?.trim()).toBe(`- run: ${AUDIT}`);
  expect(workflow).not.toContain("continue-on-error: true");
});

it("runs the scheduled audit read-only without installing third-party code", () => {
  const workflow = readFileSync(".github/workflows/dependency-audit.yml", "utf8");
  expect(workflow).toMatch(/^permissions: \{\}$/m);
  expect(workflow).toMatch(/permissions:\n\s+contents: read/);
  expect(workflow).not.toMatch(/contents: write|pull-requests: write/);
  expect(workflow).toContain("persist-credentials: false");
  expect(workflow).not.toMatch(/npm (ci|install)\b|\bnpx\b|cache: npm/);
});

it("asks Dependabot for grouped security updates on npm and actions", () => {
  const config = readFileSync(".github/dependabot.yml", "utf8");
  for (const ecosystem of ["npm", "github-actions"]) {
    const [, block] = config.split(`package-ecosystem: ${ecosystem}\n`);
    expect(block, ecosystem).toBeDefined();
    const entry = block.split("\n  - package-ecosystem:")[0];
    expect(entry, ecosystem).toMatch(/^\s+directory: \/$/m);
    expect(entry, ecosystem).toContain("applies-to: security-updates");
  }
});
