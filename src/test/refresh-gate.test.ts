// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("enforces the dependency audit before the scheduled refresh can publish", () => {
  const workflow = readFileSync(".github/workflows/refresh-ai-usage.yml", "utf8");
  const audit = workflow.indexOf("npm audit --audit-level=high");
  const publish = workflow.indexOf("git push");
  expect(audit).toBeGreaterThan(0);
  expect(audit).toBeLessThan(publish);
  // A pipeline or shell exemption must not turn a finding into a successful gate.
  const auditLine = workflow.split("\n").find((line) => line.includes("npm audit --audit-level=high"));
  expect(auditLine?.trim()).toBe("npm audit --audit-level=high");
  expect(workflow).not.toContain("continue-on-error: true");
});

it("keeps the write token away from npm code in the scheduled refresh", () => {
  const workflow = readFileSync(".github/workflows/refresh-ai-usage.yml", "utf8");
  const [, jobs] = workflow.split(/\njobs:\n/);
  const [refreshJob, publishJob] = jobs.split(/\n {2}publish:\n/);
  expect(publishJob).toBeDefined();
  expect(workflow).toMatch(/^permissions: \{\}$/m);
  expect(refreshJob).toMatch(/permissions:\n\s+contents: read/);
  expect(refreshJob).toContain("persist-credentials: false");
  expect(refreshJob).not.toContain("contents: write");
  expect(refreshJob).not.toContain("git push");
  expect(publishJob).toMatch(/permissions:\n\s+contents: write/);
  expect(publishJob).not.toMatch(/\bnpm\b|\bnpx\b|setup-node/);
});

it("vouches for the refresh commit only after the gate, and only through a staging branch", () => {
  const workflow = readFileSync(".github/workflows/refresh-ai-usage.yml", "utf8");
  const [, jobs] = workflow.split(/\njobs:\n/);
  const [refreshJob, publishJob] = jobs.split(/\n {2}publish:\n/);
  // The status is only as good as the gate behind it: publish must depend on the gated job,
  // and the gate must run under the same condition that lets publish run.
  expect(publishJob).toContain("needs: refresh");
  expect(publishJob).toContain("if: needs.refresh.outputs.changed == 'true'");
  expect(refreshJob).toMatch(/- name: Run the CI gate[^\n]*\n\s+if: steps\.diff\.outputs\.changed == 'true'/);
  // Only publish may write statuses, and only the `checks` context, as success.
  expect(refreshJob).not.toContain("statuses: write");
  expect(publishJob).toMatch(/permissions:\n\s+contents: write\n\s+statuses: write\n/);
  expect(publishJob.match(/statuses\/\$\{SHA\}/g)).toHaveLength(1);
  expect(publishJob).toContain("-f context=checks");
  expect(publishJob).toContain("-f state=success");
  // Order: staging push, then status, then main, with the staging branch always cleaned up.
  const staging = publishJob.indexOf('git push origin "HEAD:refs/heads/${STAGING}"');
  const cleanup = publishJob.indexOf('trap \'git push origin --delete "${STAGING}" || true\' EXIT');
  const status = publishJob.indexOf("gh api -X POST");
  const main = publishJob.indexOf('git push origin "${SHA}:refs/heads/main"');
  expect(staging).toBeGreaterThan(0);
  expect(cleanup).toBeGreaterThan(staging);
  expect(status).toBeGreaterThan(cleanup);
  expect(main).toBeGreaterThan(status);
  expect(publishJob.match(/refs\/heads\/main/g)).toHaveLength(1);
});

it("pins every action in every workflow to a full commit SHA", () => {
  for (const name of readdirSync(".github/workflows")) {
    const workflow = readFileSync(`.github/workflows/${name}`, "utf8");
    for (const line of workflow.split("\n").filter((l) => /^\s*-?\s*uses:/.test(l))) {
      expect(line, `${name}: ${line.trim()}`).toMatch(/uses: [\w.-]+\/[\w.-]+@[0-9a-f]{40} # v\d/);
    }
  }
});
