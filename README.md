# Sam Rogers AI Resume

[![Project Status: Active – The project has reached a stable, usable state and is being actively developed.](https://www.repostatus.org/badges/latest/active.svg)](https://www.repostatus.org/#active)

Live artifact: https://resume.sam-rogers.com/

The two-page resume is the application input. It points here for the evidence, role-fit context, and inspectable operating judgment that a static resume cannot carry. This repository is therefore part of the candidacy, not merely source code behind a portfolio page.

## Hiring Signal

- Scaled YouTube certification reach from about 1,000 partners per year to about 10,000 in year one.
- Streamlined Convatec content offerings by 90 percent while improving delivery speed by 40 percent.
- Reached more than 80 percent adoption in 30 days in a 200-person Portugal pilot of Axonify, followed by rollout to four countries. This used the vendor interface's AI/ML controls in 2021, rather than LLMs.
- Built the site itself as a bounded AI product with role-fit analysis, copy-ready hiring briefs, prompt and PII evals, minimal telemetry, and machine-readable evidence.
- Documents and publishes his own governed multi-model AI development practice, including cross-vendor verification and self-instrumentation: https://sam-rogers.com/facilitator-in-the-machine

## Reviewer Map

- Candidate claims and reference paths: [EVIDENCE.md](EVIDENCE.md)
- Security, data flow, and reveal-resistant PII design: [SECURITY.md](SECURITY.md)
- Funnel, audience, and positioning decisions: [INTENT.md](INTENT.md)
- Delivered posture and open work: [ROADMAP.md](ROADMAP.md)

## What This Is For

The site supports the stages after a recruiter or hiring manager receives the two-page resume:

- Recruiter: validate the shortlist decision, copy evidence into an ATS or hiring-manager note, and avoid spending time decoding a nonlinear career.
- Hiring manager: evaluate fit against an actual job description, including gaps, transferability, and interview probes.
- Security, IT, and AI compliance reviewers: inspect the candidate's approach to AI-enabled product design, data minimization, prompt boundaries, evidence discipline, and operational controls.

The product decision behind this repo is simple: if the resume claims AI governance, certification, human-AI collaboration, and responsible adoption experience, the resume itself should demonstrate those habits. The implementation favors narrow surfaces, explicit boundaries, minimal telemetry, and auditable source material over a generic chatbot wrapper.

For the full repo-level audience strategy, see [INTENT.md](INTENT.md).
## Design Decisions
### Human-first, machine-readable second
The homepage is the primary interactive evidence experience for this downstream artifact. It is visual and optimized for human triage after the two-page resume introduces the candidacy. It also includes no-JS fallback content and generated static crawl pages so LLMs, search crawlers, link unfurlers, and agentic tools can still read core facts without executing React.
This is intentional. Recruiters and hiring teams should not need special tooling, but automated systems should also receive bounded, accurate context rather than scraped fragments.
### Copy workflow before novelty
The Interview Decision Brief sidebar exists because recruiters often need to copy short blocks into ATS notes, Slack threads, hiring-manager summaries, and interview packets. It is pinned at desktop widths (1024px and up) where copy-paste workflows are realistic, opens as a bottom-sheet dialog from the header menu on smaller screens, is expanded by default, and is remembered locally.
The sidebar does not include contact or booking actions. Its job is evidence transfer, not conversion. A line under the heading states that Sam wrote the copy blocks and that fit results are AI-generated from the pasted job description, so pasted text is not mistaken for an independent assessment; block wording describes fit and does not instruct the reader. It gives recruiters and hiring managers reusable language while preserving the main resume as the source of context.
Fit-specific interview questions are assembled in the browser from up to three named gaps followed by up to two matched requirements and their evidence. This adds no model call. Expanded blocks show their full text; the height limit applies only when a reader collapses a block. Desktop hiring workflows are the acceptance priority; remaining mobile accessibility work is tracked in ROADMAP.md.
### Honest fit before persuasion
The fit assessment is deliberately framed as an assessment, not a sales funnel. It can return strong, moderate, or weak fit, names gaps, and distinguishes transferable evidence from missing experience.
This matters for compliance and IT review because it shows the AI layer is expected to constrain claims, not maximize candidate appeal.
### Private FAQ disclosure model
The chat system prompt includes a `recruiterFAQ` block in `src/data/sam-profile.ts` that does not appear on the homepage, static crawl pages, `resume.txt`, `llms.txt`, `llms-full.txt`, `agents.json`, or other generated public resume surfaces. Its source is inspectable in this public repository; it is not secret. The intent is that these answers are surfaced by the chat assistant only when a visitor asks a direct question that warrants them.

This block is still sent to a cloud LLM as part of every chat request. The baseline assumption is that anything fed to a cloud-based LLM should be treated as potentially disclosable, not as a private channel. The "ask-on-direct-question" gating is a behavioral instruction, not a transport boundary.

The rule for what belongs in the private FAQ is therefore not "is it currently hidden from the homepage" but "would it be acceptable if it were disclosed." Concrete examples already in the file:
- Regions appear ("On-site available in the SF Bay Area and Salt Lake City"; the public location line says Silicon Slopes). Residential address, ZIP, and precise city do not appear. Precise-address questions route to a direct call, framed as privacy hygiene rather than evasion. This avoids asserting a precise location on a public LLM surface where false precision would be worse than honest deferral.
- Personal phone does not appear. Disclosure cost is higher and the resume already exposes a personal email contact.
- A qualitative target band (head-of-function, senior lead, builder/operator, and in-band role types for analyzer calibration) appears. Specific compensation numbers do not, because financial detail belongs on a human-to-human call rather than in a system prompt.
- altMBA, Capital One, and similar career-shape items appear with explicit "disclose only on direct ask" instructions. Disclosure cost is low, but proactively surfacing them weakens the head-of-function, senior lead, and builder/operator positioning, so the gating is editorial, not protective.

The disclosure rule is enforced mechanically by a PII scan in the test suite. See "Reveal-resistant PII evals" below for how that scan is designed so the eval itself does not become a disclosure surface.

The disclosure check is the threshold for adding anything new to the private FAQ. If an item fails the check, the right channel is a direct conversation with Sam, not the chat surface.

### Reveal-resistant PII evals
The public test suite checks committed content for sensitive shapes and candidate-specific literals without placing the protected values in source or CI output. The attacker model, hash design, reporting behavior, limits, and verification procedure now live in [SECURITY.md](SECURITY.md#reveal-resistant-pii-evals), where security reviewers will look for them.

### User context is useful, but sensitive context is risky
The job-description workflow includes an optional in-browser business-context review before API submission. The scanner is deterministic, runs locally, and flags likely non-public details so the user can replace them with placeholders before sending text for model analysis.
This is risk reduction, not anonymization. The app explicitly warns users not to paste confidential, proprietary, regulated, or unreleased role data. Sensitive roles should be handled by email instead.
### Public positioning and server-only context are separated
Public surfaces avoid proactively marketing previous or overly narrow role positioning. Server-side prompts may still retain context needed to answer user-supplied role descriptions honestly. For example, if a pasted role explicitly asks about an AI officer-style scope, the model can assess transferable evidence and gaps without advertising that as Sam's current offer.
This separation is a governance decision: public metadata should not solicit roles the candidate is not actively positioning for, while the LLM should not become less accurate when the user supplies legitimate context.
### Evidence figures refresh on a schedule, never at runtime
The self-metered AI usage figures come from `src/data/ai-usage-snapshot.ts`, a generated module that `scripts/fetch-ai-usage.mjs` derives from the published dashboard at https://sam-rogers.com/ai-usage/. A weekly workflow regenerates it, runs the full CI gate, and commits only when the figures changed. The site never fetches the dashboard at runtime, and hand-maintained public text files carry no token figures at all, so nothing a reviewer reads can be stale in a way git history cannot explain. Methodology write-up: https://sam-rogers.com/counting-what-i-delegated-to-ai
### Target and company routing
The default public resume is employer-neutral. A tailored application link selects positioning through two optional URL fields:
```txt
?company=examplecorp&target=content-ops
```
`target` owns the positioning wedge and lives in this repository (`ai-education`, `content-ops`, `ai-transformation`, `ai-enablement`, `ai-ecosystems`, `learning-platforms`, `developer-education`, `customer-education` in [src/lib/role-context.ts](src/lib/role-context.ts)). `company` names the employer the link was written for. `for` is accepted as an alias of `company` (it reads naturally in a shared link), and `role` as an alias of `target`, so older shared links keep resolving. Context is chosen only by the link the reader clicked; referrer-based detection has been removed, and a job family is never inferred from a `company` key alone.

Statement of intent: context parameters select positioning for the reader. They are not identifiers. They are not logged by this app and not persisted anywhere. Their values are not sent to analytics: the PostHog client strips the query string from `$current_url` before any event leaves the browser, and the only related signal is the `tailored` boolean on `page_viewed`. When a tailored view is active, the hero shows the notice "Tailored view for {label} reviewers. The company and role this link names are never stored or sent to analytics." with a "View the neutral version" link, so the neutral resume is always one click away.

What the repository carries versus what it does not:
- The mechanism is public: the parser, the target presets, the `/api/role-context` endpoint, the hero notice, the schema, the validator, and the tests.
- The list of employers Sam has applied to is not. Application entries (employer label, applied-for title, optional shorter hero title, requisition id, posting URL, location answer, prompt delta, suggested questions) live in a private JSON that is never committed. The repository holds only a fake fixture at [src/test/fixtures/role-context-presets.json](src/test/fixtures/role-context-presets.json) with two invented companies so the mechanism is tested end to end.

`GET /api/role-context?company=<key>&target=<target>` returns the public-safe role context: the parsed selection, label, target and company labels, hero titles (only the applied-for title when an application matches), status, suggested questions, source role, and location context. The prompt delta, requisition id, and posting URL never reach the browser; the prompt delta is applied only inside `/api/chat`, where it is sent to the cloud LLM. An unknown `company` key returns exactly what a typo returns: target-only context with HTTP 200. So the mechanism is visible while the set of real keys is not enumerable from the endpoint.

The private store is loaded server-side from one of two environment variables, never `VITE_`-prefixed, and never read at build time:
- `ROLE_CONTEXT_PRESETS`: the raw JSON string. Production uses this.
- `ROLE_CONTEXT_PRESETS_FILE`: a path to the JSON, for local development. `private/` is gitignored for that purpose.
When neither is set or the value is empty, the site is simply neutral. A malformed value throws locally and, in production, logs once and serves the neutral site.

Schema version 1 for the private JSON, with keys matching `^[a-z0-9-]{1,40}$`:
```txt
{ "version": 1, "companies": { "<key>": { "label", "applications": { "<targetKey>": { "sourceRole", "heroTitle"?, "reqId"?, "sourceUrl"?, "locationContext"?, "promptDelta", "suggestedQuestions"[] } } } } }
```
`scripts/role-context-presets.mjs` validates and packages that file without importing anything from `src/`. Validation errors name the JSON path of the problem and never echo a value, so a malformed private file cannot leak into a terminal or CI log.

Replace: PRESETS_PATH -> the absolute path of the private presets JSON on this machine

Customize
```sh
npm run presets:validate -- PRESETS_PATH
```
The value of `ROLE_CONTEXT_PRESETS` is the JSON itself, minified to one line, not a path. To set it, copy that line to the clipboard (it never appears on screen), then paste it into the Vercel dashboard under Project Settings, Environment Variables, key `ROLE_CONTEXT_PRESETS`, environment Production only.

Replace: PRESETS_PATH -> the absolute path of the private presets JSON on this machine

Customize
```sh
node scripts/role-context-presets.mjs env PRESETS_PATH | pbcopy
```
To update it later, rerun the same command, edit the variable in the dashboard, and paste over the old value. Do not pipe the output into `vercel env add`: a piped large value was truncated once. For a CLI update, send a complete JSON file body with `vercel api` (PATCH, `--input`); CLAUDE.md records the procedure.

A new production deployment picks up the new value; running functions keep the value they started with, so redeploy after changing it.

Adding a new application therefore means editing the private JSON, validating it, and pushing the environment variable. Only a new durable `target` is a repository change. See INTENT.md's "Target Preset Checklist" and [docs/ROLE_CONTEXT_INTAKE.md](docs/ROLE_CONTEXT_INTAKE.md).

Two tests hold the line. `src/test/public-surfaces.test.ts` asserts that `src/lib/role-context.ts` exports no company preset content and derives neutral-surface checks from the fake fixture. `src/test/pii-scan.test.ts` carries SHA-256 digests of pursued employer labels and applied-for role titles, so CI fails reveal-resistantly if any scanned file names one. The scan covers source, public artifacts, scripts, workflows, and the project docs; see `SCAN_ROOTS` in that file and SECURITY.md.
## What Was Used And Why
- Vite: fast static frontend build with predictable output.
- React: interactive resume surfaces, fit workflow, AI chat, and copy-ready sidebar.
- TypeScript: typed data contracts for profile content, fit results, API handlers, and tests.
- Tailwind CSS 4 through PostCSS: local design system with constrained, inspectable styling. Framework browser minimums are Safari 16.4, Chrome 111, and Firefox 128; see the [upgrade guide](https://tailwindcss.com/docs/upgrade-guide). Local browser checks in this preparation covered Comet, not every supported browser.
- Radix Dialog: accessible modal foundation for the AI chat surface.
- Vercel Functions: small server-side API endpoints for chat and fit analysis.
- Cloud LLM provider API: LLM responses for resume questions and structured job-description fit analysis. The current implementation uses Anthropic Messages API.
- Upstash Redis: optional public-endpoint rate limiting with production fail-closed behavior.
- PostHog: optional cookieless interaction analytics with autocapture disabled.
- Vitest and Testing Library: unit, integration, public-surface, API-handler, and prompt-boundary test coverage.
- Lovable: initial scaffold. The first three commits in `git log` (`b331aa1` through `9626070`, dated 2026-01-14) were generated by the Lovable/gpt-engineer bot and are the same commits published in the public repository https://github.com/komodo170845/sample-ai-resume, which Sam Rogers does not own and which carries no license. This repository is not a GitHub fork of it and has not synced with it since that point. Every commit after `9626070` is the substantive build, including the API layer, prompt boundaries, evals, and every governance surface described in this README. On 2026-11-09 the components that still carried scaffold structure and copy (`ExperienceCard`, `Experience`, `Header`, `Footer`, and the rendering in `AIChat` and `FitAssessment`) were rewritten, scaffold-authored sentences were replaced, three scaffold-authored system-prompt lines were reworded, and an unused template fit-assessment stub was deleted. What still traces to those commits in `git blame` is generic boilerplate: import and state-hook lines, component wrappers in `Hero.tsx` and `src/pages/Index.tsx`, the fade and slide animation utilities in `src/index.css`, and the semantic color and font token names in `tailwind.config.ts`.
The stack is intentionally ordinary. The point is not to hide behind an exotic architecture. The point is to make the AI-enabled parts easy to inspect, constrain, test, and replace.
## Architecture
The app has four main surfaces:
- Human resume: React-rendered homepage with hero, evidence, work history, fit assessment, booking/contact path, and AI chat.
- Interview Decision Brief: desktop sidebar (bottom-sheet dialog on smaller screens) with recruiter and hiring-manager copy blocks, locally remembered state, and fit-result-aware updates.
- API layer: `/api/chat` and `/api/analyze-fit`, both using the configured cloud LLM provider, rate limits, no-store responses, prompt boundaries, and `/api/limits` discovery. `/api/role-context` is a read-only lookup that returns the public-safe part of a tailored application context.
- Machine-readable artifacts: static crawl pages and public text/JSON resources for agents, LLMs, search systems, and scanners.
Profile content is centralized in `src/data/sam-profile.ts` so the interactive app, static crawl pages, AI prompts, and machine-readable files stay aligned.
## Trust And Agent Interaction Standards
This resume site intentionally conforms to two public standards that Sam Rogers authored and maintains:
- [Graceful Boundaries](https://gracefulboundaries.dev/) Level 2 for public API limit communication.
- [GuideCheck](https://guidecheck.org/) Level 3 for the human-verifiable assistant guide.
This is not a claim that the resume is an enterprise compliance system. It is a design decision for inspectability. If recruiters, hiring managers, security reviewers, IT teams, AI compliance reviewers, or their agents interact with a public AI-enabled resume, they should be able to inspect the operational limits and the assistant-facing trust boundary.
Graceful Boundaries is implemented across the public API surface:
- `/api/chat`
- `/api/analyze-fit`
- `/api/limits`
- `/api/role-context`
Non-success API responses include `error`, `detail`, and `why`. HTTP 429 responses also include `limit` and `retryAfterSeconds`. `/api/limits` provides machine-readable discovery for enforced limits and production fail-closed behavior.
GuideCheck is implemented through `/.well-known/assistant-guide.txt`. The guide is ASCII-only, compact, and written for human verification before agent execution. It defines scope, trust boundaries, approval gates, prohibited behavior, evidence rules, sensitive job-description handling, API usage, and explicit action blocks for candidate-fit review workflows.
## Validated Lighthouse Baseline
Latest recorded local production-preview validation: 2026-05-30, Lighthouse 13.3.0, against generated production assets at `http://127.0.0.1:4175/`. Re-run after material frontend, asset, CSP, routing, or analytics changes; this dated result is evidence of the recorded build, not a claim about the current deployment.
Scores:
- Performance: 100
- Accessibility: 100
- Best Practices: 100
- SEO: 100
- Agentic Browsing: 100
Validation command:
```sh
npx -y lighthouse http://127.0.0.1:4175/ --output=json --output-path=/tmp/resume-lighthouse-lazy-fonts.json --chrome-flags="--headless --no-sandbox" --quiet
```
This is a lab validation of the built site, not a guarantee of every visitor's runtime conditions. The implementation choices behind the score include local system fonts, responsive WebP portrait assets, stricter CSP, lazy-loaded chat and fit-assessment surfaces, generated static crawl pages, and metadata validation.
## Print / PDF Handoff
The tailored two-page resume is upstream of this artifact and remains the application document. Browser print is a best-effort convenience for reviewers, not the canonical resume or a distribution format this repository generates. Its stylesheet removes interactive-only surfaces and prints important link destinations for auditability.
## Data Flow
For normal page viewing:
- Static assets are served from the site.
- Optional PostHog events may record metadata-only interactions if configured.
- No account, login, cookie banner, or user profile is required.
For AI chat:
- The user's chat message is sent to `/api/chat`.
- The API builds a bounded system prompt from public resume data and server-side role-context rules.
- The message is sent to the configured cloud LLM provider. The current production provider is Anthropic.
- The app does not intentionally store chat messages.
For fit assessment:
- The user pastes a job description.
- The browser can run a local deterministic review for business-sensitive terms.
- Only the current reviewed textarea content is sent to `/api/analyze-fit`.
- The API asks the configured cloud LLM provider for structured JSON with verdict, matches, gaps, transferability, and recommendation. The current production provider is Anthropic.
- The result updates both the fit panel and Interview Decision Brief sidebar.
- Editing the JD after analysis clears the tailored sidebar state so stale fit guidance is not reused.
## Privacy And Telemetry
PostHog is used only for minimal monitoring of whether visitors open the resume and use its interactive surfaces. The intent is lightweight interaction telemetry, not behavioral surveillance.
The implementation must remain cookieless and should not require a cookie banner or additional tracking disclosure. Keep these constraints:
- `cookieless_mode: "always"`
- `autocapture: false`
- PostHog's automatic pageview and pageleave capture disabled; a single explicit `page_viewed` event per route replaces it
- session recording disabled
- no `identify()` calls
- no user text, job-description text, chat content, email addresses, names, or other user-supplied content in event properties
- `respect_dnt: true`
- a visitor kill switch: `?analytics=off` stops all events from that browser until `?analytics=on`
`page_viewed` carries one custom property, `tailored` (true when the URL held a recognized target or a well-formed company selector), plus PostHog's path-only URL properties. It never carries the company key, the target key, or the applied-for title, so it shows whether tailored links are being opened, not which employer opened one. Referrers are reduced to their origin, because a job-board or ATS path often names the employer.

Two functions enforce this, deliberately separate. `sanitizeAnalyticsProperties` allowlists the properties this app passes to `track()`. The SDK's `before_send` hook, `stripOutgoingEventUrls`, only rewrites URL-shaped values and never removes a key, because posthog-js stores its own transport fields (`token`, `distinct_id`) in properties without a `$` prefix. From 2026-10-18 to 2026-12-09 the allowlist ran as the SDK hook, stripped both, and PostHog rejected every event with 401. `src/lib/analytics.contract.test.ts` drives the real posthog-js from the lockfile with the production init options and asserts the outgoing request carries the token, the cookieless distinct id, and no query string.

Current explicit events cover page views, chat opens, chat message send/response outcomes, fit-assessment starts/completions/failures, job-description review panel opened/skipped/completed, booking clicks, email clicks, footer link clicks, section navigation clicks, experience-context toggles, AI usage dashboard clicks, and Interview Decision Brief copy actions.
Chat and fit-assessment text-size events use character-length buckets, not exact lengths. Job-description review events carry only a flag count, a character-length bucket, and an edited boolean. Interview Decision Brief copy events carry only metadata such as block id, mode, and fit verdict. They never include copied text, scanned text, flagged terms, placeholders, JD content, or any company, client, employee, or project names.
## Security And Compliance Posture
This is a public resume site, not an enterprise system. The security posture is therefore scoped to public web endpoints, user-submitted text risk, model-boundary risk, and claim integrity.
Controls include:
- CSP, `nosniff`, referrer policy, permissions policy, and frame-ancestor restrictions in `vercel.json`.
- `Cache-Control: no-store` on API responses.
- API rate limiting: burst and sustained per-client windows on chat, a sustained per-client window on fit analysis, an all-clients hourly ceiling on each AI endpoint that caps total spend across every address, and a per-client window on the role-context lookup.
- Production fail-closed behavior when rate limiting is not configured.
- Structured fit-analysis schema with bounded verdict values.
- Prompt-boundary tests for private information, false credentials, sensitive job material, production-infrastructure overclaiming, role-positioning drift, and JD prompt injection.
- PII / compensation exposure scan in the test suite ([src/test/pii-scan.test.ts](src/test/pii-scan.test.ts)). Runs in CI. Designed so the eval itself does not leak the values it protects, full architecture documented under "Reveal-resistant PII evals" in Design Decisions above.
- Public evidence ledger for claims that need more context than a resume page can carry.
- Responsible disclosure path in `SECURITY.md`.
Important limits:
- The business-context review is not anonymization.
- The app is not a compliance certification system.
- User-submitted text is sent to the configured cloud LLM provider when chat or fit assessment is used. The current production provider is Anthropic.
- Visitors should not paste confidential, proprietary, regulated, or unreleased role data.
## Evidence Discipline
The resume makes claims about certification scale, learning systems, AI adoption, compliance systems, PAICE, AI Posture, and governance-oriented work. Claims that need more context than a public page can carry are mapped in [EVIDENCE.md](EVIDENCE.md).
The intent is bounded substantiation. This repo should show enough evidence structure to support vetting without dumping client material, private employer records, or sensitive artifacts into a public repository.
The public [Jev cookbook](https://github.com/snapsynapse/screening-candidates-jev-cookbook) is available to chat, fit analysis, and the Interview Decision Brief as a technical teaching and evaluation example. Its saved answers replay offline without an API key. [EVIDENCE.md](EVIDENCE.md#jev-cookbook) owns the claim boundaries; its separate self-review row describes one saved posting and evidence packet, not a general fit score or independently verified qualifications.
## Machine-Readable Routes
The homepage includes meaningful no-JS fallback HTML inside `index.html`, so agents that fetch raw HTML can read a profile summary, experience summary, contact paths, and links to dedicated crawl pages before React hydrates.
Dedicated public routes are generated after `vite build` by [scripts/generate-static-html.mjs](scripts/generate-static-html.mjs):
- `/about/`
- `/experience/`
- `/fit-assessment/`
- `/portfolio/`
- `/contact/`
These pages are primarily for LLMs, SEO crawlers, link unfurlers, Siteline-style scanners, and agents that do not execute JavaScript reliably. Humans may visit them, so they intentionally share the homepage's look and feel, but they are not meant to replace the interactive homepage.
Machine-readable resources in `public/` include:
- `/llms.txt`
- `/llms-full.txt`
- `/agents.json`
- `/api-manifest.json`
- `/.well-known/assistant-guide.txt`
- `/resume.txt`
- `/changelog.txt`
- `/sitemap.xml`
- `/.well-known/security.txt`
Generated files live in `dist/` after `npm run build` and are not committed. Test them with:
```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```
Then visit `http://127.0.0.1:4173/about/` or the other generated routes.
## Local Setup
```sh
npm install
cp .env.example .env.local
npm run dev
```
The Vite dev server runs on port 8080 by default. Use `vercel dev` when testing `/api/chat` or `/api/analyze-fit` locally.
## Environment
Required:
```sh
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-opus-4-8
```
`ANTHROPIC_MODEL` is optional locally and defaults to `claude-opus-4-8`, but it should be set explicitly in production so model changes are reviewable.
Optional rate limiting:
```sh
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```
Without Upstash, the API routes run locally but skip rate limiting. In production, missing Upstash configuration fails closed with HTTP 503 on the AI-backed endpoints so they do not run without cost controls. The zero-cost `/api/role-context` lookup fails open. Limit values live in `api/limit-specs.ts`; `/api/limits` and `public/api-manifest.json` publish the same values and the build checks the manifest against them.
Optional employer application presets (server-side only, never `VITE_`-prefixed):
```sh
ROLE_CONTEXT_PRESETS=
ROLE_CONTEXT_PRESETS_FILE=
```
Leave both empty for a neutral site. See "Target and company routing" for the schema, the validator, and the Vercel CLI commands.
Optional cookieless analytics:
```sh
VITE_POSTHOG_KEY=
VITE_POSTHOG_HOST=https://us.i.posthog.com
```
Vite embeds `VITE_` variables at build time. A deployed build will not capture analytics unless `VITE_POSTHOG_KEY` is present in the deployment environment before the build runs.
Any visitor can turn analytics off for their browser by opening the site with `?analytics=off`, and back on with `?analytics=on`. The choice is one `localStorage` key (`analyticsOff`) written only on that request; it holds no identifier and is never transmitted. While it is set, the PostHog SDK is not loaded and no event is sent. It exists because posthog-js ignores `opt_out_capturing()` in cookieless mode, so it is also how Sam keeps his own test visits out of the counts. PostHog itself stores nothing in the browser in this mode. There is no same-origin proxy for PostHog: a visitor's blocker is respected, and counts are a floor.

To debug a configured build in-browser, append `?analytics_debug=1` and watch the console/network panel for PostHog requests to the configured host. The CSP permits PostHog ingestion at `https://us.i.posthog.com` and remote project configuration at `https://us-assets.i.posthog.com`; the bundled SDK uses the no-external entrypoint so it does not inject third-party scripts. Local builds also warn in the console when `VITE_POSTHOG_KEY` is missing.
## Scripts
- `npm run dev`: start local Vite server
- `npm run build`: production build, then generate static crawl pages and validate metadata
- `npm run preview`: preview production build
- `npm run lint`: ESLint
- `npm run typecheck`: TypeScript check, including Vercel API handlers
- `npm run validate:metadata`: verify generated crawl pages, structured data, sitemap, and machine-readable files
- `npm run eval:ats-artifact`: fail closed if the published plain-text resume loses its identity/contact fields, reading order, experience structure, target-lane signals, or completeness
- `npm run test`: Vitest test suite, including mocked API success paths for chat streaming, structured fit analysis, Interview Decision Brief behavior, and JD state clearing
- `npm audit --audit-level=high`: dependency advisory check enforced in CI
- `npm run eval:prompts`: live prompt-boundary checks for configured deployments; set `EVAL_BASE_URL` to a Vercel/dev URL with `ANTHROPIC_API_KEY`
- `npm run smoke:api`: live liveness and response-shape checks for `/api/chat` and `/api/analyze-fit`, plus a GET-only telemetry wiring check (the deployed bundle embeds a PostHog project token and the CSP allows both PostHog hosts; no event is sent); set `EVAL_BASE_URL` as above. Both skip cleanly when no endpoint is reachable.
- `npm run presets:validate -- PRESETS_PATH`: schema-check the private role-context presets JSON at that path; errors name the JSON path, never the value
- `npm run presets:env -- PRESETS_PATH`: print that file as minified JSON on stdout, for the dashboard or a `vercel api` file body
- `npm run eval:audit`: offline audit-regression checks (also part of the full test suite)
- `npm run eval:recruiter`: live recruiter-scenario evals; model-backed and currently held
- `npm run refresh:ai-usage`: regenerate the AI usage snapshot from the published dashboard (network; run weekly by a workflow)
The `.github/workflows/eval-live.yml` workflow is configured to run `smoke:api` and `eval:prompts` against each successful Vercel production deployment. It has been disabled manually since the 2026-10-14 delivery while model-backed verification is held. When enabled, it triggers on the `deployment_status` event the Vercel GitHub integration emits. Preview deployments are skipped because Vercel Deployment Protection answers their requests with 401, leaving the API unreachable without a bypass secret.
Local note: `npm run dev` starts Vite and serves the frontend only. Use `vercel dev` or a deployed URL for `/api/chat`, `/api/analyze-fit`, `npm run smoke:api`, and `npm run eval:prompts`.
## Deployment
This repo is configured for Vercel. `vercel.json` rewrites API routes to `/api/:path*`; generated static route files serve the public crawl pages, and unknown paths retain Vercel's real 404 response instead of falling back to the SPA entrypoint. Security headers are declared there so reviewers can inspect the deployed posture from source.

A push to `main` deploys Production through the Vercel Git integration before CI runs. Releases therefore go through a `release/*` pull request; once CI passes, the pull request is merged into `main`.

Before delivery review, assess the local candidate for https://resume.sam-rogers.com/ with Siteline. Retain the timestamp, scanner and rubric versions, grade, score, findings, and commit; for a persisted API result, also retain its result ID and confirmed storage location. Reconcile each finding against source and intended behavior; do not add irrelevant surfaces merely to improve a grade. A local candidate-engine diagnostic is not a persisted Siteline API result or live acceptance. After an authorized deployment, verify the deployed bytes and scan the live canonical site before recording acceptance.
## Review Pointers
- [SECURITY.md](SECURITY.md): endpoint threat model, disclosure path, and hardening notes.
- [EVIDENCE.md](EVIDENCE.md): claim ledger behind the resume.
- [scripts/eval-prompts.mjs](scripts/eval-prompts.mjs): live prompt-boundary evals.
- [scripts/smoke-api.mjs](scripts/smoke-api.mjs): live API liveness and response-shape smoke test.
- [src/components/DecisionBriefSidebar.tsx](src/components/DecisionBriefSidebar.tsx): Interview Decision Brief copy workflow for recruiter and hiring-manager handoff.
- [src/components/FitAssessment.tsx](src/components/FitAssessment.tsx): job-description assessment workflow.
- [src/components/JDReviewPanel.tsx](src/components/JDReviewPanel.tsx): local business-context review before fit analysis.

### Recruiter assessment checks

Chat and structured fit assessment share `api/recruiter-guidance.ts`: evaluate responsibilities against evidence, distinguish unknowns from gaps, and leave willingness and employment terms to Sam. The guidance preserves documented production-engineering and management-scale limits. It does not aim to make every fit verdict positive.

`npm test` verifies that both endpoint requests carry the guidance, that outdated company-shutdown and availability promises are absent, and that the historical ATD statement stays past tense. These deterministic checks inspect assembled prompts; they do not prove model compliance.

`npm run eval:recruiter` exercises synthetic recruiter scenarios against an explicitly selected running API through `EVAL_BASE_URL`. It makes model-backed requests and consumes that endpoint's quota. The cases cover hands-on contribution, real infrastructure requirements, and company/availability questions. The output checks are limited heuristics, not hiring predictions or comprehensive semantic evaluation. An unavailable endpoint is inconclusive rather than a successful skipped run. Do not interpret these evals as evidence that changing the site increases interview conversion.

Real applications, employer presets, recruiter observations, and conversion outcomes remain outside this public repository. The public scenarios are fictional and are available for reviewers to inspect and reproduce.
