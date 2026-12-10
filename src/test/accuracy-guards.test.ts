import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { demoResponses, samProfile } from "@/data/sam-profile";
import { parseRoleSelection, composeRoleContext, targetPresets } from "@/lib/role-context";
import { SCAN_HIGHLIGHTS } from "@/components/ExperienceCard";

// Deterministic guards for rulings made on 2026-12-01 and 2026-12-02. Each one protects a
// decision that was expensive to apply by hand and easy to undo with a later copy edit.

const root = process.cwd();
const read = (file: string) => readFileSync(join(root, file), "utf8");

// Every surface that states current facts about Sam. The changelog is excluded on purpose:
// it is dated history and keeps the tense of its day.
const currentFactSurfaces = [
  "index.html",
  "public/agents.json",
  "public/llms-full.txt",
  "public/llms.txt",
  "public/resume.txt",
  "public/.well-known/assistant-guide.txt",
  "src/data/sam-profile.ts",
  "src/lib/role-context.ts",
  "src/components/AIChat.tsx",
  "src/components/DecisionBriefSidebar.tsx",
  "api/analyze-fit.ts",
  "api/chat.ts",
  "api/recruiter-guidance.ts",
  "scripts/generate-static-html.mjs",
  "scripts/eval-prompts.mjs",
  "README.md",
  "EVIDENCE.md",
  "ROADMAP.md",
];

function linesMatching(pattern: RegExp, files: string[]): string[] {
  const hits: string[] = [];
  for (const file of files) {
    read(file)
      .split("\n")
      .forEach((line, index) => {
        if (pattern.test(line)) hits.push(`${file}:${index + 1}`);
      });
  }
  return hits;
}

describe("PAICE wind-down accuracy", () => {
  // Sam's ruling (2026-12-02): PAICE.work PBC wound down in December 2026. Everything about
  // PAICE is past tense, including the company itself.
  it.each([
    ["present-tense building", /currently builds[^.]*PAICE/i],
    ["present-tense running", /already running PAICE|\brunning PAICE|\bruns PAICE/i],
    ["present-tense operating system", /\bPAICE (?:is a|runs as)\b/],
    ["a live venture path", /venture path is developing/i],
  ])("does not describe PAICE as a live operation: %s", (_label, pattern) => {
    expect(linesMatching(pattern, currentFactSurfaces)).toEqual([]);
  });

  it("does not describe the PAICE.work PBC wind-down as still in progress", () => {
    const ongoing = /PAICE(?:\.work)?(?: PBC)?[^.]{0,60}\b(?:is winding|winding (?:it )?down in|now winding down)\b|winding (?:it )?down in December 2026/i;
    expect(linesMatching(ongoing, currentFactSurfaces)).toEqual([]);
  });

  it("never describes Snap Synapse as winding down", () => {
    const pattern = /Snap Synapse(?: LLC)?[^.]{0,60}\b(?:winding down|wound down|shutting down|shut down|closing)\b/i;
    expect(linesMatching(pattern, currentFactSurfaces)).toEqual([]);
  });

  it("states the wind-down where the assistant and fit analysis read it", () => {
    for (const file of ["api/recruiter-guidance.ts", "api/analyze-fit.ts"]) {
      expect(read(file), file).toMatch(/wound (?:it )?down in December 2026/);
    }
    expect(samProfile.systemPrompt).toMatch(/PAICE\.work PBC wound down in December 2026/);
  });
});

describe("target key parity", () => {
  const keys = Object.keys(targetPresets).sort();

  it("mirrors the target keys in the preset validation script", () => {
    const script = read("scripts/role-context-presets.mjs");
    const literal = script.match(/const TARGET_KEYS = new Set\(\[([^\]]*)\]\)/);
    expect(literal, "TARGET_KEYS literal not found").not.toBeNull();
    const scriptKeys = [...literal![1].matchAll(/"([a-z-]+)"/g)].map((m) => m[1]).sort();
    expect(scriptKeys).toEqual(keys);
  });

  it("gives every target a demo response, a Decision Brief test case, and a README entry", () => {
    const briefTests = read("src/components/DecisionBriefSidebar.test.tsx");
    const readme = read("README.md");
    for (const [key, preset] of Object.entries(targetPresets)) {
      expect(demoResponses, key).toHaveProperty(preset.demoResponseKey);
      expect(briefTests, key).toContain(`["${key}",`);
      expect(readme, key).toContain(`\`${key}\``);
    }
  });

  it("keeps every parked target routing, as INTENT promises", () => {
    const intent = read("INTENT.md");
    const parkedLine = intent.split("\n").find((line) => line.includes("are parked"));
    expect(parkedLine, "INTENT parked-target line not found").toBeDefined();
    const parked = [...parkedLine!.matchAll(/`([a-z-]+)`/g)]
      .map((m) => m[1])
      .filter((key) => key in targetPresets && !parkedLine!.includes(`\`${key}\` was admitted`));
    expect(parked.length).toBeGreaterThan(0);
    for (const key of parked) {
      const context = composeRoleContext(parseRoleSelection(`?target=${key}`));
      expect(context?.selection.target, key).toBe(key);
    }
  });
});

describe("Snap Synapse date display", () => {
  // Sam's ruling (2026-12-03) supersedes the split-date presentation.
  // Public authority: EVIDENCE.md#snap-synapse-continuity.
  const RESUME_PERIOD = "2004-Present";

  it("shows the continuous period on every resume surface that dates the role", () => {
    const snap = samProfile.experience.find((role) => role.company === "Snap Synapse LLC");
    expect(snap?.period).toBe(RESUME_PERIOD);
    for (const file of ["public/resume.txt", "public/llms-full.txt"]) {
      expect(read(file), file).toContain(RESUME_PERIOD);
    }
  });

  it("excludes the superseded split dates from current fact surfaces", () => {
    expect(linesMatching(/2004\s*[-–—]\s*2020\s*[,;]\s*2023\s*[-–—]\s*present/i, currentFactSurfaces)).toEqual([]);
  });

  it("preserves the reduced activity explanation in recruiter guidance", () => {
    const guidance = samProfile.recruiterFAQ.map(({ a }) => a).join("\n");
    expect(guidance).toContain("without actively soliciting new business");
    expect(guidance).not.toMatch(/went dormant for years/i);
  });
});

describe("experience scan order", () => {
  const role = (company: string) => {
    const found = samProfile.experience.find((entry) => entry.company === company);
    expect(found, company).toBeDefined();
    return found!;
  };

  it("leads Convatec with its measured adoption result", () => {
    expect(role("Convatec").highlights[0]).toMatch(/80% adoption in 30 days/);
  });

  it("keeps Convatec's catalog, audit, and OHI results above the fold of the card", () => {
    const visible = role("Convatec").highlights.slice(0, SCAN_HIGHLIGHTS).join(" ");
    expect(visible).toMatch(/90%/);
    expect(visible).toMatch(/cleanest in company history/);
    expect(visible).toMatch(/48 to 74/);
  });

  it("keeps YouTube Certified, live facilitation, and the client list in Snap Synapse's first view", () => {
    const visible = role("Snap Synapse LLC").highlights.slice(0, SCAN_HIGHLIGHTS);
    expect(visible[0]).toMatch(/YouTube Certified/);
    expect(visible.join(" ")).toMatch(/Live facilitation/);
    expect(visible.join(" ")).toMatch(/Google\/YouTube, National 4-H Council, StrongLoop/);
  });
});

describe("booking links", () => {
  // The hero books a 15-minute call; everything else uses the 25-minute general intake.
  const ALLOWED = new Set(["https://cal.com/snapsynapse/15min", "https://cal.com/snapsynapse/25min"]);
  const surfaces = [
    ...currentFactSurfaces,
    "src/components/Hero.tsx",
    "src/components/BookingCTA.tsx",
    "src/components/Footer.tsx",
  ];

  it("links only to the two approved calendar routes", () => {
    const links = surfaces.flatMap((file) =>
      [...read(file).matchAll(/https?:\/\/(?:www\.)?cal\.com\/[A-Za-z0-9/_-]+/g)].map((m) => `${file} ${m[0]}`),
    );
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((entry) => !ALLOWED.has(entry.split(" ")[1]))).toEqual([]);
  });

  it("uses the 15-minute route in the hero and the 25-minute intake in Contact", () => {
    expect(read("src/components/Hero.tsx")).toContain("https://cal.com/snapsynapse/15min");
    expect(read("src/components/BookingCTA.tsx")).toContain("https://cal.com/snapsynapse/25min");
  });
});
