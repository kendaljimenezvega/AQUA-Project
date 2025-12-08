Backlog. AQUA MVP.

Current vs wanted state

Created: October 8<sup>th</sup>, 2025
Owner: Roman Pastukh
Last modified: November 26<sup>th</sup>, 2025
Audience: Hackathon participants, Product, Architecture, Infrastructure, Judges

# Introduction

This Backlog is a slim planning document for the AQUA MVP Hackathon.
It is derived from the main PRD 'AQUA MVP. Hackathon Outcome' and does not introduce any new requirements.

Goals of this document:

- Highlight the minimum backlog needed to deliver the Hackathon MVP demo.
- Make implementation-critical clarifications visible (upload limits, roles, views).
- Reduce the risk of drift between the team's understanding and the PRD during the Hackathon.

If anything in this Document ever conflicts with the PRD, the PRD is the single source of truth and overrides this document. The PRD remains the primary reference for:

- Full functional and non-functional requirements
- Role behavior and access model
- Environment assumptions and constraints

The architecture and API documents define how the Hackathon MVP must connect to the mocked APIs and respect the frozen contract.

# System states

## Current (AS-IS)

Today AQUA, as a product, consists only of an internal AI Core MVP. Internally, this engine can:

- accept audio uploads
- produce raw and diarized transcripts
- extract key insights and rule-based scores
- calculate sentiment (0-5) with time and phrase markers
- flag anomalies and deviations in call behavior

Internal services talk to this AI Core through an internal API contract.

What AQUA does not yet have as a product: a dedicated AQUA backend layer (no Core Backend services, no product BFF), no AQUA application database schema and no configured AQUA database, no API gateway or SSO or production-grade access control / processing pipeline, and no AQUA web UI for QC, CSS, CSA, Supervisors, Viewers or Tenant Admin.

From a Hackathon participant's perspective

Hackathon teams do not connect to the internal AI Core and do not work with any real AQUA backend or database. Everything built during the Hackathon talks only to a prepared mock layer that follows the same internal contract.

For the Hackathon you work with: a Dockerized .NET mock API on a fixed port that emulates AQUA endpoints; a JSON Server mock API (Node.js + json-server) using the same contract; the API definition as exposed in the mock API documentation and the shared Postman collection; test data already loaded into these mocks; and a README with basic instructions on how to run them locally.

You do not get direct access to the internal AI Core, any real AQUA backend or database, any production infrastructure, or any alternative version of the contract beyond what is shown in the mock API documentation and Postman collection.

## Wanted (TO-BE) - Hackathon MVP

In this XS document, the TO-BE state describes only the Hackathon MVP, not the full AQUA product roadmap. The goal is to build the application layer on top of the provided mock APIs and their fixed contract.

For the Hackathon MVP, teams build: a Web UI (SPA) that implements the MVP flows from the PRD (Calls List, Call Details, compact Statistics / Reports) with role-aware behavior where applicable; and a Backend for Frontend (BFF) as a thin layer between the Web UI and the mocked APIs, aggregating and reshaping data without changing the mock contract. The MVP integrates with the mocked APIs strictly according to the frozen internal contract, uses mocked authentication and role handling (simple login or role picker plus role information from a mocked profile source, without real SSO or full RBAC), shows a visible health indicator connected to the mock health endpoint, and provides reasonable empty states, error handling, accessibility and performance behavior in line with the PRD.

The whole solution (Web UI + BFF + mocked APIs) must be runnable locally using documented commands and configurable to point to another environment using configuration only (environment variables, endpoints), without code changes. Real AQUA backend services, a real AQUA database, production SSO / API gateway / RBAC, production deployments, background processors, real-time streaming, and any changes to the internal AI Core behavior remain out of scope for this Hackathon MVP.

## Exact Task for participants to develop

- BFF ('Backend for Frontend') - an external backend layer that communicates with the mocked AQUA APIs and exposes data to the frontend without changing the mock contract.
- All Frontend - the web UI (SPA) that uses the BFF to show Calls List, Call Details and compact Statistics / Reports according to the PRD.
- Development Guide baseline - a short, practical guide describing the chosen architecture, tech stack, environment setup, and basic test strategy (just enough for another developer or judge to run and understand the solution).

# Backlog

All stories below are implemented against the mocked AQUA APIs via the BFF.

No real AQUA backend or database is created; the contract and data shape come from the mock layer.

## Priority 1

US1 - Upload audio (single or batch) with status and metadata
Goal: Upload one or multiple calls with the right context for analysis.
Upload one or more MP3 files with required metadata and see basic processing status using the mocked AQUA endpoints.
Acceptance: Accept MP3 only; enforce a total batch cap of 300 MB and require Agent, Company and Project from API-provided lists; for each accepted file show queued/processing/done/failed and a unique file id; use only mocked container responses with no real processing.

US2 - Calls Library (list, filter, sort, preserve state)
Goal: See and filter calls to pick which ones to review.
Show a calls library with filters, sorting and preserved state.
Acceptance: List shows Date/Time, Company, Project, Agent, Flags indicator, AI score, Final score (if present), Duration and Actions; filters include Company, Project, Agent, Flag, Date range and a 'Flagged' filter for High / Medium / Low; sorting covers Score, Date, Flag and A→Z / Z→A for Company, Project, Agent; if Final score exists, indicators and sorting use Final, otherwise AI; show a small 'Source: Final/AI' note per row; opening Call Details and returning preserves filters and scroll position; full-text search appears only if exposed by the API.

US3 - Call details QC view (read analysis)
Goal: Understand a single call's analysis deeply enough to explain it.
Show full analysis for a call with scores, flags, transcripts and audio controls.
Acceptance: Show Summary, Total score, Section scores and Flags with code and severity; show AI score and Final score with an 'overridden' indicator when they differ; provide Diarized and Raw transcript tabs; audio controls allow play, pause, seek and speed; show analysis status (queued/processing/done/failed); render missing or partial sections as 'not available' without errors; no time-aligned interactions are introduced.

US4 - Call details Agent view (read only)
Goal: Let agents review their call analysis and feedback without changing it.
Expose the same analysis QC sees, but as a read-only view for CSAs.
Acceptance: Show the same analysis data as the QC view (summary, scores, flags, transcripts) but fully read-only; if a QC manual summary exists it is visible to the agent but not editable; no edit, override or comment actions are available for CSA.

US5 - QC comments ('QC Feedback') - manual summary with coaching pointers
Goal: Capture manual QC guidance directly on the call.
Let QC add a short manual summary with coaching pointers in Call Details.
Acceptance: Provide a plain-text Manual summary field in Call Details for QC; saving requires explicit confirmation and on success the summary becomes visible to other roles after reload; failures show a readable error and do not change data; non-QC roles see the summary read-only; if the frozen API does not expose a write endpoint, the control is hidden and treated as not applicable.

US6 - Cross-role visibility of QC changes
Goal: Make sure everyone sees the latest QC updates.
Ensure QC changes become visible to other roles once persisted.
Acceptance: When the backend persists QC summaries (and overrides when present), other role views show the updated content after data reload; there are no realtime guarantees (reload is sufficient); the UI does not claim persistence or behaviour beyond what the contract guarantees.

US7 - Flags model - visualize and filter
Goal: Quickly recognise and filter by issue severity.
Display clear severity indicators and support severity-based filtering.
Acceptance: Each Calls Library row shows a severity indicator (for example Green/Yellow/Red) aligned with flag severity; Call Details shows a flags list with code and severity consistent with the list indicator; the 'Flagged' filter applies High/Medium/Low to the list; severity is not conveyed by colour alone and is always paired with text or icon.

US8 - Error and empty states
Goal: Never leave the user stuck or confused when there is no data or something fails.
Provide clear empty and error states while preserving user context.
Acceptance: Calls Library, Call Details and Reports display explicit empty states when no data matches; on API errors a readable message appears and current filters/inputs remain intact (no reset, no unexpected navigation); when an action is blocked the UI shows a human-readable reason and remains stable; unknown errors use a safe generic fallback.

US9 - Accessibility basics
Goal: Make the core flows usable with keyboard and assistive tech.
Keep basic accessibility in place for navigation, feedback and critical states.
Acceptance: Core actions (navigate list, open details, save QC summary) are operable via keyboard; focus is visible and tab order is logical with no keyboard traps; critical states are never conveyed by colour alone and always have a text/icon cue; status and error text is usable with assistive technologies and loading is visibly indicated when waits exceed roughly 500 ms.

US10 - Privacy and security baseline (personally identifiable information)
Goal: Avoid leaking PII and keep secrets out of the codebase.
Ensure UI content and configuration follow the privacy and secrets constraints.
Acceptance: The UI does not display identity-revealing fields; if such text appears in payloads, the UI renders 'redacted'; only the provided mocked audio/data are used (no real customer data); no secrets are committed to the repo and configuration uses environment variables with a checked-in example file; local dependency audit/static linting is run but no external scanners or monitoring tools are integrated into the MVP.

## Priority 2

US11 - Login and role choosing
Goal: Enter the app in a specific role without real authentication.
Use a simple role picker as the entry into role-specific views.
Acceptance: On app open, a role list is shown (QC, CSA, Supervisor, Viewer, Tenant Admin, Platform Admin disabled if out of scope); picking a role routes to that role's default entry point and switching roles returns to the picker; there is no SSO and no real RBAC and the picker does not grant backend privileges (frontend routing only).

US12 - Statistics with drill-through
Goal: See trends and jump into representative calls.
Provide a statistics view with filters and drill-through into Calls Library.
Acceptance: Statistics has filters for Date range, Company, Project and Agent; widgets show at least Average score, Percent flagged (overall and by type) and Top recurring issues; aggregations use Final score when present and AI score otherwise and the score source is indicated in the view; drill-through opens a prefiltered Calls Library and returning preserves the report's filters; exports (CSV/JSON) are reserved for P3.

US13 - Admin - Teams (conditional)
Goal: Maintain teams for assignment where the API supports it.
Allow tenant admins to manage teams when write endpoints exist.
Acceptance: If write endpoints exist, show Create and Delete with confirmation and update the list in place on success; if write endpoints do not exist, render a read-only list or hide Admin; errors are readable and do not reset the page; behaviour remains contract-first.

US14 - Admin - Agents (conditional)
Goal: Maintain agents so calls and uploads use valid identities where supported.
Allow tenant admins to manage agents in line with the contract.
Acceptance: Apply the same conditional write logic as for Teams; each agent shows name and team and the list allows filtering by team; on deletion, any affected UI shows a readable message if the agent is still referenced instead of failing silently.

US15 - Admin - Companies (conditional)
Goal: Maintain companies as reference data for calls and uploads.
Allow tenant admins to manage companies if the API supports it.
Acceptance: Apply the same conditional write logic as Teams/Agents; the list supports filtering and sorting by company name; company values are selectable in upload metadata when present; when the API provides a reference list, no free-text company values are used.

US16 - CSA - 'My calls' (conditional)
Goal: Let agents quickly review their own calls.
Provide a 'My calls' entry for CSA when the backend supports self-scope.
Acceptance: If the API supports a self-scope parameter, the CSA entry opens Calls Library prefiltered to "Agent: me"; if self-scope is not supported the CSA entry is hidden; Call Details for CSA is read-only and QC feedback is visible when present.

US17 - Viewer - charts only (no identity-revealing data)
Goal: Give client-side viewers safe, high-level insight.
Expose only aggregate charts with no sensitive details for the Viewer role.
Acceptance: Viewer sees the Statistics view only and has no access to call details, transcripts or audio; charts and labels contain no identity-revealing data; a clear "limited viewer mode" indicator is shown; any redacted detail views stay in P3.

US18 - Performance baseline
Goal: Keep the UI responsive according to the performance NFR.
Meet the core performance targets for Calls Library and main interactions.
Acceptance: Calls List becomes usable within 2.0 seconds after navigation; after API response, pagination and filter changes render within 1.0 second and show a loading state when rendering exceeds roughly 500 ms; for at least 95% of interactions, time from action to next paint is under 100 ms assuming the network baseline defined in the PRD.

US19 - Observability lite (if request IDs present)
Goal: Be able to trace key requests during the demo.
Provide a minimal way to see request identifiers where the API supports them.
Acceptance: If responses include a stable request identifier, it is logged for Calls Library, Call Details and Statistics requests and the most recent identifier is shown in Call Details (for example in a footer); if no identifier is provided by the API, this story is not applicable and is hidden.

US20 - User settings lite (read-only)
Goal: Let users see which profile or view they are using.
Expose a small, read-only user profile when the API allows it.
Acceptance: If a profile read endpoint exists, show read-only profile fields provided by the API; if absent, hide the User settings section entirely; UI labels are sourced from a strings file, with EN as default and ES only if assets are supplied; there is no language switcher and no uploads or edits in the MVP.

US21 - Health indicator (shell)
Goal: Give a quick signal that the app is alive.
Expose a simple health status in the shell backed by the health endpoint.
Acceptance: Read the health endpoint and show overall status in the shell; during the demo the status is green; if degraded, a readable "degraded" state is shown and the app remains usable; no third-party monitoring integration is added in the MVP.

## Priority 3 / 'Jokers'

US22 - QC manual score override ('Final score')
Goal: Let QC set the authoritative score when the contract allows.
Allow QC to override AI score with a Final score as an optional feature.
Acceptance: If override write endpoints exist, QC can set Final score with confirmation and an 'overridden' indicator appears in Call Details; after reload Calls Library shows both AI and Final score and sorting/indicators plus Statistics aggregations use Final when present; if no write endpoint exists, the override control is hidden and this story is not applicable; audit fields such as "last changed by" are shown only if present in the contract.

US23 - Automated coaching recommendations (per call, prototype)
Goal: Offer quick coaching hints without touching backend logic.
Show lightweight per-call coaching suggestions derived on the client.
Acceptance: Show short suggestions generated on the client from existing fields (for example scores/flags/summary), each with a simple "why" pointing to the fields used; label the block clearly as "Prototype" and hide it if signals are missing; there is no persistence, no backend writes and no contract changes.

US24 - Organization-level suggestive actions (prototype)
Goal: Surface simple team-level improvement ideas.
Provide high-level suggested actions based on aggregated issues.
Acceptance: Aggregate existing flags and scores using the current Statistics filters and surface the top 1-3 gaps with a transparent "why"; provide a way to drill into a prefiltered Calls Library view; label this as "Prototype" and keep all logic in the frontend without persistence or backend writes.

US25 - Simulated real-time playback (concept only)
Goal: Demonstrate the idea of guided playback without timestamps.
Offer a mocked step-through highlight sequence as a concept.
Acceptance: Provide a scripted, non-synced highlight sequence (for example a stepper over transcript segments) that does not control audio or rely on timestamps; label it clearly as "Concept only" and do not add any real time-aligned features or backend changes to the MVP.

US26 - Export Statistics as CSV/JSON
Goal: Allow offline sharing of aggregate stats.
Export the current Statistics view as downloadable files.
Acceptance: Export includes only the aggregates visible on screen with current filters applied and no identity-revealing data; provide CSV and JSON options with filenames that include basic filter context (for example date range); generation is frontend-only with no backend writes.

US27 - Critical alerts (UI emphasis only)
Goal: Help QC and supervisors triage critical calls faster.
Visually emphasize critical calls using existing scores and flags.
Acceptance: A "Critical" emphasis is shown in Calls Library rows and Call Details when red flags are present or score drops below the defined threshold; an optional "Show critical only" toggle filters the list accordingly; there are no notifications or webhooks and behavior remains UI-only.

US28 - Cost monitoring (read-only mock with transparent formulas)
Goal: Give a feel for cost at scale without real billing.
Show a simple cost panel based on visible, mocked formulas.
Acceptance: A panel displays frontend-computed cost estimates using visible formulas (for example calls × average duration × unit rate); it is labelled "Read-only mock" and uses no external data or billing; where any input is unavailable, the panel shows a placeholder instead of failing.

US29 - Responsive mobile summary
Goal: Keep key views usable on small screens.
Provide a condensed layout for mobile widths.
Acceptance: At small widths, Calls Library and Call Details render a single-column condensed layout without introducing new features; Statistics shows a compact summary (such as average score and percent flagged) instead of heavy charts; no separate mobile app or store work is introduced.

US30 - Gamification (light)
Goal: Increase engagement slightly without affecting QA results.
Add a very light, optional gamification surface based on existing data.
Acceptance: Show simple badges or streaks based on existing aggregates (for example "N calls improved week-over-week"); expose an opt-in toggle and label the feature as "Prototype"; there is no persistence, no impact on scores or official reporting and visual noise is kept minimal.

US31 - Agent notification counters for new QC comments (conditional)
Goal: Help agents see where new feedback appeared.
Show a counter for calls with new or updated QC feedback where possible.
Acceptance: If the API exposes an updated_at or similar version field for QC summaries, show a "New since last visit" counter and allow filtering those calls; if such fields do not exist, this story is not applicable and is hidden; there are no push notifications and awareness is session-level only.

US32 - Calls Library saved filters (local)
Goal: Make it easy to switch between common work contexts.
Allow users to save and re-apply filter sets locally.
Acceptance: "Save current filters" stores a named view locally (browser storage) and "Apply saved view" restores filters and sorting; users can rename or delete saved views locally; there is no backend storage and privacy is respected.

US33 - Client data access (charts by default; redacted details if available)
Goal: Let clients see performance safely.
Expose charts by default and redacted details only when the contract supports them.
Acceptance: In client mode, Statistics charts are exposed by default and no transcripts, audio or identity fields are shown; if the frozen API provides redacted lists/details and redacted audio endpoints, a read-only redacted view can be exposed, otherwise charts-only remains; a "Client mode" banner indicates restricted data and listening to calls is allowed only via redacted audio endpoints.

US34 - RBAC & SuperAdmin bootstrap (concept only)
Goal: Align on the post-hackathon access model.
Provide a conceptual RBAC and SuperAdmin bootstrap design.
Acceptance: Deliver a diagram or mock of roles, permissions and a "first user becomes SuperAdmin" bootstrap flow plus a short note on migration from role picker to RBAC; no runtime changes are made and the MVP remains role-picker based.

US35 - External monitoring / health (concept only)
Goal: Prepare for future external health checks.
Provide a short guide for wiring external monitoring to the health endpoint.
Acceptance: Add a README snippet with sample external checks against the health endpoint and expected statuses; no third-party integration is added to the code; the concept stays within hackathon limits and references the shell health behavior.

## Technical Enablers

TE1 - Runtime contract and mock backend
Shared runtime contract and mock backend usage.
Acceptance: Frontend (and any BFF) consumes only the frozen Dockerized backend via the documented endpoints; no endpoints, schemas or status codes are changed during the Hackathon; there is no direct database or file-store access and all data is taken from mocked responses.

TE2 - State management
Shared state and routing baseline.
Acceptance: Organize state management, routing and API clients so that Calls Library filters, selections and drill-through context are preserved between views without ad-hoc globals; environment and any allowed feature flags are read from configuration (for example environment variables) as described in the PRD.

TE3 - Testability and basic observability
Testability and minimal logging around critical screens and failures.
Acceptance: Provide deterministic attributes on critical views (Calls Library, Call Details including partial-data cases, Statistics) so simple checks can confirm that empty and error states render without crashing; surface readable messages to users on failures and concise logs for debugging; if response metadata such as request IDs exist they are logged, and if not this part is treated as not applicable.

TE4 - Build and runtime
Single straightforward path to build and run the MVP.
Acceptance: The application builds with a single documented command and runs locally against the mock backend with documented inputs and dependencies; switching between local and any cloud-test environment is done purely via configuration (for example environment variables/URLs) without code changes.
