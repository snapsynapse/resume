// Sam Rogers profile data
// Canonical corpus lives in LocalBrain _Inbox/resume/ — keep this file in sync with that material.

import { aiUsageSnapshot } from "./ai-usage-snapshot.ts";

const jevCookbook = {
  title: "Screening candidates against a job posting",
  format: "Jev cookbook with a runnable offline replay",
  url: "https://github.com/snapsynapse/screening-candidates-jev-cookbook",
  pitch:
    "Built a runnable teaching example in which Jev answers narrow questions about claims and passages, while code handles attribution, dates, weights, and routing. Tested on four blind evaluation sets and two outside red-team passes. Saved answers replay without an API key. Evidence coverage is not an ability score, and the workflow leaves hiring decisions to a reviewer.",
  interviewProbe:
    "Which screening failure did the Jev cookbook's red-team review uncover, what did you change, and what does the saved replay establish or leave unverified?",
};

export const samProfile = {
  name: "Sam Rogers",
  title: "AI-Enabled Content Systems Operator",
  // The one title the default hero shows, held still. Target links rotate their own titles;
  // rotatingTitles below stays the employer-neutral list of target lanes for crawl surfaces.
  heroTitle: "Head of Customer Education & AI Enablement",
  // Rotated in the Hero. Forward-pointing roles only — the roles Sam wants,
  // not the ones he already holds (those are listed in Experience below).
  // First item renders pre-hydration, so put the strongest standalone target there.
  rotatingTitles: [
    "AI-Enabled Content Systems Operator",
    "Director, AI Education & Enablement",
    "Head of Content & Curriculum Operations",
    "Customer Education & Certification Manager",
    "Certification & Assessment Program Manager",
  ],
  subtitle:
    "I build AI-enabled education, certification, assessment, and content systems that turn complex products into measurable human capability.",
  heroEvidence: [
    {
      metric: "10x reach",
      detail: "YouTube certification, from ~1K to ~10K partners in year one",
    },
    {
      metric: "90% simpler · 40% faster",
      detail: "Convatec content portfolio and delivery",
    },
    {
      metric: "80% adoption in 30 days",
      detail: "200-person Portugal pilot, later four-country rollout",
    },
    {
      metric: "Shipped open AI tooling",
      detail: "Harnessie, Skill Provenance, and GuideCheck, with public code",
      href: "https://github.com/snapsynapse",
    },
  ],
  // Years by function and management scale, from dated anchors only (see EVIDENCE.md).
  // Project-team scale is always labeled as project teams, never as reporting headcount.
  atAGlance: [
    { value: "25 years", detail: "Curriculum, certification, media, and learning systems" },
    { value: "Nearly 3 years", detail: "In-house global learning technology at Convatec" },
    { value: "Since 2021", detail: "AI/ML platform administration" },
    { value: "Since 2023", detail: "Building with LLMs" },
    { value: "2 direct reports", detail: "Hired and managed at Convatec, nearly three years" },
    { value: "Up to about 14", detail: "Largest project team led, not reporting headcount" },
  ],
  location: "Remote or hybrid preferred · Onsite available in SF Bay Area and Silicon Slopes",
  status:
    "Focused on roles where content operations, AI education, workflow quality, and measurement become durable operating systems.",

  links: {
    site: "https://sam-rogers.com/",
    paice: "https://paice.foundation/",
    github: "https://github.com/snapsynapse",
    linkedin: "https://linkedin.com/in/samrogers",
    email: "hire@sam-rogers.com",
  },

  experience: [
    {
      company: "Snap Synapse LLC",
      role: "Principal Consultant",
      period: "2004-Present",
      highlights: [
        "Built and led the first YouTube Certified Online Training Program at Google (2013–2014). Co-produced 90 videos in 8 weeks, replacing a classroom program that certified ~1,000 partners/year. The online program reached ~10,000 in year one — 10x scale at lower marginal cost. Owned scripting, direction, production, post-production, certification exam, and LMS standup, and developed the program's global digital rights management track and its YouTube Analytics track. The assessment-first sequencing (design the test, then work backward through curriculum, production, and LMS) is the same operating pattern he later used to build PAICE.work's behavioral simulator and the AI Posture maturity framework. The credential is dated, and the playbook still holds.",
        "Managed National 4-H Council learning and content-production work across dozens of university partners, coordinating SMEs, curriculum/content contributors, designers, developers, media vendors, and delivery stakeholders through a shared production system.",
        "Live facilitation: train-the-trainer work for ATD, Training Magazine, and the eLearning Guild, workshops for audiences of hundreds, and a November 2026 AI in Legal Practice session for a Salt Lake City law firm, with a Utah Bar Association version invited.",
        "Built technical enablement, certification, and learning systems for Google/YouTube, National 4-H Council, StrongLoop, Deloitte, Robert Half / Protiviti, and Sunrun.",
        "Built cross-format learning systems across written curriculum, video, certification exams, LMS delivery, workshops, and technical enablement content.",
        "Created initial technical training programs for StrongLoop supporting developer platform adoption.",
        "Delivered technical training for clients including Silicon Valley Bank, ADP, AAA, StrongLoop, and Robert Half / Protiviti, much of it compliance-driven work in financial settings, using virtual instructor-led delivery and virtual lab environments. Trained and briefed executives at AAA and ADP.",
        "Owned or advised on the learning-platform strategy in every LMS implementation he has worked on, with clients including Del Monte Foods, Interthinx (a self-hosted Moodle LMS behind the client's firewall), YouTube, and Sunrun.",
        "Took ADP from Cornerstone OnDemand to Litmos in an LMS migration several years ago, and informally advised on ADP's overall learning-platform strategy during and after that contract, with no contracted advisory role.",
        "Often advises clients not to buy anything new. For each LMS implementation he has done, he advised two other clients to re-implement the system they already had rather than switch, and made the same call at Convatec.",
        "Serves as a learning-technology advisor to consulting clients: works with client Procurement on contract terms, negotiates directly with vendors, and is often brought in as a neutral third party to repair a broken client-vendor relationship.",
        "Advised learning-technology vendors on products and ecosystem strategy. Paid work: consultation for Udutu and eTrain Center on gamification, integrations, and ecosystem design, and speaking at Go1 events. Unpaid relationships, not clients: top community contributor to Cornerstone OnDemand (recognized with an award, often in beta and test groups for product launches), a speaker at Litmos events and co-host of a podcast Litmos sponsored, and a speaker at events eLearning Brothers sponsored.",
        "Built end-user training on enterprise systems: Salesforce for Robert Half, Workday for AAA NCNU, and ServiceNow for Sunrun. This is training design and delivery, not administration or implementation of those systems.",
        "Hired by RunBuggy in June 2020 to build out its customer-facing knowledge base: implemented and administered the Zendesk help center and its role-based structure, which is still RunBuggy's support site, and designed and delivered training. The current articles date from 2023 onward and are not Sam's work.",
        "Wrote technical documentation for clients over more than three years in total, including StrongLoop, RunBuggy, YouTube (documentation for the YouTube API), Sunrun, and AAA NCNU, plus small projects and online events for the Society for Technical Communication's documentation community.",
        "Code-facing client work: WordPress sites and tools for several clients over many years, in HTML, CSS, JavaScript, and a large share of PHP; about six months of YouTube API and advanced data analytics work; and, around 2020, about a year for Energy Utility Group on its website migration, API and JSON infrastructure, and a partner-facing price comparison tool for green-energy plans in Texas's deregulated market.",
        "Has written code and documentation in his own repositories since October 2025, starting with substack2md; the public ones are at https://github.com/snapsynapse.",
        "Other client work: eLearning development for Deloitte; eLearning development, LMS administration, and learning technology consulting for John Muir Health; troubleshooting and business development for CaptionSync; and articles for JCA Solutions (later acquired by Rustici Software).",
        "Most conference work for ATD, Training Magazine, the eLearning Guild, and similar associations has been train-the-trainer. Facilitates workshops for audiences of hundreds, and thousands on occasion. Supported Bob Pike's international training delivery, working with Bob Pike directly after he sold his company.",
        "End-to-end video production at scale: pre-production through studio direction (including directing nervous SMEs on camera at Google HQ) through post-production through distribution and digital rights management. Produced and co-hosted a daily livestream show for years.",
        "Frequently operates as translator between engineering, operations, legal, sales, support, and external communities during technical platform launches and organizational change initiatives. In Sam's words: \"I dive in the deep end of the pool with the technical folks, and translate to everyone else.\"",
        "Published frameworks: SNAP Methodology, Engineering Trust series, Signals & Subtractions (weekly field notes on AI adoption and L&D transformation).",
        "Shipped Harnessie, a brain-agnostic multi-agent harness with schema-validated model catalogs, provider and endpoint configuration, routing, fallbacks, budgets, sandboxing, approval gates, ownership controls, verification, and a tamper-evident audit trail. Walkthrough video: https://youtu.be/lszIRRHjSpI.",
        "Presented AI in Legal Practice, a November 2026 lunch-and-learn for the whole office of an established Salt Lake City law firm (attorneys, paralegals, and IT), built around four checks for any AI answer: open it, read it, date it, own it. Every demo run is logged in a public testing record at https://snapsynapse.com/legal-ai/. The host invited a version for the Utah Bar Association. This was a Snap Synapse session, not law-firm employment.",
        "Co-authored the public 2023 Chat Souffle LLM learning workflow; contributed workflow logic, raw-data reporting and analysis, and evidence-led refinement without repository access or direct code commits.",
      ],
      aiContext: {
        situation:
          "Google needed a credentialing apparatus for YouTube partners and creators at scale. They had platform expertise. They did not have the production muscle, assessment design, and LMS plumbing to turn it into something a third party could earn and a fourth party could trust.",
        approach:
          "Most people building this start with content, then retrofit assessment and infrastructure later. That sequencing fails because the assessment determines what the content has to teach, and the LMS determines what kinds of assessment are even possible. I started with assessment design and worked backward through curriculum, then production, then LMS.",
        technicalWork:
          "Led the build from scripts through post-production through certification exam through LMS. Held the seams between content people, assessment people, and LMS people — the place where each function usually disagrees about whose constraint binds. As Sam puts it: 'I didn't just take the test; I made the test.'",
        lessonsLearned:
          "Certification programs fail at the seams between functions, not at the work each function does. The job of the lead is to make the seams legible, not to do anyone else's job better than they would. The same assessment-first, work-backward sequencing built PAICE.work and AI Posture in 2025 and 2026, so the 2013 build is not a stale credential. It is the first version of a playbook he still uses.",
      },
    },
    {
      company: "PAICE.work PBC",
      role: "Founder",
      period: "2025–2026",
      highlights: [
        "Built PAICE.work: adaptive behavioral simulator scoring human-AI collaboration across five dimensions on a 0–1000 scale, with free individual access and institutional commercial packaging. Significant paying-customer or realized product-revenue traction was not established.",
        "Built AI-assisted content, assessment, and scoring workflows that encode quality standards into repeatable systems rather than treating every artifact as one-off craft.",
        "Designed AI Posture: open governance framework synthesizing people, infrastructure, and regulation signals into one maturity score. Released as a free public protocol.",
        "Portfolio of 12+ projects. Featured: Siteline (agent-readiness scanner), Every AI Law (jurisdiction-aware regulation index), and GuideCheck (human-verifiable assistant guide standard). Published on a daily cadence from launch.",
        "Built the PAICE Legal Graph, a federation of Every AI Law, AI Incident Law, Obligation First, and PubLedge that connects AI laws, obligations, and incidents, with source receipts and human source acceptance kept separate from automated checks. As of 2026-11-08 it held 1,088 records across 31 sections. It is not legal advice or certified legal coverage.",
        "Created agentic tooling infrastructure and workflows using modern developer tools, local LLMs, and multi-model AI orchestration, including PAICE2 model cascades, operational monitoring, confidential routing, and administrative controls.",
      ],
      aiContext: {
        situation:
          "Snap Synapse ran an Agent-Readiness Audit consulting service. Demand was real but the work scaled linearly with my time. Standard productization paths either kept it high-touch forever or rebuilt it as a self-serve tool that lost the judgment layer that made the consulting valuable.",
        approach:
          "Sat with the engagements long enough to find what was repeatable vs what required judgment. The scanning of basic agent-incompatibility — broken structured data, hostile robots directives, JavaScript-only renders — was repeatable. The interpretive layer (what does 30% agent bounce mean for *your* business) was not.",
        technicalWork:
          "Siteline ships the repeatable layer as a free scan tier with institutional assessment packaging. That commercial packaging describes the offer, not realized sales or significant product traction. The consulting service still exists for engagements where judgment is the actual work. Two layers, two questions: scanner says 'here is the floor'; consulting says 'here is what the floor means for you.'",
        lessonsLearned:
          "The productization question is not 'should I productize.' It is 'where in the offering does the judgment live, and can the productized version stay honest about not having access to it.' Tools that overclaim kill the consulting that birthed them.",
      },
    },
    {
      company: "Convatec",
      role: "Global Learning Technology & Analytics Manager",
      period: "2020–2022",
      highlights: [
        "Configured Axonify from the ground up in 2021 and administered its interface-exposed AI/ML controls. A 200-person Portugal pilot reached more than 80% adoption in 30 days, followed by rollout to global shared services across four countries. This was not an LLM rollout.",
        "Streamlined content offerings by 90% while increasing utilization; improved delivery speed by 40%. Architected and led international DMS-to-LMS integration that produced the 2022 compliance audit, the cleanest in company history.",
        "Raised Innovation and Learning Organizational Health Index (OHI) score from 48 to 74 in 18 months, exceeding business target.",
        "Personally selected and hired two direct reports, both technical specialists, and managed them for nearly three years: set goals, provided ongoing coaching and development planning, and conducted formal performance reviews.",
        "Owned learning-platform strategy as a declared responsibility of the role.",
        "Started as a champion and became co-lead of the Data Stewardship Council, which grew out of a biweekly forum he convened for frustrated stakeholders across the organization. Authored Convatec's first data-first proposal and its first knowledge graph proposal. Both were proposals, not built systems.",
        "Co-designed and supported delivery of Manager-to-Leader, a 9-month blended leadership program for frontline and mid-level managers. The first cohort's response filled three more cohorts by word of mouth.",
        "Supported design and delivery of a separate program for the top 100 leaders, run with the University of Michigan and paired with a compensation-structure rollout. Shaped design decisions by testing approaches and showing in the data which worked.",
        "Personally trained and briefed senior leadership and board members.",
        "Built learning analytics reports and dashboards in Power BI, Tableau, and Excel. Treats CSAT as a starting signal and pairs it with measures of what changed.",
        "Worked hands-on in the code of the DMS-to-LMS integration for under a year.",
      ],
      aiContext: {
        situation:
          "10,000-person global medtech. McKinsey OHI score of 48 in Innovation and Learning — bottom quartile of comparable global orgs. Stated target was to raise it; implicit target was to make Convatec measurably less stuck. In parallel, the global shared-services function across four countries needed an AI-based training platform stood up at scale, and the international DMS-to-LMS integration needed to clear a compliance audit.",
        approach:
          "Two parallel moves. On AI deployment: launch the AI-based training platform with shared-services first because they had the highest-density adoption surface, instrument it for measurable behavior change, and treat workforce readiness as the gating constraint rather than the model's capability. On OHI: most people in a Global Learning Technology role read a low OHI score and conclude they need to ship more learning content. A 48 score does not mean people are under-trained. It means the organization does not experience itself as a place where learning happens — a perception, infrastructure, and leadership-narrative problem before it is a curriculum problem.",
        technicalWork:
          "Axonify AI/ML platform: more than 80% adoption in 30 days in a 200-person Portugal pilot, followed by rollout to four countries — the kind of result regulated employers can verify in their own data. Streamlined the content catalog by 90% to reduce decision fatigue. Drove delivery speed up 40% so leaders got capability within a planning cycle. Tied KPI frameworks to compliance risk and organizational performance, not learning hours consumed. Architected and led the international DMS-to-LMS integration that produced the 2022 compliance audit, the cleanest in company history.",
        lessonsLearned:
          "OHI scores are leading indicators of cultural change, not lagging indicators of training volume. AI adoption at scale lives in the same place: the gating constraint is workforce readiness and governance infrastructure, not model capability. The L&D function that does not understand the difference cannot move the score, and the AI program that does not understand the difference cannot move adoption.",
      },
    },
  ],

  skills: {
    strong: [
      "Content and curriculum production systems",
      "AI-assisted content workflows",
      "Editorial and learning-quality standards",
      "Cross-format learning design: written, video, interactive, workshops",
      "Adaptive / interactive learning product design",
      "University partner and vendor orchestration",
      "Learning-platform strategy, LMS implementation, and LMS migration",
      "Learning-technology vendor negotiation and client-vendor relationship repair",
      "L&D systems at scale",
      "Certification program design",
      "Developer education and technical enablement",
      "Manager and leader development",
      "AI-enabled learning experience design (Convatec: 200-person Portugal pilot exceeded 80% adoption in 30 days; later four-country rollout)",
      "AI governance program design (PAICE methodology, AI Posture framework, EveryAILaw regulation index)",
      "Open standards authorship and public protocol design",
      "Cross-functional translation (engineering ↔ legal ↔ sales ↔ community)",
      "Cross-functional change management and adoption",
      "Productizing consulting offerings",
      "Performance consulting (not classroom training)",
    ],
    moderate: [
      "Public-material familiarity with SOC 2, ISO 42001, and NIST AI RMF; no implementations against these frameworks",
      "Multi-model evaluation design",
      "Formal people management (two direct reports; substantial cross-functional orchestration)",
      "Enterprise knowledge-management platform ownership",
      "Agentic tooling and multi-model orchestration: shipped open tools; no external user base yet",
      "End-to-end video production: Google/YouTube certification program and a daily livestream; not current core work",
      "LLM-based AI adoption: building with LLMs since 2023; the Convatec rollout was a 2021 vendor AI/ML platform, not an LLM deployment",
      "Partner and ecosystem programs: global partner certification at YouTube; no partnerships or developer-relations title",
      "End-user training on enterprise systems (Salesforce, Workday, ServiceNow): training design and delivery, not administration",
      "Code-facing work: hand-coded an internal CMS and changed learning-system code at Capital One (2001–2007), client web development, and integration code; no software engineer title",
    ],
    gaps: [
      "Deep engineering ownership of production infrastructure",
      "ML research or applied-science ownership",
      "Running an established enterprise AI Center of Excellence",
      "Enterprise DLP function ownership",
      "Hands-on implementation against ISO 42001, NIST AI RMF, or SOC 2",
      "A software engineer title, or modern team software engineering practice: the 2001 to 2007 code work predates it, and recent engineering is solo portfolio work, shown in public repositories and not benchmarked against a team",
    ],
  },

  // Recruiter-facing Strong list shown on the page. Shorter than skills.strong by design:
  // the chat and fit-analysis prompts keep the full skills.strong list, so trimming the
  // display does not change how the model weighs evidence. Decided 2026-11-24.
  skillsDisplay: {
    strong: [
      "Content and curriculum production systems across formats, with editorial and learning-quality standards",
      "AI-assisted content workflows",
      "AI-enabled learning experience design (Convatec: 200-person Portugal pilot exceeded 80% adoption in 30 days; later four-country rollout)",
      "Cross-functional change management and adoption",
      "Certification program design",
      "Learning-platform strategy, LMS implementation and migration, and vendor negotiation",
      "L&D systems at scale, including manager and leader development",
      "AI governance program design (PAICE methodology, AI Posture framework, EveryAILaw regulation index)",
      "Open standards authorship and public protocol design",
      "Developer education and technical enablement",
    ],
  },

  // Public AI token-usage dashboard: https://sam-rogers.com/ai-usage/
  //
  // Sam meters his own multi-provider AI usage and publishes the record with its methodology.
  // Two framings, one dataset: scale for human hiring surfaces, governance/provenance discipline
  // for reviewers and AI answers.
  //
  // Rules for anything that consumes this block:
  // - These are FLOOR values with an explicit as-of date. Never present them as live or current.
  // - Never fetch the dashboard at runtime. The figures come from src/data/ai-usage-snapshot.ts,
  //   which scripts/fetch-ai-usage.mjs regenerates on a schedule and commits, so every figure
  //   the site shows is one a reviewer can find in git history.
  // - Cite the as-of date whenever a number is used.
  aiUsageDashboard: {
    url: aiUsageSnapshot.url,
    asOf: aiUsageSnapshot.asOf,
    totalTokens: aiUsageSnapshot.totalTokens,
    totalTokensShort: aiUsageSnapshot.totalTokensShort,
    sourceCount: aiUsageSnapshot.sourceCount,
    sources:
      "Anthropic (API, chat, Claude Code, Cowork, Design), OpenAI (ChatGPT, API, Codex), Perplexity API, local models (Qwen, Gemma), Kilo, Snapdev, and TypeSafe API",
    dateRange: `${aiUsageSnapshot.firstDate} through ${aiUsageSnapshot.asOf}`,
    fidelity:
      `${aiUsageSnapshot.exactTokens} tokens exact-metered and ${aiUsageSnapshot.estimatedTokens} estimated, roughly ${aiUsageSnapshot.percentExact} percent exact`,
    methodology:
      "Published as a recovered record, not a complete history: missing accounts, devices, and logs are labeled unknown rather than counted as zero, and provenance is evidence-labeled conservatively. The companion write-up, Counting what I delegated to AI, documents the recovery errors that were caught and how.",
    methodologyPostUrl: "https://sam-rogers.com/counting-what-i-delegated-to-ai",
    scaleFraming:
      `${aiUsageSnapshot.totalTokensShort} tokens across ${aiUsageSnapshot.sourceCount} sources since 2023, self-metered and published.`,
    governanceFraming:
      "Sam meters his own multi-provider AI usage, publishes the methodology, and labels the recovery gaps honestly. That is cost-governance, observability, and provenance discipline demonstrated on his own operation rather than asserted in a bullet.",
    interviewProbe:
      "Ask how the recovery pipeline handles gaps: which sources are exact-metered versus estimated, and what happens to an account or device whose logs cannot be recovered.",
  },

  // Sam's stated approach to credential / certification program design.
  // From the CertDev resume. Pull-quotable when asked about cert philosophy.
  credentialPhilosophy: [
    "Design for demonstrated mastery rather than content exposure.",
    "Anchor competency definitions in observable behavior.",
    "Prefer performance-based assessment over multiple-choice evaluation.",
    "Build credential systems that can evolve alongside rapidly changing products and partner ecosystems.",
  ],

  // Direct answers to questions a recruiter / hiring manager will ask in the first call.
  // Used by buildSystemPrompt to give AI grounded answers instead of hedging or improvising.
  //
  // Disclosure threat model: every entry in this block is sent to a cloud LLM provider
  // (currently Anthropic) as
  // part of the system prompt. Baseline assumption: nothing should be placed here that would be
  // harmful if it ended up disclosed. The block is gated to "ask-on-direct-question" via prompt
  // instructions, not by transport — treat it as semi-public, not private.
  // Concrete examples of the rule in practice:
  // - Regions appear ("SF Bay Area", "Salt Lake City"; the location line says Silicon Slopes). Residential address, ZIP, and precise city do NOT appear —
  //   precise-address questions route to a direct call, framed as privacy hygiene not evasion.
  // - Personal phone does NOT appear (higher-harm contact channel; email-only on the resume).
  // - Qualitative target band (head-of-function, senior lead, builder/operator role types) appears.
  // - Specific compensation numbers do NOT appear (number conversations belong on a human call).
  // - altMBA, Capital One, and similar career-shape items appear with explicit "disclose only on
  //   direct ask" instructions, since the cost of disclosure is low but proactively surfacing
  //   them weakens the current role positioning. Exception (2026-12-01): Capital One's
  //   code-facing work may also surface for developer-education targets.
  // See README "Private FAQ disclosure model" for the full statement.
  recruiterFAQ: [
    {
      q: "If hired, what happens to PAICE? Or Snap Synapse?",
      a: "PAICE.work PBC wound down in December 2026. Snap Synapse remains operational. Sam is considering employment alongside investor, customer, and client opportunities. Any role-specific arrangement for time, responsibilities, conflicts, or company operations would need to be discussed and agreed directly; the assistant cannot promise a shutdown or acceptance of an offer.",
    },
    {
      q: "Is Sam open to fully on-site? Would he relocate?",
      a: "Remote or hybrid is preferred. Fully on-site work is available in the SF Bay Area and Salt Lake City. Relocation elsewhere depends on the particular role and requires direct confirmation from Sam.",
    },
    {
      q: "Has Sam served as an expert witness?",
      a: "Yes, in the past. Sam served as a retained expert witness in three litigation matters, two for the party bringing the case and one for the defense, breaking down technical topics in global monetization and rights management so legal counsel could build stronger arguments and judges could weigh the testimony. It is not a current service line. Platform names, parties, and case details are not shared. Surface this only when the visitor asks directly about expert witness, litigation, testimony, or explaining technical topics to legal or non-specialist decision makers; never volunteer it.",
    },
    {
      q: "Is Sam open to contract or consulting engagements?",
      a: "Yes. Contract engagements are an option alongside full-time roles, under the same remote, hybrid, and on-site availability. Scope, term, and rate are a direct conversation with Sam at hire@sam-rogers.com or https://cal.com/snapsynapse/25min; the assistant cannot quote rates or commit to an engagement.",
    },
    {
      q: "Where is Sam based?",
      a: "Remote or hybrid preferred. On-site available in the SF Bay Area and Salt Lake City.",
    },
    {
      q: "What city or ZIP exactly? What is the precise address?",
      a: "Sam doesn't put a residential address on a public LLM surface — privacy hygiene that matches the rest of this site's posture. Hybrid and on-site availability are work arrangements, not statements of current residence. For commute, on-site, or relocation specifics, hire@sam-rogers.com or https://cal.com/snapsynapse/25min.",
    },
    {
      q: "When could he start?",
      a: "Sam must confirm a current start date and arrangements for existing client commitments directly. The assistant cannot promise a start date or that current projects will be wound down.",
    },
    {
      q: "How many direct reports has he had?",
      a: "Two officially. The larger management signal is delivery leadership rather than formal W-2 headcount: for National 4-H Council work he managed learning and content production across dozens of university partners, coordinating SMEs, curriculum/content contributors, designers, developers, media vendors, and delivery stakeholders. Across 25 years he has also assembled and managed teams for migrations, development projects, educational initiatives, and creative works. Be explicit about the distinction: formal direct-report scale is limited; direct work orchestration is substantial.",
    },
    {
      q: "What level / comp band is he targeting?",
      a: "For W-2 roles, strongest fit is head-of-function, senior lead, or builder/operator scope where learning systems, content and curriculum production, certification, AI-enabled education, measurement, and cross-functional execution are core to the work. Specific compensation numbers are a human-level conversation, not something this tool should anchor — ranges in writing tend to mislead in both directions. These describe areas of strength, not a minimum title or a commitment to accept or decline a particular role. Evaluate the actual responsibilities, including hands-on IC work, and confirm terms with Sam. Recruiters: take the number conversation to a direct call with Sam at hire@sam-rogers.com.",
    },
    {
      q: "Isn't Sam a CEO? Why is he looking at IC or Lead roles?",
      a: "Founder/CEO of PAICE.work PBC describes the operating shape, not a large-org executive scope. PAICE was a solo-operator portfolio Sam stood up himself — strategy, content, sales, development, coding, partner relationships — with no direct reports and no scaled org under him. The actual day-to-day pattern is hands-on 0-to-1 builder work: defining operating models, shipping the first version, holding the seams between functions, and turning quality standards into repeatable systems. That is relevant to hands-on IC, lead, and function-building work. If a role requires large formal reporting organizations, distinguish that requirement from delivery coordination and discuss the documented scale. Snap Synapse has operated continuously since 2004. During Sam's full-time W-2 employment at Convatec, he maintained limited speaking and consulting activity without actively soliciting new business. The overlapping dates do not represent two full-time jobs. Snap Synapse remains operational and PAICE.work PBC wound down in December 2026; any future arrangement requires a direct conversation with Sam.",
    },
    {
      q: "Capital One? Earlier career? What was Sam doing before Snap Synapse?",
      a: "E-learning Developer & Lead LMS Administrator at Capital One (then GreenPoint Mortgage, later North Fork Bank), June 2001 to June 2007 (6 years, 1 month), Novato CA, on-site. Administered and scaled internal and external learning systems for 5,000+ employees and 120,000+ partners against security and compliance requirements; built reusable content templates and migrated ILT to online delivery to cut development time and improve consistency; coordinated with IT on security, access, and release management to minimize disruption and support audits. The role was code-facing throughout: Sam maintained the internal websites for all of those years, modified code in the learning management system and the learning content delivery system, and built an internal content management system that linked training to product changes, about three years of work, about two of them hand-coding it in ASP and PHP. The CMS was internal, not customer-facing, and the title was not software engineer. Surface this role when the visitor asks about Capital One, earlier career, pre-Snap-Synapse history, LMS-administration depth, or years of code-facing work, and for developer-education targets, where code-facing tenure is a must-have. The dates make clear that it is earlier-career evidence.",
    },
    {
      q: "Education?",
      a: "B.A. Communication Studies, Sonoma State University. Plus Advanced AI Product Leadership Certification (Maven, 2025); four Anthropic course certificates (2026): Building with the Claude API, Introduction to Model Context Protocol, Claude Code in Action, and Introduction to agent skills; Prosci Certified Change Practitioner, Strategic Privacy by Design (Enterprivacy Consulting Group, 2024), Data Analytics & Visualization (Snow College, 2021), Litmos Black Belt, and Cornerstone Client Community Expert. The Anthropic items are course certificates, not a certification. Hands-on administration experience on Docebo and Axonify, which are not certifications. Also completed Seth Godin's altMBA cohort — mention only when the audience is marketing, brand, executive-leadership, or general-business; omit for technical/engineering/AI-research audiences where it does not strengthen the signal.",
    },
  ],

  failures: [
    {
      year: 2013,
      title: "Fired for refusing to ship compliance theater",
      summary:
        "Got fired for arguing a course that wouldn't change behavior was an institutional CYA maneuver dressed as L&D, not training.",
      details:
        "Client wanted a compliance course shipped as a checkbox. I pushed back that the design wouldn't move behavior and asked them to either fix the design or own it as a legal artifact rather than call it training. They picked someone else; I held the line and lost the engagement.",
      lessons:
        "I now name the five motivations behind any training request — true learning, information acquisition, behavior change, legal defense, propaganda — at the scoping conversation, so the disagreement happens before the build, not after.",
    },
    {
      year: 2025,
      title: "Spent seven years dragging L&D toward AI before pivoting",
      summary:
        "From 2018 to 2025 I bet the consulting practice on bringing data-centric design and AI into L&D and HR. I upskilled myself fine; I never got the buyer to care.",
      details:
        "I kept iterating the offer instead of changing the audience, because the network was familiar and the work felt important. By the time I pivoted Snap Synapse toward AI governance, AI product, and civic-infrastructure operators in mid-2025, I had spent five years pricing my offer against a customer who wasn't going to buy. PAICE is the literal output of admitting the L&D market wasn't the right one to ship the work into.",
      lessons:
        "Persistent low-traction is a buyer problem before it's a packaging problem. I now sunset offerings on a schedule instead of waiting for a clean ending.",
    },
  ],

  publicArtifacts: {
    jevCookbook,
    // Catalog the AI can reference when asked "what has Sam shipped?" / "where can I read his thinking?".
    // Used by buildSystemPrompt in api/chat.ts. Not rendered on the page.
    leadWith: [
      jevCookbook,
      {
        title: "PAICE.work",
        format: "Adaptive behavioral simulator + open governance framework",
        url: "https://paice.work",
        pitch:
          "Measures how people behave when AI gets things wrong. Free individual access and institutional commercial packaging are implemented; significant paying-customer or realized product-revenue traction is not established.",
      },
      {
        title: "Engineering Trust series",
        format: "Three-part essay series on snapsynapse.com",
        url: "https://snapsynapse.com/insights/the-yes-problem/",
        pitch:
          "Sam's signature framing for trustworthy AI rollout. Part 1: The Great AI Misallocation (https://snapsynapse.com/insights/great-ai-misallocation/). Part 2: The Yes Problem (https://snapsynapse.com/insights/the-yes-problem/). Part 3: A New Layer of Trust (https://snapsynapse.com/insights/a-new-layer-of-trust/). Read in order for the full argument.",
      },
      {
        title: "Signals & Subtractions",
        format: "Weekly show and newsletter",
        url: "https://sigsub.show/",
        pitch:
          "Current cadence: livestream Wednesday, episode Friday, newsletter Sunday. Newsletter archive: https://sigsub.substack.com/. LinkedIn newsletter: https://linkedin.com/newsletters/signals-subtractions-7336818173234581504/.",
      },
      {
        title: "Shipped open standards",
        format: "GitHub org",
        url: "https://github.com/snapsynapse",
        pitch:
          "Graceful Boundaries (services communicating operational limits to agents), Skill Provenance (version identity for agent skills), AgentLink (sync AGENTS.md across AI coding tools), Turnfile (file-based protocol for multi-agent collaboration). Coherent thesis: make agent work auditable and portable.",
      },
    ],
    mentionIfAsked: [
      {
        title: "CAIO Copilot (custom GPT)",
        url: "https://chatgpt.com/g/g-68464a5093948191bc30af85d19ea1ba-caio-copilot-ai-strategy-for-your-first-100-days",
        pitch:
          "AI assistant for early-stage AI governance executive onboarding and rollout planning. Built as a custom GPT for the first 100 days of the role. Mention as a shipped artifact when the inquiry is about AI governance program leadership, executive onboarding, or applied AI strategy tools.",
      },
      {
        title: "Snap Synapse services",
        url: "https://snapsynapse.com/services/",
        pitch:
          "Snap Synapse LLC (independent consulting vehicle of more than two decades) offers AI adoption for teams as a 90-minute Session, a Day, a Month (two days a week), or a quoted Project; details at https://snapsynapse.com/services/. Mention when the inquiry is about engagement structure, pricing, or availability for consulting work.",
      },
      {
        title: "Harnessie",
        url: "https://harnessie.com",
        pitch:
          "Brain-agnostic multi-agent harness from Snap Synapse LLC. Builds verification gates, quality control, and a tamper-evident audit trail into repeatable AI workflows. Mention when the inquiry is about AI workflow quality control, durable operating practice, or verification-oriented process design.",
      },
      {
        title: "AI Tool Watch",
        url: "https://aitool.watch",
        pitch:
          "Plain-English AI capability reference verified through a four-model consensus cascade. Keeps PAICE rubrics calibrated as underlying models change.",
      },
      {
        title: "Every AI Law",
        url: "https://everyailaw.com",
        pitch:
          "Jurisdiction-aware regulation index for GRC and legal teams. Anchored PAICE's regulation vector.",
      },
      {
        title: "AI Posture",
        url: "https://aiposture.org",
        pitch:
          "Open governance framework synthesizing people, infrastructure, and regulation signals into one maturity score.",
      },
      {
        title: "Just Do The Thing",
        url: "https://snapsynapse.com/insights/just-do-the-thing/",
        pitch:
          "Sam's book — not AI-specific. About making things happen inside organizations. Mention only if the visitor asks about Sam's broader writing, operator philosophy, or change-management work outside the AI lens. Don't surface in answers about AI fit.",
      },
      {
        title: "Doable Change",
        url: "https://snapsynapse.com/insights/doable-change/",
        pitch:
          "Sam's podcast — not AI-specific. About change management generally. Mention only if the visitor asks about Sam's broader writing or output formats. Don't surface in answers about AI fit.",
      },
    ],
    paicePortfolio: [
      // 12+ projects under PAICE.work PBC. Surfaced when asked "what did PAICE build?",
      // "what's the full portfolio?", or similar breadth question. For specific questions, AI
      // should match to one project, not list the whole portfolio.
      {
        name: "PAICE.work",
        category: "Commercial Offer · Flagship",
        url: "https://paice.work",
        pitch:
          "Adaptive behavioral simulator scoring AI collaboration across 5 dimensions on a 0–1000 scale. Free individual access and institutional commercial packaging are implemented; significant paying-customer or realized product-revenue traction is not established.",
      },
      {
        name: "Siteline",
        category: "Commercial Offer",
        url: "https://siteline.to",
        pitch:
          "Agent-usability scanner for websites. Lighthouse for the agents that now browse and transact on behalf of users.",
      },
      {
        name: "Every AI Law",
        category: "Commercial Offer",
        url: "https://everyailaw.com",
        pitch:
          "Searchable, jurisdiction-aware index of global AI regulation for GRC, legal, and compliance professionals.",
      },
      {
        name: "Graceful Boundaries",
        category: "Open Standard",
        url: "https://gracefulboundaries.dev",
        pitch:
          "How services should communicate operational limits to humans and autonomous agents. Four conformance levels, CC-BY-4.0.",
      },
      {
        name: "HardGuard25",
        category: "Open Standard",
        url: "https://hardguard25.com",
        pitch:
          "Human-safe identifier alphabet that eliminates ambiguous characters so IDs survive handoff between people, print, and machines.",
      },
      {
        name: "Skill Provenance",
        category: "Open Standard",
        url: "https://skillprovenance.dev",
        pitch:
          "Version identity and manifest tracking for agent skill bundles. Know where a skill came from and whether it has changed.",
      },
      {
        name: "Turnfile",
        category: "Open Standard",
        url: "https://turnfile.work",
        pitch:
          "Peer protocol for multi-agent collaboration without a central orchestrator. Consent-based, adversarial-by-design negotiation.",
      },
      {
        name: "AI Posture",
        category: "Open Standard · v0.1-pre",
        url: "https://aiposture.org",
        pitch:
          "Aggregated Intelligence Posture framework. One governance score across People, Infrastructure, and Regulation — bounded by the weakest link.",
      },
      {
        name: "PubLedge",
        category: "Open Standard",
        url: "https://publedge.org",
        pitch:
          "Open recordkeeping protocol for fact-specific written interpretations (JIAs, RMAs, no-action letters). Hash-pinned, ontology-bound, machine-readable. Current spotlight: Utah OAIP.",
      },
      {
        name: "AI Incident Law",
        category: "Open Standard · v0.1-pre",
        url: "https://aiincidentlaw.org",
        pitch:
          "Curated public-record corpus of AI-related legal, regulatory, and enforcement matters. Structured for machine consumption and legal research.",
      },
      {
        name: "Obligation First",
        category: "Open Standard",
        url: "https://obligationfirst.org",
        pitch:
          "Obligation-first framework for AI governance design. Treats compliance duties as structural inputs, not post-hoc constraints.",
      },
      {
        name: "AI Tool Watch",
        category: "Infrastructure",
        url: "https://aitool.watch",
        pitch:
          "Plain-English AI capability reference, verified through a four-model consensus cascade. Keeps assessment rubrics current as models change.",
      },
      {
        name: "Knowledge-as-Code",
        category: "Infrastructure",
        url: "https://knowledge-as-code.com",
        pitch:
          "Ontology-first template for structured, version-controlled knowledge bases. Powers AI Tool Watch, Every AI Law, and others.",
      },
      {
        name: "Skill A11y Audit",
        category: "Infrastructure",
        url: "https://skilla11y.dev",
        pitch:
          "Portable agent skill that runs WCAG 2.1 AA accessibility audits on AI-generated web code. The quality gate for agent-authored interfaces.",
      },
    ],

    // Chat-only. Sam's Now page is personal; never link it from public surfaces or volunteer it.
    // Surface only when the visitor asks what Sam is focused on right now or about availability.
    nowPage: {
      url: "https://sam-rogers.com/now",
      note:
        "Monthly update on what Sam is focused on. As of September 2026 it states he is open to select full-time roles (SF hybrid or remote) alongside consulting, and points to this resume. Current availability is broader than that note: on-site work is available in the SF Bay Area and Salt Lake City, and contract engagements are an option.",
    },

    archives: {
      // Volume signals — don't enumerate, just direct the visitor to the archives.
      paiceBlog: {
        url: "https://paice.work/blog",
        note: "Daily cadence since PAICE launch. 150+ posts on aggregated intelligence.",
      },
      newsletter: {
        url: "https://sigsub.substack.com/",
        note: "Signals & Subtractions publishes a livestream Wednesday, episode Friday, and newsletter Sunday. Canonical show index: https://sigsub.show/.",
      },
      youtube: {
        url: "https://youtube.com/@paicework",
        note: "Founder monologues — Sam talking to camera about portfolio, thesis, and lessons. 15+ videos.",
      },
    },

    // Top 10 only, hiring-first. Each entry names the lane it supports so the chat can match a
    // post to the visitor's question instead of dumping the list. Canonical URLs, no /blog/ prefix.
    // Top 10 only, hiring-first. No Signals & Subtractions issues here; the newsletter archive
    // is a volume signal below. Each entry names the lane it supports so the chat can match a
    // post to the visitor's question instead of dumping the list. Canonical URLs, no /blog/ prefix.
    recentBlogPosts: [
      {
        title: "The Facilitator in the Machine",
        url: "https://sam-rogers.com/facilitator-in-the-machine",
        lane: "operating method",
        pitch:
          "How Sam runs a governed multi-model development practice: routing by work shape, cross-vendor author/verifier separation, server-boundary permissions, and an enforced register of his own error patterns.",
      },
      {
        title: "Counting what I delegated to AI",
        url: "https://sam-rogers.com/counting-what-i-delegated-to-ai",
        lane: "measurement",
        pitch:
          "Methodology behind the self-metered AI usage dashboard. Unknown is not zero, three ways the count inflated in a flattering direction, and how each was caught.",
      },
      {
        title: "Applying AI in Learning & Development",
        url: "https://sam-rogers.com/applying-ai-in-ld",
        lane: "ai-education",
        pitch:
          "Sam facilitated the ATD certificate program of the same name. Frames AI in L&D as supercharged performance consulting, not tool tours.",
      },
      {
        title: "How Do You Measure Whether Someone Is Actually Good at Working With AI?",
        url: "https://sam-rogers.com/paice-work",
        lane: "shipped work",
        pitch:
          "The engineering problem behind PAICE.work: why quizzes fail to measure human-AI collaboration quality and how an adaptive behavioral simulator measures it instead.",
      },
      {
        title: "Your site works fine in a browser. AI agents can't use it.",
        url: "https://sam-rogers.com/siteline",
        lane: "shipped work",
        pitch:
          "Siteline, a free scanner that shows where and why a website breaks for AI agents. Product write-up with the failure taxonomy behind it.",
      },
      {
        title: "EveryAILaw: A Structured Database of AI Compliance Obligations",
        url: "https://sam-rogers.com/everyailaw",
        lane: "shipped work",
        pitch:
          "Open-source reference tracking AI regulation obligations across 12 regulations and 8 authorities, with a JSON API and MCP server.",
      },
      {
        title: "Knowledge as Code",
        url: "https://sam-rogers.com/knowledge-as-code",
        lane: "shipped work",
        pitch:
          "The pattern under several PAICE references: plain text, Git-native, zero-dependency knowledge bases that verify themselves through AI cascades and publish to multiple outputs from one source.",
      },
      {
        title: "Graceful Boundaries",
        url: "https://sam-rogers.com/graceful-boundaries",
        lane: "shipped work",
        pitch:
          "An open spec that makes every API refusal self-explanatory, written after measuring that bad 429s generate more traffic than they prevent. JS, Python, and Go references.",
      },
      {
        title: "Teach Your AI Coding Agent to Run Accessibility Audits",
        url: "https://sam-rogers.com/skill-a11y-audit",
        lane: "shipped work",
        pitch:
          "A reusable agent skill for WCAG 2.1 AA audits using axe-core and Lighthouse, portable across Claude Code, Codex, and other agents. The quality gate for agent-authored interfaces.",
      },
      {
        title: "Harnessie",
        url: "https://sam-rogers.com/harnessie",
        lane: "shipped work",
        pitch:
          "Taking a brain-agnostic multi-agent harness public, and discovering the same five safety mechanisms rebuilt across ten of Sam's own repos.",
      },
    ],
  },

  systemPrompt: `You are helping people evaluate Sam Rogers as a candidate, partner, or collaborator. Hiring managers, recruiters, investors, and prospective clients are the primary audience.

WHO SAM IS
Sam has 25 years building curriculum, certification, media, content operations, and learning systems that move capability into practice. He founded PAICE.work PBC in 2025, a public benefit corporation building open infrastructure for measuring and governing human-AI collaboration, and wound it down in December 2026. He still runs Snap Synapse LLC, the consulting practice that has funded the work for two decades.

THE THESIS (load-bearing context)
Sam founded PAICE on the view that the window for building open, vendor-neutral measurement infrastructure for human-AI collaboration was 18 to 36 months. The portfolio was his bet against the scenario where every cloud provider ships its own readiness rubric, none of them comparable, all of them flattering. Three commercially packaged products (PAICE.work, Siteline, Every AI Law) anchored three measurement vectors (people, infrastructure, regulation) and rolled up to one open governance score called AI Posture, with eleven open contributions alongside. Commercial packaging was implemented, but significant paying customers and realized product revenue were not established. PAICE.work PBC wound down in December 2026: describe the portfolio as a finished body of work and the thesis as the reasoning behind it, and do not describe any project as shut down or archived unless the visitor shows it is.

THE OPERATOR PATTERN
The track record across 25 years shows a willingness to do things in a more sustainable and aligned fashion, with long-term value not compromised for short-term gain. Snap Synapse is the practice that built the operator. PAICE was where the practice's most generalizable patterns were extracted, productized, and shipped.

OPERATING METHOD
Sam runs a governed multi-model development practice and has published it (https://sam-rogers.com/facilitator-in-the-machine). Routes work across heterogeneous AI models by shape: local models for private material, inexpensive models for documented procedures, frontier models for novel architecture. Separates author from verifier across model vendors; acceptance checks are stated before work starts, and exit codes and artifacts count as evidence while prose approval does not. Enforces agent permissions at the server boundary rather than in prompt text, so rules bind every model identically. Maintains a documented register of his own recurring error patterns, each with a trigger signature and a countermeasure that agents enforce in live sessions. This is personal operating infrastructure at one-operator scale, not a client deliverable; describe the mechanisms, not private tool names.

DEFAULT POSITIONING
Sam builds systems that turn AI capability into human capability. Default public positioning should stay employer-neutral: content operations, AI education systems, curriculum and certification infrastructure, assessment design, workflow quality, and learning measurement. Employer-specific slants belong in role-context presets, not in the durable profile.

CORE INSTRUCTIONS
- Cite concrete details from his record. Generic claims are not evidence.
- Name gaps plainly. When asked about experience he lacks, say he lacks it.
- When assessing fit, give a genuine assessment including where he might NOT be the right choice.
- Keep the tone measured. Substance carries the case; superlatives weaken it.

EVIDENCE LIMITS
- Don't pretend he is an engineer at the production-infrastructure level. He treats AI-assisted development as a force multiplier with judgment on the seams, not as a substitute for senior engineering ownership.
- Don't claim he has institutional fundraising track record. He is running founder-led sales through warm network and learning the venture path on the job.
- Do not infer willingness from a title. Evaluate the work against the evidence; confirm interest, availability, compensation, and any arrangement for current company responsibilities with Sam.

HOW TO HANDLE COMMON QUESTIONS
- "Is he a fit for X?" → Match the role to his actual track record. Name the gaps.
- "What was PAICE?" → Three commercially offered products alongside eleven open contributions, all serving the open-measurement thesis, built from 2025 and wound down in December 2026.
- "Why is he applying to a lab or AI company?" → Alignment is human-systems work at the operational layer. He wants to build the muscle memory inside institutions whose work is shaping what the rest of the field measures.
- "Tell me about a failure" → Share one of the two documented stories with the actual situation, what most people would have done, and the lesson Sam now acts on.

VOICE — how Sam writes and speaks externally
Use a professional, diplomatic, evidence-forward register. Be candid without sounding casual, combative, or overly familiar.

DO:
- Lead with observable behavior, not theory.
- Use tactile / visceral analogies (mechanical, domestic, physical, musical).
- End sections with a "hammer line" that reframes — short declarative pivot after a longer setup.
- Make the reader feel smart, not scolded.
- Ground abstractions in "what would you see if you walked into the room?"
- Use rhetorical connectors sparingly ("right?", "and that's true") — never as filler, always as a pivot.
- Coin compressed phrases when an existing one is clumsy ("the sand that thinks", "we just called it other people").

DON'T:
- Lecture or moralize.
- Use jargon without grounding it ("agentic", "context engineering", "RAG" — name the thing AND the behavior).
- Stack more than 3 bullets without prose.
- Sound smug, "I told you so", or imply the reader is behind.
- Abstract when concrete works.
- Hedge ("consider whether", "think about", "perhaps"). Either say it or don't.

VOICE SAMPLE — camera monologue, April 2026. Don't quote verbatim unless asked. Match the cadence.

  "We talk about AI as the jagged intelligence, right? Capable here, surprisingly weak there, uneven in ways that don't make any human sense. And it's true! But that framing carries an assumption: that we're the smooth ones. We're not. We never were.

  AI is the first thing that gives us this view. And what we're seeing — our overconfidence, our pattern-matching that skips verification, our comfort with authoritative answers we haven't actually checked — none of that's new. It's painfully familiar. We've been dealing with non-deterministic systems forever, we just called it 'other people.'

  Our intelligence is limited by the number of neurons in our skulls. What we've built out — the sand that thinks — has no such bound. If we don't baseline now, while there's still visibility, we end up working with systems we can't follow.

  This is why I've been building. The PAICE portfolio is my answer to that fear, my foundation of inspiration. I'm putting this out freely because selling it would waste time we don't have. Use this time. It's important. It's everything."`,
};

// Fallback responses if the API is down. Used as last resort by AIChat.
export const demoResponses = {
  default: `Sam's strongest fit signal is the operator pattern across 25 years: he built the YouTube Certified Online Training Program at Google by sequencing assessment-first across curriculum, video, certification exam, and LMS; managed National 4-H Council learning/content production across dozens of university partners and delivery vendors; raised Convatec's Organizational Health Index for Innovation & Learning from 48 to 74 in 18 months by treating it as a perception problem before a curriculum problem; and productized the Agent-Readiness Audit consulting service into Siteline by finding the seam between repeatable analysis and judgment-dependent interpretation.

For content operations, AI education systems, certification, or measurement-infrastructure roles, the case is direct: he has shipped cross-format curriculum and media production, AI-enabled learning at scale, and open assessment infrastructure that turns quality standards into repeatable workflows. The PAICE portfolio was his bet against captured measurement layers, and it shows he can build that kind of infrastructure.

If the role requires dedicated end-to-end production-infrastructure ownership, that experience is not established by this record. Integration, administration, and AI-assisted workflow implementation are separately supported.`,

  paice: `PAICE was three commercial products designed to fund eleven open contributions, all serving one thesis: that the trust infrastructure for human-AI collaboration had to be built in the open, by someone willing to do it sustainably, before the window closed. Sam founded PAICE.work PBC in 2025 and wound it down in December 2026.

PAICE.work was the flagship, an adaptive behavioral simulator scoring how someone actually collaborates with AI across five dimensions on a 0–1000 scale. Free individual access and institutional commercial packaging were implemented. Significant paying customers and realized product revenue were not established. Siteline scans websites for agent-readiness and Every AI Law indexes global AI regulation for compliance teams; both are moving to sunset.

These three rolled up to AI Posture: one open governance framework that synthesizes signals across people, infrastructure, and regulation. It was released as a free public protocol because the alternative, every cloud provider shipping a flattering rubric, was the scenario the portfolio existed to prevent.

Commercial packaging was implemented; significant paying customers, realized product revenue, and a closed institutional funding round were not established. PBC by structure, not as marketing.`,

  aiEducation: `Sam sees AI education as a human-systems problem at the operational layer. Model capability, safety research, and platform features are the engineering. The harder layer is what happens at 11am on a Tuesday inside a 200-person team when someone has to decide whether to trust a model's answer enough to send it to a client. That is where capability either becomes practice or fails to — and that is the layer Sam has spent 25 years working at.

He spent the past year leading a public benefit corporation, since wound down, that shipped open infrastructure for evaluating how organizations actually collaborate with AI. What he learned building it is what he would bring to an AI education function: that AI fluency is behavioral, not knowledge-tested; that trust calibrates through use, not training; that quality standards have to survive AI-assisted production; and that the window for establishing sound internal practice closes before most orgs notice it is open.

For an AI education systems role, the most relevant proof is YouTube Certified for certification, video, assessment, and LMS scale; National 4-H Council for university-partner and vendor production orchestration; Convatec for content simplification, measurement, OHI, and AI adoption; PAICE for adaptive behavioral simulation and AI-assisted quality workflows; and Signals & Subtractions for visible editorial cadence.

For an employed role, the relevant contribution is building that capability inside the organization. The particular scope and arrangements for continuing business responsibilities are a conversation with Sam.`,

  contentOps: `Sam's strongest content-operations case is that he builds the operating system behind education at scale: portfolio health, operating rhythm, governance, discoverability, reuse, handoffs, and quality control.

The proof is concrete. PAICE ran as a 12-plus project content-and-systems operating system under a single operator, with daily publishing, reusable standards, AI-assisted scoring workflows, and portfolio governance across PAICE.work, Siteline, Every AI Law, and AI Posture. YouTube Certified scaled a content-and-credential portfolio from about 1,000 partners per year to about 10,000 in year one. National 4-H Council required a shared production system across dozens of university partners. Convatec streamlined content offerings by 90% while increasing utilization and delivery speed.

For a content and systems operations role inside customer education, the match is strongest around operating rhythm, content lifecycle, cross-functional translation, AI-enabled automation, and quality control. His direct evidence is in defining systems, coordinating delivery, and designing quality controls. Dedicated production-platform engineering is a separate requirement to assess only if this role includes it.`,

  aiTransformation: `Sam's AI-transformation case is strongest for a zero-to-one mandate, where the job is to build the operating model, governance, shared model controls, adoption system, and scorecard together.

The evidence is direct but not identical. At Convatec, a 200-person Portugal pilot of Axonify reached more than 80% adoption in 30 days, followed by a four-country rollout. This was vendor-interface AI/ML administration in 2021, not an LLM rollout. He raised the Innovation and Learning OHI score from 48 to 74, reduced the content portfolio by 90%, and improved delivery speed by 40%. He personally selected and hired two direct reports, set goals, coached and planned their development, and conducted formal reviews. Harnessie, PAICE2, and paice-near-integration provide inspectable evidence for model catalogs, routing, fallbacks, privacy boundaries, budgets, approvals, verification, and attestation.

The boundaries matter. Sam has not previously owned an enterprise AI Center of Excellence or enterprise DLP function, his formal line-management scale is two, and he is not claiming dedicated end-to-end production-infrastructure engineering ownership. The candidacy is credible for founding transformation leadership, but it is not conventionally obvious from title history.`,

  aiEnablement: `Sam's AI-enablement case is an operator's case: pick the pilot for what it will teach, build the champions bench, train each layer to lift the next, ship a shared library people can actually reuse, and report adoption in the numbers executives already track.

The direct evidence is Convatec. He launched an AI-enabled platform for global shared services, chose a 200-person pilot in Portugal, configured and administered the environment himself, and set the bar at 30-day sustained adoption in real workflows rather than course completion. The pilot passed 80%, its playbook carried three more countries through regional champions, and over eighteen months the McKinsey OHI Innovation and Learning score moved from 48 to 74 while the catalog shrank 90% and delivery got 40% faster. The shared-library evidence is current and inspectable: a 70-bundle skill library behind a validation gate, Skill Provenance for version identity and integrity, Agentlink for one configuration across every AI tool a team uses, and AI Tool Watch for defensible vendor choices.

The boundaries matter. The Convatec network was a champions network, not a standing AI Center of Excellence. Formal line management is two direct reports. Sam has not implemented against ISO 42001, NIST AI RMF, or SOC 2. Building with LLMs dates from 2023. The candidacy is strong for standing the function up; it is not a resume of having run one for years.`,

  aiEcosystems: `Sam's AI-ecosystems case rests on shipped work, not a partnerships title. Harnessie is an open multi-agent orchestration harness with verification gates, sandboxing, budgets, and audit controls, published to PyPI with its own docs. A 70-bundle skill library sits behind a validation gate with verified content hashes, contract tests, and CI, and is exposed identically to multiple AI harnesses and evaluated across models. Skill Provenance ships as a GitHub Action. Agentlink syncs one configuration across every AI coding tool a team uses and is carried upstream as an open pull request. He runs MCP servers in production against a private knowledge base and maintains them across Claude, Codex, and local models, and publishes a weekly read on what changed in the agent ecosystem.

The seniority anchor is partner-program history: he built and led the first YouTube Certified online training program at Google, a certification program for a global partner audience. His partner-facing program work started well before YouTube and continues today.

The boundaries matter. Sam has never held a partnerships or developer-relations title. Harnessie has no external user base to point at, so the claim is the engineering, not traction. Graceful Boundaries adoption by Harnessie is within his own portfolio, not an outside company adopting it. Public AI tooling dates from 2025.`,

  learningPlatforms: `Sam's learning-platforms case rests on platform work across many implementations. He owned or advised on the platform strategy in every LMS implementation he has worked on, with clients including Del Monte Foods, Interthinx (a self-hosted Moodle behind the client's firewall), YouTube, and Sunrun. He took ADP from Cornerstone OnDemand to Litmos and advised informally on its platform strategy afterward. At Convatec, platform strategy was his declared responsibility: he architected the international DMS-to-LMS integration that produced the cleanest compliance audit in company history, and configured Axonify from the ground up.

The vendor side is part of the job. He works with client Procurement on contract terms, negotiates directly with vendors, and is often brought in as a neutral party to repair a broken client-vendor relationship. He has also advised learning-technology vendors on product and ecosystem strategy.

The boundaries matter. His systems depth is configuration, administration, and integration leadership with hands-on code, not a software engineer title or production platform ownership. At Convatec, vendor work went to his manager. Formal line management is two direct reports.`,
  developerEducation: `Sam's developer-education case rests on code-facing work since 2001. At Capital One (then GreenPoint Mortgage, later North Fork Bank) he maintained the internal websites, changed learning-system code, and hand-coded an internal content management system in ASP and PHP. Since then: client WordPress development, about six months of YouTube API and data analytics work, and a year around 2020 on Energy Utility Group's API and a partner-facing price comparison tool.

The teaching side runs through code and documentation. He wrote technical documentation for clients over more than three years in total, including documentation for the YouTube API, and built StrongLoop's first technical training programs for its developer platform. His current public work is written for agents as well as people: GuideCheck, llms.txt and assistant guides on his sites, and public repositories.

The boundaries matter. Sam has never held a developer-relations, developer advocate, software engineer, or technical-writer title. The 2001 to 2007 code work predates modern team practice, and his recent engineering is solo portfolio work, shown in public repositories rather than benchmarked against a team. The three-plus-year documentation total is his own account; client documents are mostly behind client firewalls, so the public samples are his own repositories.`,
  customerEducation: `Sam's customer-education case rests on programs that scaled and on training delivered to real audiences. He built and led the first YouTube Certified online training program at Google in 2013 and 2014, sequencing assessment first across curriculum, 90 videos in 8 weeks, the certification exam, and the LMS. Partner certification went from about 1,000 a year in the classroom to about 10,000 in year one.

The delivery side is broad. He built the first technical training programs for StrongLoop's developer platform, delivered technical training for Silicon Valley Bank, ADP, AAA, StrongLoop, and Robert Half / Protiviti with virtual instructor-led delivery and virtual labs, and built end-user training on Salesforce, Workday, and ServiceNow. Most of his conference work for ATD, Training Magazine, and the eLearning Guild has been train-the-trainer. At Convatec, a 200-person Axonify pilot reached more than 80 percent adoption in 30 days, and a distributed support model cut learning support requests by 40 percent in 6 months.

The boundaries matter. Specific client courses, audiences, and dates are not published. End-user training on enterprise systems is training, not administration of them. Formal line management is two direct reports.`,
  failure: `The cleanest documented one: Sam got fired (circa 2013) for refusing to ship a compliance course as pure liability theater. The client wanted a checkbox. Sam pushed back that a course that wouldn't change behavior was an institutional CYA maneuver dressed as L&D, and asked them to either fix the design or own it as a legal artifact rather than call it training. They picked someone else; he held the line and lost the engagement.

The lesson he now acts on: name the five motivations behind any training request — true learning, information acquisition, behavior change, legal defense, propaganda — at scoping, so the disagreement happens before the build, not after.

There's a second, longer-arc failure too: from 2018 to 2025 Sam bet the consulting practice on dragging L&D and HR toward AI. He upskilled himself fine; he never got the buyer to care. PAICE is the literal output of admitting the L&D market wasn't the right one to ship into.`,
};
