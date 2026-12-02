import { describe, expect, it } from "vitest";
import { samProfile } from "@/data/sam-profile";
import { targetPresets } from "@/lib/role-context";

// Sam's ruling (2026-12-02): copy above the fold stays uncluttered. No parentheticals,
// no semicolons, no em dashes in anything the hero renders, on the default route or a
// target link.
const CLUTTER = /[();—]/;

function aboveFoldCopy(): Array<[string, string]> {
  const copy: Array<[string, string]> = [
    ["heroTitle", samProfile.heroTitle],
    ["subtitle", samProfile.subtitle],
    ["status", samProfile.status],
    ...samProfile.heroEvidence.flatMap((item, i): Array<[string, string]> => [
      [`heroEvidence[${i}].metric`, item.metric],
      [`heroEvidence[${i}].detail`, item.detail],
    ]),
    ...samProfile.atAGlance.flatMap((item, i): Array<[string, string]> => [
      [`atAGlance[${i}].value`, item.value],
      [`atAGlance[${i}].detail`, item.detail],
    ]),
  ];
  for (const preset of Object.values(targetPresets)) {
    copy.push([`${preset.key}.status`, preset.status]);
    preset.heroTitles.forEach((title, i) => copy.push([`${preset.key}.heroTitles[${i}]`, title]));
    copy.push([`${preset.key}.operatingFit.statement`, preset.operatingFit.statement]);
    preset.operatingFit.proofPoints.forEach((point, i) =>
      copy.push([`${preset.key}.operatingFit.proofPoints[${i}]`, point]),
    );
    copy.push([`${preset.key}.operatingFit.caveat`, preset.operatingFit.caveat]);
  }
  return copy;
}

describe("above-the-fold copy", () => {
  it("has no parentheticals, semicolons, or em dashes", () => {
    const offenders = aboveFoldCopy().filter(([, text]) => CLUTTER.test(text)).map(([where]) => where);
    expect(offenders).toEqual([]);
  });
});
