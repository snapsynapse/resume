import { useEffect, useMemo, useState } from "react";
import { Calendar, MessageSquare } from "lucide-react";
import { samProfile } from "@/data/sam-profile";
import { track } from "@/lib/analytics";
import { useRoleContext } from "@/lib/role-context-client";
import RoleContextNotice from "@/components/RoleContextNotice";
import type { OperatingFit } from "@/lib/role-context";

interface HeroProps {
  onOpenChat: () => void;
}

const ROTATE_MS = 3000;
const BOOKING_URL = "https://cal.com/snapsynapse/25min";

// The server response is trusted but still shape-checked: render only a complete block.
function isOperatingFit(value: unknown): value is OperatingFit {
  if (!value || typeof value !== "object") return false;
  const fit = value as Record<string, unknown>;
  return (
    typeof fit.statement === "string" &&
    typeof fit.caveat === "string" &&
    Array.isArray(fit.proofPoints) &&
    fit.proofPoints.length === 3 &&
    fit.proofPoints.every((point) => typeof point === "string")
  );
}
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReduced(query.matches);
    setReduced(query.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  return reduced;
}

const Hero = ({ onOpenChat }: HeroProps) => {
  const { roleContext } = useRoleContext();
  const candidateFit: unknown = roleContext?.operatingFit;
  const operatingFit = isOperatingFit(candidateFit) ? candidateFit : null;
  const titles = useMemo(
    () => roleContext?.heroTitles ?? [samProfile.heroTitle],
    [roleContext?.heroTitles],
  );
  const [index, setIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setIndex(0);
    // Respect reduced-motion: hold on the primary title instead of cycling.
    if (prefersReducedMotion || titles.length < 2) return;
    const interval = window.setInterval(() => {
      setIndex((i) => (i + 1) % titles.length);
    }, ROTATE_MS);
    return () => window.clearInterval(interval);
  }, [titles, prefersReducedMotion]);

  const handleOpenChat = () => {
    track("ai_chat_opened", { source: "hero" });
    onOpenChat();
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="min-h-screen flex flex-col justify-start px-6 pb-10 pt-20 md:justify-center"
    >
      <div className="max-w-5xl mx-auto w-full grid md:grid-cols-[1fr_auto] gap-6 md:gap-10 items-center">
        <div>
          {/* Tailored-link notice: only rendered when a role selection is active. */}
          <RoleContextNotice roleContext={roleContext} className="mb-4 animate-fade-in" />

          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary rounded-full mb-5 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse-soft" />
            <span className="text-sm text-muted-foreground">{roleContext?.status ?? samProfile.status}</span>
          </div>

          {/* Main heading */}
          <h1 id="about-heading" className="text-5xl md:text-6xl lg:text-7xl font-serif text-foreground mb-4 animate-slide-up">
            {samProfile.name}
          </h1>

          {/* Rotating role line — `key` change re-mounts the span so the fade-in animation re-runs.
              The animation is decorative and hidden from assistive tech; a single static label
              carries the primary title so screen readers are not re-announced on every rotation. */}
          <div className="text-2xl md:text-3xl text-primary font-serif mb-4 min-h-[2.5rem] md:min-h-[3rem]">
            <span key={index} aria-hidden="true" className="inline-block animate-fade-in">
              {titles[index]}
            </span>
            <span className="sr-only">{titles[0]}</span>
          </div>

          {/* Stable positioning promise beneath the rotating application lanes. */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-6 animate-slide-up stagger-2">
            {samProfile.subtitle}
          </p>

          {/* Compact proof points keep the common artifact grounded across role contexts. */}
          <ul
            aria-label="Selected evidence"
            className="mb-6 grid max-w-3xl gap-x-4 gap-y-3 text-sm text-foreground sm:grid-cols-2 animate-slide-up stagger-2"
          >
            {samProfile.heroEvidence.map((item) => (
              <li key={item.metric} className="border-l-2 border-accent/60 pl-3">
                <span className="block font-semibold text-foreground">{item.metric}</span>
                {"href" in item && item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground underline decoration-accent/60 underline-offset-2 hover:text-foreground"
                  >
                    {item.detail}
                  </a>
                ) : (
                  <span className="text-muted-foreground">{item.detail}</span>
                )}
              </li>
            ))}
          </ul>

          {/* Years by function and management scale: the facts recruiters screen on first. */}
          <dl
            aria-label="At a glance"
            className="mb-6 grid max-w-3xl grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3 animate-slide-up stagger-3"
          >
            {samProfile.atAGlance.map((item) => (
              <div key={item.value} className="min-w-0">
                <dt className="font-semibold text-foreground">{item.value}</dt>
                <dd className="text-muted-foreground break-words">{item.detail}</dd>
              </div>
            ))}
          </dl>

          {/* Target-only fit block. Copy is owned by the target preset; nothing renders on the
              default route or for company-only context. */}
          {operatingFit && (
            <section
              aria-labelledby="operating-fit-heading"
              className="mb-6 max-w-3xl rounded-2xl border border-accent/40 bg-secondary/60 p-4 text-sm animate-slide-up stagger-3"
            >
              <h2 id="operating-fit-heading" className="font-semibold text-foreground">
                Operating fit{roleContext?.targetLabel ? `: ${roleContext.targetLabel}` : ""}
              </h2>
              <p className="mt-1 text-foreground break-words">{operatingFit.statement}</p>
              <ul aria-label="Proof points" className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                {operatingFit.proofPoints.map((point) => (
                  <li key={point} className="break-words">{point}</li>
                ))}
              </ul>
              <p className="mt-2 text-muted-foreground break-words">
                <span className="font-semibold text-foreground">Caveat: </span>
                {operatingFit.caveat}
              </p>
            </section>
          )}

          {/* Primary action books a call; the AI chat stays one click away as the secondary. */}
          <div className="flex flex-wrap items-center gap-3 animate-slide-up stagger-4">
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("booking_cta_clicked", { source: "hero" }, { immediate: true })}
              className="group inline-flex items-center gap-3 px-8 py-4 bg-accent text-accent-foreground rounded-2xl font-medium transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-accent/20"
            >
              <Calendar className="w-5 h-5" aria-hidden="true" />
              <span>Book a 25-minute call</span>
            </a>
            <button
              type="button"
              onClick={handleOpenChat}
              className="inline-flex items-center gap-3 px-6 py-4 border border-border text-foreground rounded-2xl font-medium transition-all hover:bg-secondary"
            >
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
              <span>Ask AI About Sam</span>
            </button>
          </div>
        </div>

        {/* Portrait */}
        <div className="row-start-1 md:row-auto md:col-start-2 animate-fade-in flex justify-center md:justify-end">
          <picture>
            <source
              type="image/webp"
              srcSet="/imgs/samrogers-256.webp 256w, /imgs/samrogers-512.webp 512w"
              sizes="(min-width: 1024px) 256px, (min-width: 768px) 224px, 128px"
            />
            <img
              src="/imgs/samrogers.png"
              alt="Sam Rogers"
              width={512}
              height={512}
              fetchPriority="high"
              decoding="async"
              className="w-32 h-32 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-full object-cover border-4 border-card shadow-lg"
            />
          </picture>
        </div>
      </div>

    </section>
  );
};

export default Hero;
