import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Hero from "./Hero";
import type { PublicRoleContext } from "@/lib/role-context-client";

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

const roleContextMock = vi.hoisted(() => ({
  useRoleContext: vi.fn(),
  neutralHref: () => "/",
}));

vi.mock("@/lib/role-context-client", () => roleContextMock);

const baseRoleContext: PublicRoleContext = {
  selection: { target: "content-ops" as const },
  label: "Content Operations",
  targetLabel: "Content Operations",
  heroTitles: ["First Title", "Second Title", "Third Title"],
  status: "Open to roles",
  suggestedQuestions: [],
};

function setRoleContext(roleContext: Partial<PublicRoleContext> | null) {
  roleContextMock.useRoleContext.mockReturnValue({
    selection: roleContext ? { target: "content-ops" } : {},
    roleContext: roleContext ? { ...baseRoleContext, ...roleContext } : null,
  });
}

function setReducedMotion(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

describe("Hero rotating title", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    setRoleContext({});
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.matchMedia = originalMatchMedia;
    vi.clearAllMocks();
  });

  it("exposes one static accessible title and no re-announcing aria-live region", () => {
    setReducedMotion(false);
    const { container } = render(<Hero onOpenChat={() => {}} />);

    // The rotating line must not sit in a live region (it re-announced every 3s before the fix).
    expect(container.querySelector("[aria-live]")).toBeNull();

    // A single static screen-reader label carries the primary title.
    const srLabel = container.querySelector(".sr-only");
    expect(srLabel).toHaveTextContent("First Title");

    // The animated span is decorative and hidden from assistive tech.
    expect(
      container.querySelector("[aria-hidden='true'].animate-fade-in"),
    ).toBeInTheDocument();
  });

  it("rotates the visible title when motion is allowed", () => {
    setReducedMotion(false);
    vi.useFakeTimers();
    render(<Hero onOpenChat={() => {}} />);

    expect(screen.queryByText("Second Title")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText("Second Title")).toBeInTheDocument();
  });

  it("holds the applied-for title still when an application link supplies one title", () => {
    setReducedMotion(false);
    vi.useFakeTimers();
    setRoleContext({ heroTitles: ["Applied Role Title"], sourceRole: "Applied Role Title" });
    render(<Hero onOpenChat={() => {}} />);

    act(() => {
      vi.advanceTimersByTime(9000);
    });

    expect(screen.getAllByText("Applied Role Title").length).toBeGreaterThan(0);
    expect(screen.queryByText("First Title")).not.toBeInTheDocument();
  });

  it("holds on the primary title when prefers-reduced-motion is set", () => {
    setReducedMotion(true);
    vi.useFakeTimers();
    render(<Hero onOpenChat={() => {}} />);

    act(() => {
      vi.advanceTimersByTime(9000);
    });

    expect(screen.queryByText("Second Title")).not.toBeInTheDocument();
    expect(screen.queryByText("Third Title")).not.toBeInTheDocument();
  });

  it("shows the stable positioning promise and four compact evidence points", () => {
    setReducedMotion(true);
    render(<Hero onOpenChat={() => {}} />);

    expect(
      screen.getByText(/turn complex products into measurable human capability/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Selected evidence" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("10x reach")).toBeInTheDocument();
    expect(screen.getByText("90% simpler · 40% faster")).toBeInTheDocument();
    expect(screen.getByText("80% adoption in 30 days")).toBeInTheDocument();
    expect(screen.getByText("Shipped open AI tooling")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Harnessie, Skill Provenance, and GuideCheck/ })).toHaveAttribute(
      "href",
      "https://github.com/snapsynapse",
    );
  });

  it("shows the tailored-link notice when a role selection is active", () => {
    setReducedMotion(true);
    setRoleContext({ companyLabel: "ExampleCorp", label: "ExampleCorp - Content Operations" });
    render(<Hero onOpenChat={() => {}} />);

    const notice = screen.getByRole("complementary", { name: "Page context" });
    expect(notice).toHaveTextContent(
      "Tailored view for ExampleCorp reviewers. The company and role this link names are never stored or sent to analytics.",
    );
    expect(screen.getByRole("link", { name: "View the neutral version" })).toHaveAttribute("href", "/");
  });

  it("omits the notice and uses profile titles when no selection is active", () => {
    setReducedMotion(true);
    setRoleContext(null);
    render(<Hero onOpenChat={() => {}} />);

    expect(screen.queryByRole("complementary", { name: "Page context" })).not.toBeInTheDocument();
    expect(screen.queryByText("First Title")).not.toBeInTheDocument();
  });

  it("shows years by function and management scale on every route", () => {
    setReducedMotion(true);
    setRoleContext(null);
    render(<Hero onOpenChat={() => {}} />);

    const glance = screen.getByLabelText("At a glance");
    expect(glance.tagName).toBe("DL");
    expect(glance).toHaveTextContent("2 direct reports");
    expect(glance).toHaveTextContent(/Up to about 14.*project team.*not reporting headcount/);
  });

  it("omits the operating fit block without a target-owned fit", () => {
    setReducedMotion(true);
    setRoleContext({ companyLabel: "ExampleCorp", label: "ExampleCorp" });
    render(<Hero onOpenChat={() => {}} />);

    expect(screen.queryByRole("heading", { name: /Operating fit/ })).not.toBeInTheDocument();
  });

  it("renders the operating fit block with three proof points and a caveat for a target", () => {
    setReducedMotion(true);
    setRoleContext({
      operatingFit: {
        statement: "Fit statement for the target.",
        proofPoints: ["Proof one", "Proof two", "Proof three"],
        caveat: "Boundary for the target.",
      },
    });
    render(<Hero onOpenChat={() => {}} />);

    const heading = screen.getByRole("heading", { level: 2, name: "Operating fit: Content Operations" });
    const block = heading.closest("section")!;
    expect(block).toHaveAttribute("aria-labelledby", heading.id);
    expect(screen.getByRole("list", { name: "Proof points" }).querySelectorAll("li")).toHaveLength(3);
    expect(block).toHaveTextContent("Caveat: Boundary for the target.");
  });

  it("drops a malformed operating fit instead of rendering a partial block", () => {
    setReducedMotion(true);
    setRoleContext({
      operatingFit: {
        statement: "Fit statement.",
        proofPoints: ["Only one", "Only two"] as unknown as [string, string, string],
        caveat: "Caveat.",
      },
    });
    render(<Hero onOpenChat={() => {}} />);

    expect(screen.queryByRole("heading", { name: /Operating fit/ })).not.toBeInTheDocument();
  });

  it("holds one stable title on the default page instead of rotating", () => {
    setReducedMotion(false);
    vi.useFakeTimers();
    setRoleContext(null);
    const { container } = render(<Hero onOpenChat={() => {}} />);

    act(() => {
      vi.advanceTimersByTime(9000);
    });

    expect(container.querySelector(".sr-only")).toHaveTextContent("Head of Customer Education & AI Enablement");
    expect(screen.queryByText("Director, AI Education & Enablement")).not.toBeInTheDocument();
  });

  it("makes booking a call the primary action and keeps the AI chat as secondary", () => {
    setReducedMotion(true);
    const onOpenChat = vi.fn();
    render(<Hero onOpenChat={onOpenChat} />);

    const booking = screen.getByRole("link", { name: "Book 15-minute call" });
    expect(booking).toHaveAttribute("href", "https://cal.com/snapsynapse/15min");
    expect(booking.compareDocumentPosition(screen.getByRole("button", { name: "Ask AI About Sam" }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    screen.getByRole("button", { name: "Ask AI About Sam" }).click();
    expect(onOpenChat).toHaveBeenCalledOnce();
  });
});
