# Intent

Project status: Active (repostatus.org), as of 2026-12-10.

This repository is the source for https://resume.sam-rogers.com/. It stays open because the repo is part of the resume, not merely the build artifact behind it.

## Funnel Position

The two-page paper resume is the application input and points to this shared artifact. This site is not intended to replace that document or repeat every recruiter-standard field it already carries. It provides the downstream evidence, role-fit context, and inspectable operating judgment that a static resume cannot.

Because the artifact supports multiple active applications, the default hero keeps several forward-looking role lanes in rotation while a stable positioning promise and compact evidence remain constant. Target and company parameters can narrow the context for tailored application links without creating separate deployments.

The Interview Decision Brief opens by default on desktop because observed use favors immediate copy-ready evidence. Mobile remains supported, but desktop and tablet hiring workflows are the primary optimization target for this downstream artifact.

## Operating Contract

- Primary outcome: convince a recruiter to shortlist Sam for a hiring-manager conversation. The intended 30-second conclusion is that the title history is nonstandard but the evidence is specific enough that rejecting before that conversation would be a mistake. Novelty is never a success criterion.
- Durable-target admission: a new `target` is admitted only when it names a recurring operating pattern materially different from existing lanes, has at least three independently supportable proof points, and is likely to recur across employers. Company-specific variation belongs in an application entry.
- Active and parked targets (2026-12-01): applications concentrate in customer education, AI education, and AI enablement (with AI transformation). `customer-education` was admitted on 2026-12-01 for the largest submission family. `content-ops`, `ai-ecosystems`, and `developer-education` are parked: they keep routing so live links never break, but new application entries should prefer an active target. A parked target is retired only after no live application entry uses it.
- Role-specific context requires an explicit `target` link. Context is selected only by the link the reader clicked; nothing is inferred from a referrer, and a `company` key alone never infers a job family.
- Employer application entries never live in this repository. They live in a private JSON loaded server-side; the repository carries the mechanism, the durable targets, and a fake fixture. A public-surface test and a hash-based scan enforce this.
- Default positioning changes only after repeated external evidence, such as two or more serious interview processes or recurring recruiter feedback pointing to one operating pattern. On 2026-12-01 Sam changed it on that basis: six months of applications concentrated in customer education and AI enablement, so the default hero holds one title, "Head of Customer Education & AI Enablement", instead of rotating five.
- Technical-work stop rule: further public-repo work must improve recruiter or hiring-manager evidence transfer, resolve a real reviewer objection, prove a concrete claim a recruiter should rely on, or reduce a live public-risk exposure. Accessibility and keyboard usability qualify. New abstract governance machinery does not without a demonstrated need.
- Application-to-interview outcome tracking lives in a private workspace, never in this repository.
- Assistant recommendations assess role requirements against evidence. Preferred lanes are strengths, not a title whitelist. Preserve relevant capability limits without manufacturing gaps; willingness and employment terms remain Sam's decision. Snap Synapse remains operational and PAICE.work PBC is winding down in December 2026; the assistant makes no promises about Snap Synapse's future disposition.

## Audience Ladder

The artifact serves three hiring-stage audiences.

1. Recruiters after initial resume review
   - Primary surface: public web page reached from the two-page resume.
   - Job to be done: validate the shortlist decision and transfer concise evidence into the hiring workflow.
   - Supporting features: concise hero positioning, evidence-forward experience cards, target-lane clarity, and copy-ready Interview Decision Brief blocks for ATS notes, recruiter handoff, and hiring-manager summaries.

2. Hiring managers in the middle of the funnel
   - Primary surfaces: role-fit assessment, AI chat, target/company role context, and machine-readable files.
   - Job to be done: shape a better conversation around an actual role, including where the match is strong, where the gaps are real, and what evidence should be probed in a first call.
   - Supporting features: honest strong/moderate/weak fit analysis, reusable interview probes, role-context routing with optional `target` and `company` parameters, and bounded answers grounded in the resume corpus.

3. Engineering, security, IT, compliance, and secondary-interview reviewers
   - Primary surface: this public repository.
   - Job to be done: vet how the resume works, what it sends to third parties, what it does not store, what claims are bounded by evidence, and whether the implementation reflects the judgment claimed by the resume.
   - Supporting artifacts: `README.md`, `SECURITY.md`, `EVIDENCE.md`, `ROADMAP.md`, `api-manifest.json`, `assistant-guide.txt`, tests, prompt evals, metadata validation, rate-limit discovery, and source code.

## Product Principle

The resume should be legible before it is persuasive. Every layer should make the next conversation easier:

- The web page earns the first screen.
- The interactive tools improve the hiring conversation.
- The open repo lets technical and governance reviewers inspect the operating judgment behind the artifact.

## Provider Posture

The resume is model-provider portable in intent, even when a specific provider is used in production. Public product language should say "cloud LLM provider" or "model provider" unless the exact implementation boundary matters. Security, privacy, API, and dependency documentation should name the current provider truthfully.

Provider neutrality is not concealment. It is an architecture and positioning choice: the artifact should demonstrate portable, inspectable AI-enabled workflow design rather than allegiance to one lab.

## Maintenance Rule

New target roles should usually be data additions, not site rewrites. Use target presets and public-surface tests to keep default positioning employer-neutral while allowing tailored application links such as:

```txt
?company=examplecorp&target=content-ops
```

The `company` key names the employer the link was written for; its application entry lives in the private presets JSON, not in this repository. Context parameters select positioning for the reader. They are not identifiers, not logged, and not persisted; their values are never sent to analytics (only a `tailored` boolean on `page_viewed` is), and the neutral view is one click away from the hero notice.

If changing a claim, update the smallest durable source that owns it and keep `EVIDENCE.md`, public text artifacts, tests, and generated metadata aligned.

## Target Preset Checklist

When adding a new application context:

- Reuse an existing `target` if the durable job family is already represented. Only a new `target` is a repository change (`src/lib/role-context.ts`, `src/data/sam-profile.ts`, and the mirrored `TARGET_KEYS` in `scripts/role-context-presets.mjs`).
- Add a new `target` only when the positioning wedge should survive beyond one employer.
- Write the application entry (label, applied-for title, optional shorter `heroTitle` shown alone in the hero, requisition id, posting URL, public-safe location answer, prompt delta, suggested questions) to the private presets JSON outside the repository, keyed by a `company` key (`for` alias) matching `^[a-z0-9-]{1,40}$`.
- Validate it with `npm run presets:validate -- PRESETS_PATH`, then push it to Vercel with the commands in README "Target and company routing". Never commit it, never paste it into a tracked file, and never put it in a `VITE_` variable.
- Keep the default public resume employer-neutral unless Sam explicitly changes the active positioning.
- Update or add public-surface tests before manually editing generated text artifacts. Employer-specific prompt evals live outside the repository too, supplied to `scripts/eval-prompts.mjs` through `EVAL_ROLE_CONTEXT_CASES`.
- Evidence interview: before adding a target that changes claims, gaps, disclosure, or location, run `docs/ROLE_CONTEXT_INTAKE.md` privately.

## Exceptions to Repo Standards

- `.claude/launch.json` stays tracked (recorded 2026-12-18). The portfolio `.gitignore` baseline ignores `.claude/`; this repo ignores only `.claude/settings.local.json`. The file holds one dev-server launch entry (`npm run dev`, port 8080) that agent preview tooling reads, and carries no secrets or machine-specific paths.
