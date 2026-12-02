# Roadmap
Open work for [resume.sam-rogers.com](https://resume.sam-rogers.com).
This document is part of the resume. It is written for the tertiary vetting audience: security, IT, AI compliance, and governance reviewers who want to understand not only what exists, but what risks remain intentionally visible.
The active site is functional. Items below are not promises of enterprise completeness. They separate recently delivered posture from the remaining improvements that would make the resume easier to audit, safer to operate, or more useful inside a hiring workflow.

## Operating Principles
- Prefer evidence and bounded claims over persuasion.
- Keep analytics minimal and metadata-only.
- Treat user-supplied job descriptions as potentially sensitive.
- Make AI behavior inspectable through tests and public documentation.
- Avoid adding workflow features that increase tracking, lock-in, or data collection.

## Recently Delivered
- **Recruiter simplification (2026-12-01)**: the default hero holds one title instead of rotating five; the fourth hero proof point now names shipped open AI tooling with a link to the public code; booking a 15-minute call is the primary hero action (the contact section keeps the 25-minute intake), with the AI chat beside it as secondary; the Interview Decision Brief shows recruiters two copy blocks (summary and shortlist rationale) with the rest behind a "More for hiring managers" disclosure, and "Copy all" copies only what is visible; each experience entry shows four highlights first, with Convatec's quantified results moved to the top. A `customer-education` target was added for the largest application family, and `content-ops`, `ai-ecosystems`, and `developer-education` are parked (still routing). Experience highlights are not yet chosen per target.
- **Evidence source (2026-12-01)**: `EVIDENCE.md` is the public ledger outside artifacts cite, with a stable ID and anchor on every row and a Code-facing work section. `sam-profile.ts`, `resume.txt`, `llms.txt`, and `llms-full.txt` were reconciled to it, and a `developer-education` target was added. Some confirmed claims stay off the ledger by Sam's choice; that is recorded in the ledger itself, without the claims.
- **Operating fit block and At a glance strip (2026-12-01)**: an explicit valid `target` now renders a compact block below the hero evidence, with copy owned by the target preset (one statement, exactly three proof points, one caveat). It is absent on the default route and for company-only context, and a malformed block from the server is dropped rather than rendered partially. Every route shows an At a glance strip with years by function and management scale, with project-team scale labeled as such. Moved out of Deferred on Sam's go-ahead rather than application evidence; the Tailored-link visit review below is the check on whether it earns its place. Dated sub-roles for client engagements remain deferred.
- **Dependency drift guard (2026-12-01)**: a daily `dependency-audit.yml` audits the lockfile between pushes, and `.github/dependabot.yml` requests grouped security updates. `src/test/dependency-gate.test.ts` (in `eval:audit`) keeps both, and the blocking CI audit, from being removed or softened. Added after an advisory published between pushes failed CI on an unrelated PR that had already merged. `main` now requires the `checks` status; the weekly refresh vouches for its own gated commit with that status so it can still publish.
- **CI eval gate** — `ci.yml` runs lint, typecheck, unit tests, `npm audit --audit-level=high`, and build. Build also runs metadata validation.
- **Live API smoke test** — `scripts/smoke-api.mjs` (`npm run smoke:api`) checks `/api/chat` and `/api/analyze-fit` liveness and response shape against production deployments. It skips cleanly when no endpoint is reachable, so it cannot run against local Vite alone.
- **Live prompt-boundary evals**: `scripts/eval-prompts.mjs` (`npm run eval:prompts`) provides prompt-boundary and fit-assessment checks. Model-backed verification is currently held; `eval-live.yml` remains disabled manually. Neither live evals nor `smoke:api` should run until Sam explicitly releases that hold.
- **Target/company routing** — tailored links now use two optional fields, for example `?company=examplecorp&target=content-ops` (`for` and `role` are accepted aliases). Durable positioning lives under `target`; employer context is selected by the `company` key. An application entry replaces the hero rotation with the applied-for title alone (`heroTitle` or `sourceRole`), held still, while default public artifacts stay employer-neutral under a fixture-derived regression check.
- **Private application presets** — employer application entries left the repository. They live in a private JSON loaded server-side from `ROLE_CONTEXT_PRESETS` or `ROLE_CONTEXT_PRESETS_FILE`, validated and packaged by `scripts/role-context-presets.mjs`. `/api/role-context` serves only the public-safe subset; the prompt delta never leaves the server; an unknown key returns target-only context. The hero shows a visible notice with a one-click neutral view, PostHog strips the query string from `$current_url`, and a hash-based scan fails CI if a tracked file names a pursued employer or applied-for title.
- **Employer-neutral default positioning** — default public surfaces no longer foreground a single employer application. Employer context is available only through an explicit tailored link.
- **Provider-portable public language** — product and public-facing docs now refer to the configured cloud LLM provider while still naming Anthropic where the current implementation boundary matters.
- **Open-repo strategy doc** — `INTENT.md` now records the three-audience ladder: recruiters, hiring managers, and engineering/security/IT/compliance reviewers.
- **Public-surface drift checks** — tests now cover current role-family positioning, employer-neutral default artifacts, model-provider language, repo-vetting artifact discoverability, and the three-audience strategy.
- **Roadmap freshness check** — public-surface tests now confirm delivered target/company routing, provider-portable language, and open-repo strategy are recorded here.
- **Target preset authoring note** — `INTENT.md` now includes a checklist for adding a new `target` or `company` without turning each application into a site rewrite.
- **Operating contract** — `INTENT.md` records the recruiter-shortlist primary outcome, durable-target admission rule, explicit-link requirement for role context, default-positioning change threshold, and the technical-work stop rule.
- **Link-only routing** — referrer-based company detection was removed. Context is chosen only by the link the reader clicked; a job family requires an explicit `target`, and nothing is inferred from a job board or a `company` key alone.
- **Operating method evidence** — the chat system prompt, `EVIDENCE.md`, and the README hiring signal now cite the published governed multi-model development practice at https://sam-rogers.com/facilitator-in-the-machine.
- **Self-updating AI usage figures** — `scripts/fetch-ai-usage.mjs` regenerates `src/data/ai-usage-snapshot.ts` and the index.html no-JS fallback from the published dashboard; `refresh-ai-usage.yml` runs it weekly, gates it with lint, typecheck, tests, and build, and commits only on change. Hand-maintained public text files no longer carry token figures. Still no runtime fetch.
- **Hiring-first blog corpus** — the chat surface carries a top-10 post list tagged by lane (operating method, measurement, ai-education, shipped work) with canonical URLs, plus the AI usage methodology write-up as a cited reference path.
- **Closed-application cleanup** — the Anthropic application context was removed once the req left the board, per the operating contract. Old shared `role=anthropic` links still resolve to the durable `ai-education` target.
- **Local API eval note** — `README.md` now clarifies that Vite serves the frontend only; `vercel dev` or a deployed URL is required for `/api/chat`, `/api/analyze-fit`, `smoke:api`, and `eval:prompts`.

## Keyboard Acceptance
- **Keyboard copy smoke check**: six deterministic keyboard tests cover Tab/Shift-Tab, Enter/Space copying, mobile focus containment, and return focus after Escape or close-button activation. The brief returns focus to the stable navigation menu button when the invoking menu item unmounts. Broader browser/accessibility acceptance remains separate from this deterministic coverage.

## Measurement And Ops
- **Tailored-link visit review** — `page_viewed` began counting on 2026-10-18 with only a `tailored` boolean. After a few weeks, count it by day and flag in PostHog (host `resume.sam-rogers.com`) and compare against submission dates kept in the private job-search workspace. Counts are a floor: blockers and Do Not Track suppress events, and Sam's own visits are included. If tailored visits stay near zero after submissions, the screen happens on the application PDF and site work should yield to resume and channel work.
- **Post-deploy Siteline self-eval** — rerun an agent-readiness scan after deployment and use remaining failures as the next worklist. This keeps machine-readable surfaces aligned with the human resume. Before the next run, reconcile Siteline's availability and ownership given its sunset direction; keep the evidence gate rather than silently waiving it.
- **Automated accessibility eval** — add axe or equivalent once Playwright/Puppeteer is installed. Cover homepage, Interview Decision Brief sidebar, chat modal, mobile menu, and fit form.
- **Visual regression snapshots** — capture mobile, tablet, and desktop states for hero, Interview Decision Brief sidebar, mobile menu, chat modal, and fit assessment.

## Deferred Pending Evidence
- **Ledger rows awaiting a live source** (2026-12-01): a row for the public candidate-screening cookbook, added only once its repository and its page both return 200; the snapsynapse.com testimonials page gets the matching Convatec attribution fix in its own repository.
- **Developer education application preset**: the `developer-education` target is in the repository; the matching company entry goes in the private presets JSON, validated with `npm run presets:validate`, and reaches Production through the `ROLE_CONTEXT_PRESETS` update in the release path. Confirm the tailored link live before relying on it.
- **Forwardable recruiter brief and portable evidence pack** — two sample briefs, a portable evidence pack, a comparison worksheet, and a proposed two-part recruiter study were prepared on 2026-10-15 and await Sam's review. Materials and the full study design live in ignored `private/review-2026-10-15/recruiter-delivery-review/`. No participants, model runs, or implementation are authorized; Study B also needs the model-verification hold released. The samples predate the 2026-10-18 evidence additions and need a refresh first.

## Low-Hanging Fruit
- **Role-context fixture helper** — add a tiny test helper for target/company URL setup so future application presets do not duplicate `window.history.pushState` boilerplate across component tests.

## Distribution Boundary
- **Two-page resume stays upstream** — the tailored application resume points to this common artifact. A generated `/resume.pdf` is not planned because it would reverse that funnel and create a second canonical resume. Browser print remains a best-effort reviewer convenience rather than a distribution artifact.

## Drift Monitoring
- **Prompt eval fixtures** — keep current boundary fixtures for private facts, false credentials, sensitive-material handling, production-engineering boundaries, fit-assessment injection, and role-context routing. Add recruiter- or compliance-specific cases only when real conversations expose a recurring failure mode.
- **Public-surface drift checks** — continue checking that public files stay aligned with current positioning, provider posture, and repo-vetting strategy. This protects what crawlers, agents, and reviewers can recover from the repo.
- **Sunset-aware project claims**: PAICE2, Siteline, and EveryAILaw are moving to sunset, NEAR stays archived, and Turnfile and Virtual Classroom Watch are chosen for archival. Keep historical authorship and shipped work; qualify present-tense operating or functional claims against each project's owning evidence, editing `sam-profile.ts` and regenerating outputs rather than patching generated files. Do not describe an archive or shutdown as done before it is.
- **Analytics-informed content review** — use PostHog interaction counts only to decide which FAQ, CTA, Interview Decision Brief, and fit-assessment surfaces need curation. Do not add invasive tracking.

## Safety And Abuse
- **Per-IP daily cap** — current limits cover burst and hourly use. Add a daily cap if logs show distributed or rotating abuse patterns.
- **Input abuse handling** — currently the app warns users not to submit sensitive material but does not moderate every possible abusive input before sending it to the model. Add a lightweight preflight check only if abuse becomes evident.

## Job Description Review
- **Optional PII detection** — consider detecting emails, phone numbers, and internal URLs in pasted job descriptions. Keep it off by default or clearly secondary so the feature remains a business-context review, not an anonymization or legal-compliance claim.
- **Typed scanner configuration** — externalize phrase lists, allowlists, placeholders, and category metadata from `src/lib/jd-review.ts` into a typed config object. This would make HR-facing rule updates easier without changing scanner logic.
- **Pre-confirm diff summary** — show a short summary before confirmation, such as "3 details replaced, 1 manual edit." Keep it metadata-only and do not persist or send original/reviewed text to analytics.

## Accessibility And Usability Polish
- **Phone-width hero check** — the 2x2 evidence grid (2026-10-18) was verified at 1280px with the brief open, but not visually at phone width, where it should stack one per row. The At a glance strip, Operating fit block, and two-button action row (2026-12-01) are covered by tests but not yet visually checked at any width.
- **Keyboard copy workflow review** — verify the Interview Decision Brief remains efficient for keyboard-only recruiters and hiring managers after real use.

## Not On Roadmap
- **Broad prompt eval expansion without evidence of failure** — the current stage prioritizes workflow and integration evals. Additional live LLM evals should be added only when a concrete boundary risk appears.
- **Show failures directly on the page** — chat is the intended surface for nuanced failure stories. If visitors do not engage the AI, they do not get the full narrative. That is intentional.
- **In-page testimonials** — testimonials would dilute the evidence-first framing.
- **More tracking for attribution** — the resume should not become a marketing funnel with identity resolution, session replay, or cross-site tracking.
