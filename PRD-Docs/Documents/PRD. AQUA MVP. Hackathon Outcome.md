Product Requirement Document AQUA MVP. Hackathon Outcome

Version: 3.0
Created: October 3, 2025
Owner: Roman Pastukh
Last Modified: November 25, 2025
Status: Entry data will require another review

Audience: Hackathon participants, Product Owners, Architects, Infrastructure, Judges
Classification: Internal - Hackathon SSoT
Change Control: Frozen at kickoff; changes require CTO approval

# Table of Contents

[Table of Contents 1](#_Toc515660013)

[Executive Summary 1](#_Toc226232119)

[Product Overview 1](#_Toc1581429946)

[Core Value Proposition 1](#_Toc1923818740)

[Product vision and goals 2](#_Toc1597887878)

[Objectives 2](#_Toc909472860)

[Success metrics 2](#_Toc1126832006)

[DEMO-level success Metrics 2](#_Toc511446707)

[Evaluation criteria (post-DEMO) 3](#_Toc1594574163)

[Scope, users, and flow 3](#_Toc1227180819)

[Scope 'snapshot' 3](#_Toc2105958789)

[Users (personas), journeys 4](#_Toc1517756882)

[MVP Hackathon scope 7](#_Toc1657774838)

[Constraints 8](#_Toc1692910223)

[Optional Scope ('Jokers') 9](#_Toc1653719935)

[Out of scope 10](#_Toc1182992245)

[Requirements 11](#_Toc534364484)

[Functional 11](#_Toc197958828)

[Non-functional requirements 14](#_Toc1712152974)

[User Stories 15](#_Toc918828578)

[Priority 1 16](#_Toc317961244)

[US1 - Upload audio (single or batch) with status and metadata 16](#_Toc468792212)

[US2 - Calls Library (list, filter, sort, preserve state) 16](#_Toc470284121)

[US3 - Call details QC view (read analysis) 17](#_Toc768930244)

[US4 - Call details Agent view (read only) 17](#_Toc885999244)

[US5 - QC comments ('QC Feedback') - manual summary with coaching pointers 17](#_Toc2138821033)

[US6 - Cross-role visibility of QC changes 18](#_Toc1246937464)

[US7 - Flags model - visualize and filter 18](#_Toc1068250384)

[US8 - Error and empty states 18](#_Toc357357934)

[US9 - Accessibility basics 19](#_Toc629374299)

[US10 - Privacy and security baseline (personally identifiable information) 19](#_Toc452623401)

[Priority 2 19](#_Toc1819201052)

[US11 - Login and role choosing 20](#_Toc1905674438)

[US12 - Statistics with drill-through 20](#_Toc1587706453)

[US14 - Admin - Agents (conditional) 20](#_Toc1991516540)

[US15 - Admin - Companies (conditional) 21](#_Toc114179619)

[US16 - CSA - 'My calls' (conditional) 21](#_Toc471598967)

[US17 - Viewer - charts only (no identity-revealing data) 21](#_Toc708459470)

[US18 - Performance baseline 22](#_Toc982740532)

[US19 - Observability lite (if request IDs present) 22](#_Toc604054593)

[US20 - User settings lite (read-only) 22](#_Toc534339619)

[US21 - Health indicator (shell) 23](#_Toc582241956)

[Priority 3 / 'Jokers' 23](#_Toc887183679)

[US22 - QC manual score override ('Final score') 23](#_Toc218085907)

[US23 - Automated coaching recommendations (per call, prototype) 23](#_Toc1838319329)

[US24 - Organization-level suggestive actions (prototype) 24](#_Toc1942299919)

[US25 - Simulated real-time playback (concept only) 24](#_Toc952948828)

[US26 - Export Statistics as CSV/JSON 24](#_Toc1455281693)

[US27 - Critical alerts (UI emphasis only) 25](#_Toc328052744)

[US28 - Cost monitoring (read-only mock with transparent formulas) 25](#_Toc539492269)

[US29 - Responsive mobile summary 25](#_Toc725710171)

[US30 - Gamification (light) 26](#_Toc1385991892)

[US31 - Agent notification counters for new QC comments (conditional) 26](#_Toc1496936643)

[US32 - Calls Library saved filters (local) 26](#_Toc2065541096)

[US33 - Client data access (charts by default; redacted details if available) 27](#_Toc812169729)

[US34 - RBAC & SuperAdmin bootstrap (concept only) 27](#_Toc2094251505)

[US35 - External monitoring / health (concept only) 27](#_Toc258943541)

# Executive Summary

## Product Overview

**AQUA** (AI-powered Quality Analyzer) is an intelligent call center quality assurance webapp that transforms customer support voice interactions into standardized QA scores, policy-adherence flags, and actionable coaching insights.

**Hackathon Objective:** Build a demo-ready MVP that demonstrates end-to-end functionality with mocked backend data, positioning teams to deliver a production-ready variant post-hackathon.

## Core Value Proposition

For Quality Control Agents: A rapid call review with AI-assisted scoring and analysis kept secure and easily accessible.

For business owners: a possibility to execute higher volumes of customer calls quality management within the same or lower budget keeping the same and potentially higher quality of control.

For supervisors: trend visibility and drill-down capabilities for team performance

For Customer Support Agents: Transparent feedback on their performance with coaching opportunities

For Clients, prospects, budget owners, 'inform' level stakeholders: High-level performance metrics without PII exposure.

# Product vision and goals

The MVP is seen as an Explainable, contract-first customer call-quality experience AI-powered analyzer web app that any call-center role can trust scaling Quality Assurance.

The hackathons deliverable is seen as the Frontend of the MVP with all required connectors validated with a mimicked backend.

The Product is seen as one that will save time and increase quality of work for Quality Control Specialist, bring transparency to multiple stakeholders from Support Agents to Client representatives.

To envision the product from the user perspective, imagine that customer call recordings are uploaded into the app, where AI processes them in under a minute and provides analytical insights on the call. Then you scale and provide transparent access to Call Center management for statistics, to Agents to their results, recommended learnings, to Clients - agreed data.

## Objectives

- Product: Build a modular, contract-compliant MVP that can be handed over to deployment integration with no changes to Frontend, Backend-for-Frontend if possible.
- Technical: Demonstrate proper error handling, accessibility basics, and performance benchmarks
- Feature: All must have features must be working properly. Bonus ('Jokers') are treated as potential bonus points.

## Success metrics

### DEMO-level success Metrics

- End-to-end flow completion Manual demo walkthrough >=4 sample calls (select/upload → status → results → UI).
- System health endpoint status Green throughout demo
- Feature coverage Functional requirements checklist 100% of Required Scope
- Error handling Error state rendering All error states display properly
- Performance Calls List load time <2.0s after navigation
- Documentation Developer guide completeness Build/run/test instructions
- Reusability Team asset contribution >=1 reusable asset per team (e.g., test-prompt, API scaffold, CI snippet). Why: converts learning into tools.

### Evaluation criteria (post-DEMO)

- Contract Correctness: Adherence to frozen API specification
- Modularity: Component replaceability and separation of concerns
- Build Quality: Test coverage, code organization, maintainability
- AI Impact: Measurable productivity gains with documented evidence
- Handover Quality: Documentation enables team onboarding without rework

# Scope, users, and flow

**Note.** The requirements are either required or Optional ('Joker's'). Additionally, in this hackathon, the required ones are also divided into subcategories by their importance. There would be Critical ones and ones you can 'sacrifice' by not creating code to support them, yet it'll deduct points from your team, and such deductions are more significant than not introducing 'Joker's'. It's strongly recommended to make sure your team prioritizes accordingly.

## Scope 'snapshot'

Includes both critical and non-critical but expected requirements.

The critical ones are marked as '(1)', the expected, yet not critical ones are marked as '(2)'.

**Product deliverable:** one working MVP per team.

**Frontend application** consuming the frozen internal API. (1)

**Backend-for-Frontend (BFF) is expected by default, but can be negotiated optionally:** if omitted, the Frontend must still meet all product requirements against the frozen API by configuration only (no code changes). (2)

**Role picker (not authentication):** choose a role view at entry; no sign-in, no single sign-on, no role-based access control. (2)

**Calls Library:** list of calls with filters and sorting; columns include 'AI score' and 'Final score' (identical until a manual override exists); open a call to details; returning preserves filters and scroll position. (1)

**File upload simulation** with visible status progression (using the container's endpoints). (1)

**All six role perspectives** are demonstrated via the role picker (platform 'Super-admin' has no operational flows in the MVP). (2)

**Cross-role visibility:** once a change is saved (for example, score override or manual summary), it is visible in other role views when data is reloaded, if the contract persists in that change. (1)

**Mocked analysis results** only; no real customer data. (1)

**Admin:** **Tenant admin can create/delete teams and agents and create company profiles** when such endpoints exist in the frozen API; otherwise, these views are read-only. (2)

**Runtime contract:** the app consumes the frozen Dockerized backend exposed via a single API (e.g., Swagger UI). No changes to endpoints, schemas, or status codes during the hackathon window. (1)

**Runtime shape:** Frontend (and optional BFF) runs locally and communicates with the frozen API by configuration only; no direct database or file-store access. (1)

**Data:** mocked responses from the provided Docker container with at least four sample calls. (1)

**Time-aligned features:** the MVP does not include timestamp-dependent behavior (for example, time-synced navigation).

## Users (personas), journeys

- **Quality Control Agent (QC)**

(1) Goals: review a call, understand AI score and flags, add coaching pointers, override the score when needed.

Flow: Calls Library → Call details → optional manual summary (coaching pointers) → optional override to set the final score → back to list with filters preserved.

Visible in list: columns include 'AI score' and 'Final score' (identical until a manual override exists).

Visible in details: summary; section scores; 'AI score' and 'Final score' with an indicator if overridden; flags with severities; transcripts in two tabs (diarized, raw); basic audio controls (play, pause, seek, speed). No time-synced features.

Writes (QC): set final score; save manual summary (plain text with coaching pointers). These actions are shown only if the frozen API exposes the endpoints.

Success check: QC is able to explain at least one flag or section score using on-screen evidence in under 2 minutes and, when needed, saves a short manual summary or sets a final score without errors.

Edge/empty states: pending/failed analysis shows a clear state; missing transcript or flags shows 'not available'; write failures

- **Customer Support Agent (CSA)**

(2) Goals: see my calls, understand why a call was flagged or scored low, learn improvement points from the QC's manual summary and coaching pointers.

Flow: Calls Library (prefiltered to 'Agent: me' if the contract supports self-scope; otherwise, CSA view is hidden) → Call details → back to list with filters preserved.

Visible in list: columns include 'AI score' and 'Final score' (the final reflects any QC override); filters for date/project/company remain available; list state (filters and scroll) is preserved on return.

Visible in details: summary; section scores; 'AI score' and 'Final score' (read-only); flags with severities; transcripts in two tabs (diarized, raw); basic audio controls (play, pause, seek, speed); manual summary shown read-only when present. No time-synced features.

Writes (CSA): none.

Success check: the agent locates one of their calls and can explain at least one flag or section score using on-screen evidence, and, when present, can restate one coaching pointer from the manual summary.

Edge/empty states: no calls found for the selected period shows a clear empty state; if self-scope filtering is not supported by the contract the CSA view is not shown; missing transcript or flags shows 'not available'; personally identifiable information is redacted if present in sample data.

- **Customer Support Supervisor (CSS)**

(2) Goals: monitor team performance trends, identify outliers, review representative calls, prepare coaching pointers using the QC's manual summaries, confirm that overrides are reflected in reporting.

Flow: Reports (widgets include average score, percent of calls flagged by severity, and top recurring issues with filters for date, company, project, agent) → drill-through to prefiltered Calls Library → Call details → back to Reports with filters preserved.

Visible in list: columns include 'AI score' and 'Final score' (the final reflects any QC override); current filters and scroll position are preserved on return.

Visible in details: summary; section scores; 'AI score' and 'Final score'; flags with severities; transcripts in two tabs (diarized, raw); basic audio controls (play, pause, seek, speed); manual summary shown read-only when present. No time-synced features.

Writes (Supervisor): none.

Success check: the supervisor states one trend with evidence from Reports and cites one representative call that illustrates it and can restate at least one coaching pointer from the manual summary, all within one minute.

Edge/empty states: no data after filters shows a clear empty state; mixed availability (for example, missing transcript or flags) shows 'not available'; drill-through or list-load errors show readable messages; personally identifiable information is redacted if present in sample data.

- **Client-side Stakeholder / Viewer**

(2) Primary goals: see high-level performance trends without exposing personally identifiable information, understand overall quality direction, confirm that reported figures reflect any QC final score overrides.

Flow: Reports (limited) → optional prefiltered Calls List without PII (if contract allows) → return to Reports.

System responsibilities: ensure no sensitive fields; hide coaching/override; show explicit 'Limited viewer mode'.

Edge/empty states: insufficient permissions; unavailable details.

Measurement of success: viewer understands trends from charts without access to detailed transcripts.

Permissions in MVP: read-only; charts and aggregates only; call details/transcripts hidden unless contract provides a redacted view.

- **Entity Administrator (Tenant Admin)**

(2) Primary goals: **create/delete teams; create/delete agents;** view and filter lists; manage companies if exposed.

Main flows:

- Teams: Admin → Teams list → Create team / Delete team (with confirmation) → list updates.
- Agents: Admin → Agent's list → Create agent / Delete agent (with confirmation) → list updates.
- Companies (if exposed): Companies list → Create company → list updates.

Success measure: can perform create/delete for teams and agents without errors and see updated lists.

Permissions in this MVP: **writing allowed** for teams/agents (and companies if exposed) **only** when the endpoints are present in the frozen contract. Other admin areas remain read-only.

- **SuperAdmin (Platform)**

Preconditions: Platform Admin claims.

Primary goals: create/suspend entities; never access customer data.

Flow: Out of scope for hackathon.

Permissions in MVP: Out of scope.

## MVP Hackathon scope

**Role access**

- Calls List - QC, CSS, CSA (self if API supports), Viewer (hidden by default), Tenant Admin (read-only if GET endpoints exist).
- Call Details - QC, CSS; CSA only for own calls if API supports; Viewer: hidden (unless redacted view exists in the API Specification).
- Statistics - CSS full; QC limited (if API supports team filters); CSA: hidden; Viewer: charts only (no details).
- Settings / Admin (read-only) - Tenant Admin. Display only if GET endpoints exist.

SuperAdmin - out of scope for MVP (no screens, no data access).

Expected UI for the demo, derived from the journeys and constrained by the frozen internal API and attached DB snapshot.

- 'Upload Audio Files' function (screen in screen or screen split (1)
- 'Call Library' entry point leading to 'List of Audio Calls'. (1)
- 'Company Profiles' (create view list with filters/sort). (2)
- 'Team Profiles' (create agent profile; view list with filters/sort). (2)
- Calls List (default landing) (1)
  Columns include Date/Time (UTC or tenant time zone), Company, Project, Agent, Flags, AI score, Final score (if present), Duration, and Actions.
  Controls include filters for Company, Project, Agent, Flag, Date range, and sorting by Score, Date, or Flag.
  Opening a row navigates to Call Details; returning restores filters and scroll position.
  Full-text search is included only if the API exposes it; otherwise omit it.
- Call Details (drawer or page) (1)
  The screen shows Summary, Total score, Segment scores, Flags (code and severity), and Transcripts with two tabs: Diarized with speaker tags and Raw.
  Audio controls support play/pause, seek, speed.
  An analysis of status chip reflects queued, processing, done, or failed.
  Empty or partial sections render explicit states and do not crash.
- Statistics (MVP) (2)
  Filters include Date range, Company, Project, and Agent.
  Widgets include Average score, Percent of calls flagged (overall and by type), and Top recurring issues derived from existing labels.
  Drill-through opens a prefiltered Calls List, and returning restores the same report context.
- User Settings (lite) (2)
  Profile information is read-only when available. No Language selector in the MVP.
- Admin (supporting, read-only) (2)
  Scorecards list shows active scorecards per project with section weights when a GET endpoint exists.
  Users and Roles list shows QC, TL, SL, and DM for the pilot tenant when a GET endpoint exists.
  If these endpoints do not exist in the frozen specification, omit Admin from the MVP.
- Quality bars (apply to all screens) (2)
  The health indicator reads the health endpoint and should be green during the demo.
  List, Details, and Reports for each display explicit error and empty states.
  Core actions are operable via keyboard, focus is visible, and status or error text is readable.
  All labels are sourced from a strings file; English ships by default; Ukrainian loads only if assets exist.
- Flagging details. We should have a system of Green, Yellow and Red Flags.
  These are red flag indicators (1)
  - If the call ends abruptly and the issue is not resolved
  - <75% of total points from 100% - Red flag
  - Verification of the Account (Agent did not verify the Account)
  - Bad sentiment of the customer at the end of the call and/or vast majority of the call
  - Yellow flags - not red and < 100%
  - Vast majority of the time the sentiment was middle and/or ended in the middle

## Constraints

- Front End only; consumes the frozen internal API defined by a single OpenAPI specification (visible in Swagger UI). Contract is fixed for the hackathon window.
- No direct access to the database or file storage.
- Standard response envelope: {data, meta, error}; no breaking changes to endpoints, schemas, or status codes.
- No new required Back End fields. If Back End tweaks are later permitted, they must be non-breaking and follow contract-first rules in the Brief.
- Privacy/data: use only the provided sample audio and the attached anonymized dataset; do not use or display any real-person identifiers (names, emails, phone numbers, account or ticket numbers, payment details, addresses, government IDs, voiceprints, or identity-revealing text).
- Config/secrets: no secrets in the repo; use environment variables.
  Target environment: latest versions of desktop Chrome, Edge, Safari, Firefox
- Internationalization: English by default; Spanish if assets are supplied.
- Admin writes are allowed only if non-breaking write endpoints exist in the frozen API; otherwise Admin screens are read-only or hidden.

## Optional Scope ('Jokers')

Counted only if the MVP works and the fixed internal API contract is respected. Use data already returned by existing endpoints and the attached snapshot; do not require new Back End fields. When signals are missing, compute clearly labeled client-side heuristics or deliver a concept/mock without runtime claims.

- Coaching recommendations (per call)
  Derive concise tips from scores, flags, and summary; include a one-line "why this tip" citing the fields used.
- Organization-level suggestive actions
  Aggregate existing scores/flags by period or agent/team; surface top gaps and a next-best action; show the evidence used.
- Simulated real-time
  Replay a finished call with time-synced highlights using transcript timestamps; clearly labeled as prototype.
- Exports and integrations
  CSV export of on-screen data; external integrations remain concept-only unless explicitly allowed.
- Critical alerts
  Highlight high-severity flags or low scores in List and Details; if notifications are desired, show a disabled control with a note that Back End/webhooks are required.
- Cost monitoring
  Show estimates with transparent formulas when costs aren't exposed; otherwise present a read-only dashboard mock plus the formula note.
- Mobile support
  Responsive layout or a condensed mobile summary (calls list, key metrics, alerts); no separate app.
- Gamification
  Lightweight scoreboard or streaks driven by existing metrics; opt-in and unobtrusive.
- External monitoring (concept only): provide a short README note describing how a third-party monitor would call the health endpoint; no integration in MVP.

## Out of scope

- Breaking the internal API: No changes to existing endpoints, schemas, or status codes. No new required fields or mandatory endpoints.
- Data use: Use only the provided sample audio and the anonymized dataset. Do not store or display any information that can identify a real person.
- Model and AI core: No retraining or parameter tuning that changes model outputs for the demo contract.
- Infrastructure and releases: No production deployments, external credentials, vendor purchases, or licensing setup.
- Integrations: No third-party integrations that require backend work or credentials (email, SMS, webhooks) unless explicitly enabled in the Brief.
- Mobile and native: No native mobile apps or app‑store work. Responsive web only.
- Administrative writes that require new or breaking endpoints are out of scope. If the frozen API does not expose non-breaking write endpoints, no write UI is present.
- Security model expansion: No SSO or RBAC is required for the Hackathon MVP
- Real‑time: No live streaming features. Simulation on the Front End is allowed if declared elsewhere.
- Contract source: Do not use alternative contract sources. The single source is the API specification (viewed in, e.g., Swagger UI).
- Browser and platform support: No legacy or unsupported browsers. Target the latest desktop versions of Chrome, Edge, Safari, and Firefox.
- Analytics and telemetry: No external analytics services that require credentials or backend pipelines.
- Payments and commercialization: No live billing, payments, or multi‑tenant runtime. Concepts or mockups may appear elsewhere if listed.
- Role-based write actions (e.g., overrides, coaching notes, user/role mutations) unless exposed by existing non-breaking endpoints.
- SuperAdmin platform operations (create/suspend entities) and any access to customer data by SuperAdmin. Manual overrides/notes are Phase 2 unless the API already exposes nonbreaking write endpoints.

# Requirements

Note. Please remember that requirements are of critical (1) and expected but not critical for overall acceptance (2).

## Functional

- **FR1 Role Picker (no authentication)**

(2) On app open, show a role list (QC, CSA, Supervisor, Viewer, Tenant Admin; SuperAdmin is out of scope); selecting a role routes to that role's default entry. The user manually choses one of the roles, which provides access to the next allowed main page for that role.

- **FR2 Shell health status**

(2) The shell reads the health endpoint and displays a simple status; during the demo the status is green.

**FR2a 'Upload Audio Files'**

(1) Access: visible to QC and CSS; Tenant Admin read-only for uploads list; Viewer hidden; CSA hidden.

The window lets a user select multiple audio files (batch).

Required metadata: Agent, Company, Project - all selected from API-provided reference lists. Submission is blocked until all three are set.

Show running progress per file and overall; show per-file validation errors.

Generate a unique file ID per uploaded item; expose it in responses.

Note: all uploaded files will not be processed by the AI/backend, the backed will return only mocked set of data per a fixed list of predefined calls.

**FR2b 'Ingestion validation & status'**

(1) For each file: validate type/size, basic audio duration, and duplicate by checksum or filename+size.

AC: when a job is queued/processing/done/failed, display that status; status changes without a page reload. Maximum size of a single batch (1-5) upload is 300 Mb.

- **FR3 Calls List**

(1) Access: Visible to QC and CSS; CSA only for own calls if the API enforces self-scope; Viewer/Tenant Admin read-only when shown.

The list shows Date/Time (UTC or tenant time zone), Company, Project, Agent, Flags, AI score and Final score (if present), Duration, and Actions. Filtering uses the exact parameter names from the OpenAPI for Company, Project, Agent, Flag, and Date range. Sorting supports Score, Date, and Flag. Opening a row navigates to Call Details. Returning preserves filters and the prior scroll position. Full-text search appears only if the API exposes it.

Filters: add 'Flagged' filter with a checkbox list for levels ('High', 'Medium', 'Low').

Sorting options:

- 'Company name' A→Z / Z→A
- 'Project name' A→Z / Z→A
- 'Agent name' A→Z / Z→A
- 'Flagged' High→Low / Low→High
- 'Score' Asc / Desc

Columns: ensure the list shows non-editable 'Company', 'Project', 'Agent', 'Flagged' (visual green/yellow/red), 'AI score', 'Final score' (if present), plus 'Play' and 'Review transcription' actions.
Row expansion: when 'Play' is clicked, the row expands to show a scrub bar with current time and total duration; 'Play' toggles to 'Pause'.
Scores display rule: if a 'Final score' exists, show both 'AI score' and 'Final score'; sorting and indicators use 'Final score'. If no 'Final score' exists, show only 'AI score'.
Optional score source note: show a small 'Source: Final' / 'Source: AI' badge per row.

- **FR4 Call Details**

(1) Access: Visible to QC and CSS; CSA only for own calls if the API enforces self-scope; Viewer hidden unless the contract provides a redacted details view.

The screen shows Summary, Section scores, AI score and Final score (if present), Flags with code and severity, and Transcripts with two tabs: Diarized (speaker tags) and Raw. Audio controls support play, pause, seek, and speed. Analysis status is visible as queued, processing, done, or failed. Missing or partial sections render explicit empty states without errors.

Speaker labeling: show 'Agent/Customer' if provided; otherwise, fallback to 'Speaker A/B' with tooltip 'labels unavailable'.

Partial transcript: show available segments and a 'transcript incomplete' banner.

Time-aligned features are out of scope for the Hackathon; only basic audio controls (play, pause, seek, speed) are provided.

- **FR5 Statistics (compact)**

(2) Access: Visible to CSS (full). QC limited only if the API supports required filters. CSA hidden. Viewer charts-only; no drill into transcripts.

Statistics filter by Date range, Company, Project, and Agent. Widgets show Average score, Percent of calls flagged (overall and by type), and Top recurring issues derived from existing rule or flag labels. Drill-through opens a prefiltered Calls List, and returning restores the same report context.

**Aggregation rule.** All metrics use 'Final score' when present; otherwise 'AI score'.

**Source disclosure.** The Statistics view shows a legend/badge indicating the score source used ('Using Final score' / 'Using AI score').

**Drill-through coherence.** Drill-through carries the same score source context to the Calls Library.

Export of aggregates (CSV/JSON) is not part of the MVP and is defined as an optional P3 ('Joker') capability.

Aggregation source: per call, use Final score if the API payload contains it; otherwise AI score. The view indicates the source used (legend/badge). Drill-through preserves the same filters and this source rule.

- **FR6 User Settings (lite)**

(2) Profile information displays read-only if available. No language selector in the MVP.

Fields shown are strictly limited to what the GET profile endpoint exposes. No edits, uploads, or avatar/timezone changes in the MVP. Hide the section if the endpoint is absent or returns 404/501.

- **FR7 Admin (supporting one account)**

(2) Scorecards list displays active scorecards per project with section weights if a corresponding read endpoint exists. Users and Roles list shows QC, CSA, Supervisor, Viewer, and Tenant Admin (read-only) when a GET endpoint exists. If such endpoints are absent in the frozen specification, omit Admin from the MVP.

- **FR8 Error and empty states**

(1) Calls List, Call Details, and Reports each present explicit empty states and readable error messages mapped from API responses. Unknown failures show a generic message.

- **FR9 Accessibility basics**

(1) Core actions are operable via keyboard; focus is visible; status and error text are readable by assistive technologies.

- **FR10 Front-end observability (conditional)**

(2) If responses include a stable request identifier in metadata, log it in the console for list, detail, and report requests, and show the most recent identifier in the Call Details footer. If the contract does not provide such an identifier, this requirement is not applicable.

## Non-functional requirements

- **NFR1 Performance**

(2) Calls List becomes usable within 2.0 seconds after navigation. After the API responds, pagination or filter changes render within 1.0 second. If rendering takes more than 500 ms, show a loading state. For at least 95% of interactions, the visible response (from click/keypress to next paint) is under 100 ms.

These performance targets assume a stable internet connection with latency under 120 ms to the API, packet loss below 1%, and bandwidth of at least 5 Mbps down / 1 Mbps up. Under slower or unstable connections, performance guarantees may not hold.

- **NFR2 Reliability**

(1) Calls List, Call Details, and Reports remain usable during network timeouts and server errors. Refreshing returns to the same view with prior filters and context whenever possible.

- **NFR3 Compatibility**

(1) Support the latest desktop versions of Chrome, Edge, Safari, and Firefox. No guarantees for legacy browsers. Use feature detection rather than user-agent checks.

- **NFR4 Security and privacy**

(2) The app shell is demo-gated via a role picker; no real authentication in the MVP. Secrets are not committed to the repository and are provided via environment variables. Use only the provided sample audio and the attached anonymized dataset; do not store or display information that can identify a real person.

If override endpoints are introduced later, display 'Last changed by \[user\], \[timestamp\]' in Call Details footer and log request IDs in the console (non-blocking for MVP).

- **NFR5 Maintainability**

(1) Organize state management, routing, and API clients so UI, data access, and view models are separated. Configuration such as API base URL and any allowed feature flags is read from environment variables.

- **NFR6 Testability**

(1) Provide deterministic data-test attributes on critical views (Calls List load, Call Details with partial data, Reports drill-through). Smoke checks verify that empty and error states render without crashing.

- **NFR7 Observability (front end)**

(1) Surface readable messages to users on failures and concise diagnostics to the console. If the API includes stable request identifiers or durations in response metadata, log them; if not present, this is not applicable.

- **NFR8 Accessibility**

(1) Core actions are operable via keyboard; focus is visible; status and error text is readable by assistive technologies. Do not rely on color alone for critical states.

- **NFR9 Build and runtime**

(1) The application builds with a single command and runs locally with documented environment variables. No external services beyond those listed in Inputs and dependencies are required to demonstrate the MVP.

# User Stories

This section is created to compliment the Scope and Requirements described above, the user stories are not additional scope, they are another perspective on the same subject.

Each User Story will have 3 priorities (1 being the highest). While 3 are optional and considered as 'Joker's', priority 2 is expected to be delivered, although if the team cannot deliver all P1 and P2 Stories, consider choosing P1. Not implementing Priority 1 requirements, stories is equal to not passing to the final.

## Priority 1

### US1 - Upload audio (single or batch) with status and metadata

Story: As a Quality Control Agent, I want to upload one or multiple MP3 files and assign required metadata so that the system knows exactly what to analyze and track.

Acceptance criteria:

- Allowed type MP3; invalid type/oversize files are rejected with a clear reason.
- Required metadata: Agent, Company, Project; all chosen from API-provided lists; submission is blocked until all three are selected.
- For each file the UI shows status queued / processing / done / failed and updates without page reload.
- Each accepted file returns and displays a unique file id.
- Total batch cap 300 MB.
- Demo uses only mocked responses from the provided container.

Additional Notes: No real processing beyond mocked pipeline.
Cross-references: Scope 'snapshot' (File upload simulation; Data: mocked; Runtime contract), FR2a, FR2b, NFR2.

### US2 - Calls Library (list, filter, sort, preserve state)

Story: As a user with call access, I want to filter and sort the calls list and keep my place when I drill in and back so that I can work efficiently.

Acceptance criteria:

- Columns: Date/Time, Company, Project, Agent, Flags indicator, AI score, Final score, Duration, Actions.
- Filters: Company, Project, Agent, Flag, Date range; a 'Flagged' filter offers High / Medium / Low.
- Sorting: Score, Date, Flag; and A→Z / Z→A for Company, Project, Agent.
- If a Final score exists, indicators and Score sorting use Final; otherwise AI score only.
- Opening Call Details and returning preserves filters and scroll position.
- Full-text search appears only if exposed by the API.

Additional notes: Show a small 'Source: Final' or 'Source: AI' note per row.
Cross-references: Scope 'snapshot' (Calls Library; Cross-role visibility), FR3, NFR2.

### US3 - Call details QC view (read analysis)

Story: As a Quality Control Agent, I want to see a call's summary, scores, flags and transcripts with basic audio controls so that I can explain the result

Acceptance criteria:

- Shows Summary, Total score, Section scores, Flags with code and severity.
- Shows AI score and Final score; if different, a clear 'overridden' indicator is visible.
- Transcripts: two tabs, Diarized and Raw.
- Audio: play, pause, seek, speed; no time-aligned features.
- Analysis status chip shows queued / processing / done / failed.
- Missing/partial sections render 'not available' without errors

Additional notes: Time-synced interactions are out of scope.
Cross-references: Scope 'snapshot' (No time-aligned features), FR4, NFR2.

### US4 - Call details Agent view (read only)

Story: As a Customer Support Agent, I want to read my call's analysis and any QC feedback so that I understand what to improve.

Acceptance criteria:

- Same data as QC view but read-only.
- If a QC manual summary exists, it is shown read-only.
- No edit or comment actions are visible.

Additional notes: Entry via preset self-filters is handled in P2 (CSA 'My calls').
Cross-references: FR4, NFR2.

### US5 - QC comments ('QC Feedback') - manual summary with coaching pointers

Story: As a Quality Control Agent, I want to save a short manual summary with coaching pointers so that guidance is captured alongside the call

Acceptance criteria:

- Plain-text 'Manual summary' field in Call details; Save requires explicit confirmation.
- On success, the saved summary is visible to other roles after reload; on failure, a readable error appears and no data changes.
- For non-QC roles the summary is read-only.
- If the frozen API does not expose a write endpoint, this action is hidden and considered N/A.

Additional notes: No rich text; no attachments.
Cross-references: Scope 'snapshot' (Cross-role visibility), FR4, NFR2.

### US6 - Cross-role visibility of QC changes

Story: As any role, I want QC updates to be visible after they are saved so that everyone acts on the latest information.

Acceptance criteria:

- After QC saves a manual summary, other role views show the update after data reload (only if the backend persists it).
- The app makes no realtime claims; reload is sufficient

Additional notes: Strictly contract-first.
Cross-references: Scope 'snapshot' (Cross-role visibility), NFR2.

### US7 - Flags model - visualize and filter

Story: As a user, I want to recognize severity briefly and filter by it so that I can prioritize review.

Acceptance criteria:

- In Calls Library each row shows a Green / Yellow / Red indicator aligned with the call's flags severity.
- In Call details flags list shows code and severity consistent with the list indicator.
- 'Flagged' filter applies High / Medium / Low to the list.

Additional notes: Visuals must not rely on color alone (see US9).
Cross-references: 'Flagging details' in scope, FR3, FR4, NFR8.

### US8 - Error and empty states

Story: As a user, I want clear empty/error states and to keep my current inputs so that I'm never stuck or losing work.

Acceptance criteria

- Calls Library, Call Details, and Reports display explicit empty states when no data matches
- On API errors a readable message appears; current filters/inputs remain intact (no reset, no navigation away).
- When an action is blocked, the UI shows the human-readable reason and remains stable.

Additional notes: Map server errors to friendly messages; unknown errors use a generic fallback.
Cross-references: FR8, FR3 (return state), NFR2.

### US9 - Accessibility basics

Story: As a user with assistive needs, I want core actions to be operable via keyboard with visible focus and non-color cues so that I can use the app.

Acceptance criteria:

- Keyboard operates core actions: navigate list, open details, save QC summary.
- Focus is always visible; tab order is logical; no keyboard traps.
- Critical states are not conveyed by color alone; text or icon accompanies severity.
- Status and error text is usable with assistive tech; loading is visible when waits exceed ~500 ms.

Additional notes: Keep it minimal but testable.
Cross-references: FR9, NFR8, NFR3.

### US10 - Privacy and security baseline (personally identifiable information)

Story: As a data owner, I want the UI to avoid exposing personally identifiable information (PII) and to keep secrets out of the repo so that the demo is safe.

Acceptance criteria:

- The UI does not display identity-revealing fields; if such text appears in payloads, the UI renders 'redacted'.
- Only the provided mocked audio/data are used; no real customer data.
- No secrets committed; configuration via environment variables with a checked-in example file.
- Local dependency audit/static linting is run; external scanners/monitoring are not integrated into the MVP.

Additional notes: Any hashing/pseudonymization is a backend concern; front end masks/redacts only.
Cross-references: Constraints (Privacy/data; Config/secrets), NFR4, Scope 'snapshot' (Data: mocked).

## Priority 2

### US11 - Login and role choosing

Story: As a participant, I want to pick a role view on entry so that I can demo role-specific screens without real authentication.

Acceptance criteria

- On app open, a role list is shown: QC, CSA, Supervisor, Viewer, Tenant Admin, Platform Admin (disabled if out of scope).
- Picking a role routes to its default entry point; switching roles returns to the picker.
- No SSO, no real RBAC; the picker does not grant backend privileges.

Additional notes: Pure FE routing.
Cross-references: Scope 'snapshot' (Role picker), FR1, Constraints (no SSO/RBAC).

### US12 - Statistics with drill-through

Story: As a supervisor, I want trends with drill-through so that I can spot issues and open representative calls.

Acceptance criteria:

- Filters: Date range, Company, Project, Agent.
- Widgets: Average score, Percent flagged (overall and by type), Top recurring issues.
- Aggregations use 'Final score' when present, otherwise 'AI score'; source is indicated in the view.
- Drill-through opens a prefiltered Calls Library; returning preserves report filters.

Additional notes: No exports in P2; CSV/JSON is P3.
Cross-references: FR5, FR3, NFR2.

US13 - Admin - Teams (conditional)
Story: As a tenant admin, I want to create and delete teams so that I can maintain org structure.

Acceptance criteria:

- If write endpoints exist, show Create and Delete with confirmation; on success, list updates in place.
- If write endpoints do not exist, render a read-only list or hide Admin.
- Errors are readable; no page reset.

Additional notes: Contract-first.
Cross-references: Scope 'snapshot' (Admin), FR7, NFR2.

### US14 - Admin - Agents (conditional)

Story: As a tenant admin, I want to create and delete agents so that the library and uploads use valid agents.

Acceptance criteria:

- Same conditional write logic as Teams.
- Agent entries show name and team; list supports filter by team.
- On deletion, dependent UI shows a readable message if referenced.

Additional notes: Keep consistent with upload metadata.
Cross-references: Scope 'snapshot', FR7, FR2a, NFR2.

### US15 - Admin - Companies (conditional)

Story: As a tenant admin, I want to create and list companies so that calls and uploads can be associated correctly.

Acceptance criteria:

- Same conditional write logic as Teams/Agents.
- List supports filter/sort by company name.
- Company is selectable in upload metadata when present.

Additional notes: No free text if API provides a reference list.
Cross-references: Scope 'snapshot', FR7, FR2a.

### US16 - CSA - 'My calls' (conditional)

Story: As a customer support agent, I want the Calls Library prefiltered to my calls so that I can review my performance quickly.

Acceptance criteria

- If the API supports a self-scope parameter, the CSA entry opens the Calls Library prefiltered to 'Agent: me'.
- If self-scope is not supported, the CSA entry is hidden.
- Details are read-only; QC feedback is visible if present.

Additional notes: No write actions for CSA.
Cross-references: Users (CSA), FR3, FR4.

### US17 - Viewer - charts only (no identity-revealing data)

Story: As a client-side viewer, I want high-level charts without personal data so that I understand trends safely.

Acceptance criteria:

- Viewer sees the Statistics view only; no access to call details, transcripts, or audio.
- Charts and labels contain no identity-revealing data.
- 'Limited viewer mode' indicator is shown.

Additional notes: If a redacted details contract exists, enabling it is P3.
Cross-references: Personas (Viewer), Constraints (privacy), FR5.

### US18 - Performance baseline

Story: As a user, I want responsive UI so that common actions feel fast.

Acceptance criteria:

- Calls Library becomes usable within 2.0 seconds after navigation.
- After API response, pagination or filter changes render within 1.0 second; show loading state if render exceeds ~500 ms.
- For ≥95% of interactions, time from action to next paint is under 100 ms.

Additional notes: Targets assume latency under 120 ms, packet loss <1%, bandwidth ≥5 Mbps down / 1 Mbps up.
Cross-references: NFR1, NFR3.

### US19 - Observability lite (if request IDs present)

Story: As a developer-tester, I want minimal request tracing so that I can verify calls during the demo.

Acceptance criteria:

- If responses include a stable request identifier, log it in the console for list, details, and statistics requests.
- Show the most recent request identifier in the Call details footer.
- If no identifier is provided by the API, this story is N/A.

Additional notes: No external tooling.
Cross-references: FR10, NFR7.

### US20 - User settings lite (read-only)

Story: As a user, I want to see my basic profile info so that I know which view I'm using.

Acceptance criteria:

- If profile read endpoint exists, show read-only fields provided by the API; if absent, hide the section.
- UI labels are sourced from a strings file; language is EN by default; ES only if assets are supplied; no language switcher.
- No uploads or edits in MVP.

Additional notes: Keep it minimal.
Cross-references: FR6, Constraints (i18n), NFR3.

### US21 - Health indicator (shell)

Story: As a demo judge, I want a simple health status so that I can see the app is alive.

Acceptance criteria:

- Read the health endpoint and show status in the shell; during the demo the status is green.
- If degraded, a readable 'degraded' state is shown; app remains usable.
- No third-party monitoring integration in MVP.

Additional notes: External monitoring concept is P3.
Cross-references: FR2, Constraints.

## Priority 3 / 'Jokers'

### US22 - QC manual score override ('Final score')

Story: As a Quality Control Agent, I want to set a Final score that supersedes the AI score so that reporting and lists reflect the authoritative result.

Acceptance criteria:

- If a write endpoint exists in the frozen API, QC can set Final score with an explicit confirmation; an 'overridden' indicator appears in Call details.
- After reload, Calls Library shows both AI score and Final score; sorting/indicators use Final when present.
- Statistics aggregations use Final when present; otherwise AI score.
- If no write endpoint exists, the override control is hidden and this story is N/A.

Additional notes: If audit fields ('last changed by/timestamp') exist in the contract, display them; otherwise omit.
Cross-references: FR4, FR3, FR5, Scope 'snapshot' (Cross-role visibility), NFR4 (non-blocking audit note).

### US23 - Automated coaching recommendations (per call, prototype)

Story: As a QC/Supervisor, I want concise coaching suggestions derived from existing scores/flags so that I can guide agents faster.

Acceptance criteria:

- Show 1-3 suggestions generated on the client from existing fields (scores/flags/summary); each includes a short "why" citing the fields used.
- Labeled clearly as 'Prototype'; if signals are missing, the block is hidden.
- No persistence; no backend writes; no changes to the contract.

Additional notes: Heuristic only; do not claim model inference.
Cross-references: Optional Scope #1, FR4, Constraints (contract-first).

### US24 - Organization-level suggestive actions (prototype)

Story: As a Supervisor/Business owner, I want high-level suggestions summarizing recurring issues so that I can prioritize team actions.

Acceptance criteria:

- Aggregate existing flags/scores by the current Statistics filters; surface top 1-3 gaps with a transparent rule ("why").
- Provide a link to drill into a prefiltered Calls Library view.
- Labeled 'Prototype'; no persistence or backend writes.

Additional notes: Pure FE aggregation.
Cross-references: Optional Scope #2, FR5, FR3.

### US25 - Simulated real-time playback (concept only)

Story: As a demo judge, I want to see a mocked step-through highlight to understand how real-time might work so that I can evaluate the concept without runtime timestamps.

Acceptance criteria:

- Provide a scripted, non-synced highlight sequence (e.g., stepper) over transcript segments; does not control audio or rely on timestamps.
- Labeled 'Concept only'; no runtime claims or backend changes.

Additional notes: Do not add time-aligned features to MVP.
Cross-references: Optional Scope #3, Scope 'snapshot' (No time-aligned features), FR4.

### US26 - Export Statistics as CSV/JSON

Story: As a Supervisor/Viewer, I want to export the current Statistics view so that I can share aggregates offline.

Acceptance criteria:

- Export includes only aggregates visible on screen with current filters applied; no identity-revealing data.
- CSV and JSON options; file names include filter context (e.g., date range).
- No backend writes; FE-only generation.

Additional notes: Keep columns minimal and documented in UI/help.
Cross-references: Optional Scope #4, FR5, Constraints (privacy).

### US27 - Critical alerts (UI emphasis only)

Story: As a QC/Supervisor, I want critical calls emphasized in the UI so that I can triage faster.

Acceptance criteria:

- A 'Critical' emphasis appears in Calls Library rows and Call details when Red flags are present or score <75%.
- Optional toggle 'Show critical only' filters the list accordingly.
- No notifications/webhooks; UI only.

Additional notes: Thresholds align with Flagging details.
Cross-references: Optional Scope #5, FR3, FR4, Flagging details.

### US28 - Cost monitoring (read-only mock with transparent formulas)

Story: As a Business owner, I want a read-only cost panel showing estimated analysis costs so that I can reason about scale.

Acceptance criteria:

- Panel displays simple FE-computed estimates using visible formulas (e.g., calls × avg duration × unit rate).
- Labeled 'Read-only mock'; no external data or billing.
- If any input is unavailable, panel shows a placeholder.

Additional notes: Keep formulas inline and transparent.
Cross-references: Optional Scope #6.

### US29 - Responsive mobile summary

Story: As a user on a small screen, I want a condensed layout of key views so that I can review essentials on mobile.

Acceptance criteria:

- At small widths, Calls Library and Call details render a single-column condensed layout (no new features).
- Statistics shows a compact summary (e.g., average score, % flagged) without heavy charts.
- No separate app or store work.

Additional notes: Progressive enhancement only.
Cross-references: Optional Scope #7, NFR3.

### US30 - Gamification (light)

Story: As a Supervisor/Agent, I want lightweight, non-intrusive gamification so that engagement improves without distracting from QA.

Acceptance criteria:

- Show simple badges or streaks based on existing aggregates (e.g., '3 calls improved week-over-week').
- Opt-in toggle; labeled 'Prototype'; no persistence.
- No impact on scores or official reporting.

Additional notes: Keep visual noise minimal.
Cross-references: Optional Scope #8, FR5.

### US31 - Agent notification counters for new QC comments (conditional)

Story: As an Agent, I want a counter of calls with new/updated QC feedback so that I know where to look first.

Acceptance criteria:

- If the API exposes an 'updated_at'/version field for QC summaries, show a counter 'New since last visit' in the Calls Library header.
- Clicking the counter applies a filter to show those calls first.
- If such fields do not exist, this story is N/A and hidden.

Additional notes: No push notifications; session-level awareness only.
Cross-references: P3 list, FR3, FR4, Constraints (contract-first).

### US32 - Calls Library saved filters (local)

Story: As any user, I want to save and re-apply filter sets so that I can switch contexts quickly.

Acceptance criteria:

- 'Save current filters' stores a named view locally (browser storage); 'Apply saved view' restores filters and sort.
- No backend storage; per-browser per-device.
- Manage (rename/delete) saved views locally.

Additional notes: Respect privacy; do not store PII.
Cross-references: P3 list, FR3, NFR2.

### US33 - Client data access (charts by default; redacted details if available)

Story: As a Client viewer, I want charts by default and (only if available) redacted lists/details so that I can review performance safely.

Acceptance criteria:

- By default, client mode exposes Statistics charts only; no transcripts/audio/identity fields.
- If the frozen API provides redacted list/details (and redacted audio) endpoints, expose a read-only redacted view; otherwise keep charts-only.
- A 'Client mode' banner indicates restricted data.

Additional notes: Listening to calls is allowed only via redacted audio endpoints.
Cross-references: P3 list, Personas (Viewer/Client), Constraints (privacy), FR5, FR3.

### US34 - RBAC & SuperAdmin bootstrap (concept only)

Story: As a Tech/Product leadership team, I want a conceptual RBAC model and bootstrap flow so that we can align on the post-hackathon path.

Acceptance criteria:

- Provide a diagram/mock of roles, permissions, and 'first user becomes SuperAdmin' bootstrap; no code.
- Include a short note on migration from role picker to RBAC.
- No runtime changes; MVP remains role-picker based.

Additional notes: Design artifact only.
Cross-references: P3 list, Constraints (no SSO/RBAC for MVP), Out of scope.

### US35 - External monitoring / health (concept only)

Story: As a Tech lead, I want a short guide on wiring a third-party monitor to the health endpoint so that future ops can observe the app.

Acceptance criteria:

- Provide a README snippet with sample checks against the health endpoint and expected statuses.
- No third-party integration in code; concept doc only.
- Links to FR2 (shell health) for reference.

Additional notes: Keep within hackathon limits.
Cross-references: P3 list, FR2, Constraints (no external services in MVP).
