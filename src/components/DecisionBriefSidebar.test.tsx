import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DecisionBriefSidebar from "./DecisionBriefSidebar";
import type { FitResult } from "./FitAssessment";
import { aiUsageSnapshot } from "@/data/ai-usage-snapshot";
import { samProfile } from "@/data/sam-profile";

const analyticsMock = vi.hoisted(() => ({
  track: vi.fn(),
}));

vi.mock("@/lib/analytics", () => analyticsMock);

const localStorageMock = vi.hoisted(() => {
  let store: Record<string, string> = {};
  return {
    clear: vi.fn(() => {
      store = {};
    }),
    getItem: vi.fn((key: string) => store[key] ?? null),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
  };
});

Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: localStorageMock,
});

const fitResult: FitResult = {
  verdict: "strong",
  title: "Strong Fit",
  summary: "The role maps well to certification and governance adoption.",
  matches: [
    {
      requirement: "Certification architecture",
      evidence: "Built and scaled YouTube certification.",
    },
  ],
  gaps: [
    {
      area: "Direct ML infrastructure",
      note: "Would need specialist engineering support.",
    },
  ],
  whatTransfers: "Governance and enablement systems transfer.",
  recommendation: "Shortlist for a focused conversation.",
};

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  return writeText;
}

describe("DecisionBriefSidebar", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  afterEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
    window.history.replaceState({}, "", "/");
  });

  it.each([
    ["ai-education", /AI education systems/i, /YouTube/i],
    ["content-ops", /content operations/i, /4-H/i],
    ["ai-transformation", /AI transformation/i, /Convatec/i],
    ["ai-enablement", /AI enablement/i, /champions/i],
    ["ai-ecosystems", /AI ecosystems/i, /Harnessie/i],
    ["learning-platforms", /learning-platform/i, /Convatec/i],
    ["developer-education", /developer education/i, /Capital One/i],
    ["customer-education", /customer and partner education|customer education/i, /YouTube/i],
  ])("aligns initial visible and copied recruiter evidence with %s", async (target, lane, proof) => {
    window.history.replaceState({}, "", `/?target=${target}`);
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    for (const [id, label] of [
      ["summary", "Copy recruiter summary"],
      ["shortlist-rationale", "Copy best fit"],
    ]) {
      const region = document.getElementById(`decision-brief-content-${id}`);
      expect(region).toHaveTextContent(lane);
      expect(region).toHaveTextContent(proof);
      fireEvent.click(screen.getByRole("button", { name: label }));
      await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(expect.stringMatching(lane)));
      expect(writeText).toHaveBeenLastCalledWith(expect.stringMatching(proof));
    }
    expect(analyticsMock.track).toHaveBeenLastCalledWith("decision_brief_copied", {
      block: "shortlist-rationale", mode: "recruiter", fitVerdict: undefined,
    });
  });

  it.each(["", "?company=examplecorp", "?target=invalid&company=examplecorp"])(
    "keeps the default brief without a valid explicit target: %s",
    (search) => {
      window.history.replaceState({}, "", `/${search}`);
      render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);
      expect(document.getElementById("decision-brief-content-summary")).toHaveTextContent(
        "Strongest for content operations, AI education systems, customer education",
      );
    },
  );

  it("prioritizes fit results and restores the target brief when they clear", () => {
    window.history.replaceState({}, "", "/?role=ai-enablement&company=examplecorp");
    const { rerender } = render(<DecisionBriefSidebar fitResult={fitResult} hasJobDescription />);
    expect(screen.getByText("Shortlist Recommendation")).toBeInTheDocument();
    expect(screen.queryByText("Recruiter Summary")).not.toBeInTheDocument();
    rerender(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);
    expect(document.getElementById("decision-brief-content-summary")).toHaveTextContent(/AI enablement/i);
    fireEvent.click(screen.getByRole("button", { name: "Hiring Manager" }));
    expect(screen.getByText("Best Use Case")).toBeInTheDocument();
  });

  it("copies open questions before matched evidence and replaces them when the assessment changes", async () => {
    const writeText = mockClipboard();
    const { rerender } = render(<DecisionBriefSidebar fitResult={fitResult} hasJobDescription />);
    const probes = () => document.getElementById("decision-brief-content-interview-probes")!;
    expect(probes()).toHaveTextContent("Direct ML infrastructure");
    expect(probes()).toHaveTextContent("Would need specialist engineering support.");
    expect(probes()).toHaveTextContent("Built and scaled YouTube certification.");
    fireEvent.click(screen.getByRole("button", { name: "Copy interview probes" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = writeText.mock.calls[0][0] as string;
    expect(copied.indexOf("Direct ML infrastructure")).toBeLessThan(copied.indexOf("Certification architecture"));

    rerender(<DecisionBriefSidebar fitResult={{ ...fitResult, gaps: [{ area: "Dated technical writing", note: "Duration needs corroboration." }] }} hasJobDescription />);
    expect(probes()).toHaveTextContent("Dated technical writing");
    expect(probes()).not.toHaveTextContent("Direct ML infrastructure");
    fireEvent.click(screen.getByRole("button", { name: "Copy interview probes" }));
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("Duration needs corroboration.")));
  });

  it("asks about supported work without inventing gaps, and labels an empty assessment", () => {
    const { rerender } = render(<DecisionBriefSidebar fitResult={{ ...fitResult, gaps: [] }} hasJobDescription />);
    const probes = () => document.getElementById("decision-brief-content-interview-probes")!;
    expect(probes()).toHaveTextContent("Certification architecture");
    expect(probes()).not.toHaveTextContent("Open point:");
    rerender(<DecisionBriefSidebar fitResult={{ ...fitResult, gaps: [], matches: [] }} hasJobDescription />);
    expect(probes()).toHaveTextContent("No requirement-specific questions are available");
    expect(probes()).not.toHaveTextContent("Certification architecture");
  });

  it("makes the cookbook and its review question available in the neutral brief", async () => {
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);
    fireEvent.click(screen.getByRole("button", { name: /More for hiring managers/ }));
    fireEvent.click(screen.getByRole("button", { name: "Copy evidence bullets" }));
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining(samProfile.publicArtifacts.jevCookbook.url)));
    fireEvent.click(screen.getByRole("button", { name: "Copy interview probes" }));
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining(samProfile.publicArtifacts.jevCookbook.interviewProbe)));
  });

  it("renders expanded recruiter copy blocks by default on desktop and tablet surfaces", () => {
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    const sidebar = screen.getByLabelText("Interview Decision Brief");
    expect(sidebar).toHaveClass("hidden");
    expect(sidebar).toHaveClass("lg:block");
    expect(sidebar).toHaveClass("sticky");
    expect(sidebar).toHaveClass("top-0");
    expect(sidebar).toHaveClass("z-[60]");
    expect(sidebar).toHaveClass("h-screen");
    expect(screen.getByText("Recruiter Summary")).toBeInTheDocument();
    expect(screen.getByText("Best Fit")).toBeInTheDocument();
    expect(screen.getByText(/^Written by Sam\./)).toBeInTheDocument();
    expect(screen.getByText(/YouTube certification 10x/i)).toBeInTheDocument();

    const copyButton = screen.getByRole("button", { name: "Copy recruiter summary" });
    expect(copyButton).toHaveClass("cursor-copy");

    // Blocks populate expanded by default; the toggle folds them individually.
    const toggle = screen.getByRole("button", { name: "Recruiter Summary" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-controls", "decision-brief-content-summary");

    const region = document.getElementById("decision-brief-content-summary");
    expect(region).toHaveClass("max-h-none");
    expect(region?.querySelector(".bg-linear-to-b")).not.toBeInTheDocument();
  });

  it("offers a copy-ready self-metered AI usage block with a scale hook and an interview probe", async () => {
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    fireEvent.click(screen.getByRole("button", { name: /More for hiring managers/ }));
    expect(screen.getByText("Self-Metered AI Usage")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Copy AI usage record" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = writeText.mock.calls[0][0] as string;
    expect(copied).toContain(aiUsageSnapshot.totalTokensShort);
    expect(copied).toContain(`${aiUsageSnapshot.sourceCount} sources`);
    expect(copied).toContain("https://sam-rogers.com/ai-usage/");
    expect(copied).toContain(aiUsageSnapshot.asOf);
    expect(copied).toMatch(/Interview probe: .*recovery pipeline/i);
  });

  it("shows recruiters two copy blocks and keeps the rest behind a disclosure", () => {
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    expect(screen.getByRole("button", { name: "Copy recruiter summary" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy best fit" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Copy evidence bullets" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Copy gaps" })).not.toBeInTheDocument();

    const more = screen.getByRole("button", { name: "More for hiring managers (4)" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(more).toHaveAttribute("aria-controls", "decision-brief-more");
    fireEvent.click(more);
    expect(screen.getByRole("button", { name: "Hide hiring-manager detail" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Copy evidence bullets" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy interview probes" })).toBeInTheDocument();
  });

  it("collapses and re-expands a block on tap without copying", () => {
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    const toggle = screen.getByRole("button", { name: "Recruiter Summary" });
    const region = document.getElementById("decision-brief-content-summary");

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(region).toHaveClass("max-h-none");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(region).toHaveClass("max-h-10");
    expect(region?.querySelector(".bg-linear-to-b")).toBeInTheDocument();

    // Collapsing one block must not fold the others (multi-open, not accordion).
    expect(
      screen.getByRole("button", { name: "Best Fit" }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(region).toHaveClass("max-h-none");

    // Toggling expansion must never trigger a clipboard copy.
    expect(writeText).not.toHaveBeenCalled();
  });

  it("opens the mobile brief overlay on the header broadcast event", () => {
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent(window, new CustomEvent("resume:open-interview-brief"));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Close Interview Decision Brief" }),
    ).toBeInTheDocument();
  });

  it("copies individual blocks with metadata-only analytics", async () => {
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Copy recruiter summary" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Recruiter Summary"));
    });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Sam Rogers is strongest"));
    expect(analyticsMock.track).toHaveBeenCalledWith("decision_brief_copied", {
      block: "summary",
      mode: "recruiter",
      fitVerdict: undefined,
    });

    const [, properties] = analyticsMock.track.mock.calls[0];
    expect(Object.keys(properties)).toEqual(["block", "mode", "fitVerdict"]);
  });

  it("copies all visible blocks", async () => {
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Copy all Interview Decision Brief blocks" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Recruiter Summary"));
    });
    // Only what is visible: the two recruiter blocks, not the hiring-manager detail.
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("Best Fit"));
    expect(writeText).not.toHaveBeenCalledWith(expect.stringContaining("Interview Probes"));

    fireEvent.click(screen.getByRole("button", { name: /More for hiring managers/ }));
    fireEvent.click(screen.getByRole("button", { name: "Copy all Interview Decision Brief blocks" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("Interview Probes"));
    });
    expect(analyticsMock.track).toHaveBeenCalledWith("decision_brief_copied", {
      block: "copy-all",
      mode: "recruiter",
      fitVerdict: undefined,
    });
  });

  it("remembers hiring manager mode locally", () => {
    const { unmount } = render(
      <DecisionBriefSidebar fitResult={null} hasJobDescription={false} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Hiring Manager" }));
    expect(screen.getByText("Best Use Case")).toBeInTheDocument();

    unmount();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);
    expect(screen.getByText("Best Use Case")).toBeInTheDocument();
  });

  it("remembers collapsed state locally", () => {
    const { unmount } = render(
      <DecisionBriefSidebar fitResult={null} hasJobDescription={false} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Collapse Interview Decision Brief" }));
    expect(screen.getByRole("button", { name: "Open Interview Decision Brief" })).toBeInTheDocument();

    unmount();
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription={false} />);
    expect(screen.getByRole("button", { name: "Open Interview Decision Brief" })).toBeInTheDocument();
  });

  it("switches to JD-tailored blocks after fit assessment returns", async () => {
    const writeText = mockClipboard();
    render(<DecisionBriefSidebar fitResult={fitResult} hasJobDescription />);

    expect(screen.getByText("Shortlist Recommendation")).toBeInTheDocument();
    expect(screen.getByText("Certification architecture: Built and scaled YouTube certification.")).toBeInTheDocument();
    expect(screen.getByText("Direct ML infrastructure: Would need specialist engineering support.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Copy matched evidence" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Certification architecture"));
    });
    expect(analyticsMock.track).toHaveBeenCalledWith("decision_brief_copied", {
      block: "fit-matches",
      mode: "recruiter",
      fitVerdict: "strong",
    });
  });

  it("shows JD context without tailoring before analysis", () => {
    render(<DecisionBriefSidebar fitResult={null} hasJobDescription />);

    expect(screen.getByText(/Role context detected/i)).toBeInTheDocument();
    expect(screen.getByText("Recruiter Summary")).toBeInTheDocument();
    expect(screen.queryByText("Shortlist Recommendation")).not.toBeInTheDocument();
  });
});
