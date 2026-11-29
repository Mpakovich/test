TEST DESIGN — QA Automation Standard
Status: Compact English draft; Project Owner approval required. Priority: CORE/CORE.md. All CORE/ paths are relative to the repository root; read required documents directly at these paths. If a required document is missing, block the affected task; do not search for alternatives. Stack: TypeScript, Playwright, Allure. Scope: UI, API, Integration, E2E; other types require approval and must respect §2.4.25.
Norms: Unqualified requirements = MUST (mandatory); MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions. AI-, agent-, brand-, product-, domain-, provider- and environment-independent.
1. Purpose
Verify meaningful, independently observable behavior against approved expectations; violations must fail with evidence. SHOULD avoid irrelevant implementation details. MUST NOT create tests merely for metrics or to demonstrate helpers.
2. Requirements and Coverage
2.1. Analysis
Before creating/modifying tests, review requirements, acceptance criteria, available implementation and existing coverage. Identify pre/postconditions, expectations, applicable positive/negative/boundary cases, roles, permissions, states and constraints. Reuse existing Pages, Components, DTOs, Clients, Services, Fixtures and Flows; add missing components per CORE/ARCHITECTURE.md / CORE/DEPENDENCY_RULES.md.
2.2. Expectations
Use approved requirements, acceptance criteria, business rules, contracts or Project Owner instructions. Actual behavior alone is not an oracle. MUST NOT invent rules, formulas, states, limits, tolerances or PASS criteria. Record gaps/conflicts; if expectations are affected, mark the scenario BLOCKED and continue independent, defined scenarios.
2.3. Level selection
Choose the simplest effective level preserving meaningful coverage; no unjustified duplication within/across levels. API: interfaces, rules, validation, contracts; UI: visible behavior/interactions; Integration: component/system interaction; E2E: complete journeys across relevant boundaries. See §5.
2.4. Techniques and approaches
Algorithm: objective/expectation → existing coverage → level → risk → applicable techniques → authorization/limits → implementation. Use minimum sufficient coverage of requirements and risks; one test MAY cover multiple techniques. No tests solely to apply techniques. Record gaps, rationale and risk (§11); trace property, expectation source, conditions, data and effects (§3).
Modes: Risk-Based ALWAYS; others WHEN APPLICABLE; required approvals, isolation and limits missing = BLOCKED (continue independent permitted work). §2.4.25 always applies. CORE defines how; contracts define what/expected; configuration defines where/parameters.
2.4.1. Risk-Based Testing
- WHEN: Always; prioritize depth/order by likelihood and financial, regulatory, security, information, operational, data, availability and user impact.
- MUST: Assess each scenario using approved risk matrix if available. Guidelines: P0 critical loss/mandatory violation/unauthorized access/irreversible data loss/critical outage; P1 major key-process/integration disruption; P2 limited impact/workaround; P3 minor impact. Critical cases: applicable positive, negative, boundary, failure and state-integrity coverage. Record uncertain risk for approval.
- MUST NOT: Lower agreed priorities, omit critical coverage for speed or confuse automation priority with defect severity.
2.4.2. Equivalence Partitioning (EP)
- WHEN: Equivalent data/state/configuration classes.
- MUST: ≥1 representative per applicable valid/invalid class; cover meaningful interactions and differences in rules, permissions, formats, precision and effects.
2.4.3. Boundary Value Analysis (BVA)
- WHEN: Ranges, limits, thresholds, sizes, quantities, precision or time.
- MUST: Use contractual bounds, inclusivity, step and precision. Significant boundaries: min − step, min, min + step, max − step, max, max + step where applicable/representable; consider zero, empty/missing, overflow and special values. Justify reductions for lower risk.
2.4.4. Decision Table Testing
- WHEN: Outcome depends on condition combinations.
- MUST: Derive conditions/actions/expectations, precedence, conflicts, defaults and invalid combinations from requirements. Cover significant applicable rules, rejection and required absence of side effects; justify exclusions. MAY feed DDT.
2.4.5. Data-Driven Testing (DDT)
- WHEN: Same logical scenario, different data.
- MUST: Separate logic from typed datasets; use DTOs/Builders/Factories as needed. Independent datasets require separate setup and scenario results (§3.3).
- MUST NOT: Hide cases in complex branches or loops that lose independent results after failure.
2.4.6. State Transition Testing
- WHEN: State-dependent outcomes.
- MUST: Use confirmed, separate entity models; check valid/prohibited transitions, initial/terminal states, repeats, mistimed operations, effects and no unintended changes on rejection. Critical models: all applicable transitions or recorded gaps/risks.
- MUST NOT: Mix entity states with operation outcomes or invent transitions.
2.4.7. Model-Based Testing (MBT)
- WHEN: Complex sequences defined by state/rule/process models.
- MUST: Independent approved model; state/transition/critical-path coverage; bounded sequence length and case count; retain failing path, data and initial state. Tools require approval.
- MUST NOT: Copy product implementation as oracle.
2.4.8. Pairwise & Combinatorial Testing
- WHEN: Many parameter combinations.
- MUST: Identify permitted values/constraints; select pairwise/t-way by risk; verify achieved coverage.
- MUST NOT: Omit mandatory combinations, critical interactions or significant boundaries for optimization.
2.4.9. Property-Based Testing
- WHEN: Confirmed properties/invariants over generated data/actions.
- MUST: Independent invariant, supported product interface, applicable valid/invalid/boundary classes; bound generation, time, resources; isolate and preserve seed, parameters, path and minimized counterexample when available for replay.
- MUST NOT: Replace mandatory deterministic cases with random generation.
2.4.10. Metamorphic Testing
- WHEN: Confirmed relation between operation results; direct oracle difficult.
- MUST: Independent transformation/expected relation; control state, preconditions and nondeterminism; add direct assertions as needed.
- MUST NOT: Assume symmetry, monotonicity, reversibility or order independence without contract; matching results alone do not prove correctness.
2.4.11. Contract & Compatibility Testing
- WHEN: Interacting interfaces, systems, versions or formats.
- MUST: Approved contract version; runtime structure, required fields, types, values, statuses, errors, semantics and compatibility; report limitations.
- MUST NOT: Substitute TS types for runtime validation or mocks for proof of real-provider compatibility.
2.4.12. Fault Injection, Recovery & Resilience Testing
- WHEN: Dependency failure/degradation/recovery risk.
- MUST: Within approved isolation, simulate applicable timeout, delay, disconnect, error, malformed response and partial failure; check behavior/state/retry/recovery/consistency per contract. Server-to-server: suitable Mock/Stub, not browser interception alone. §2.4.25 applies.
- MUST NOT: Invent retry/fallback behavior.
2.4.13. Concurrency & Race Condition Testing
- WHEN: Competing shared resources/data or overlapping lifecycles.
- MUST: Control initial state, synchronization, participants and parameters; check outcomes, allowed order, final state, lost updates and unintended effects. Functional only in approved isolated QA/sandbox; preapprove concurrent requests, total operations, repetitions and duration; otherwise BLOCKED. Shared mutable data only within this scenario.
- MUST NOT: Treat Promise.all() as proof of a reproduced race, increase intensity to find limits or run load tests.
2.4.14. Idempotency Testing
- WHEN: Contract protects against repeated effects.
- MUST: Determine key/scope/lifetime/version/replay semantics; test sequential/concurrent repeats, ambiguous outcomes, conflicting data under same key and new permitted operations; verify final state/no unintended repeated effect.
- MUST NOT: Infer duplicates from entity ID alone or require identical HTTP status without contract.
2.4.15. Transaction Integrity & Atomicity Testing
- WHEN: Critical data/business-state change.
- MUST: Verify before/after state, contractual atomicity, no prohibited partial changes, related entities, cancellation/compensation/repetition/concurrency and independent calculation precision. Respect distributed consistency and permitted intermediate states; cover applicable positive, negative, boundary and failure cases.
- MUST NOT: Invent universal formulas or atomicity guarantees.
2.4.16. Data Integrity & Data Consistency Testing
- WHEN: Data storage, transformation, transfer or display across systems.
- MUST: Identify authoritative source/consistency model; verify fields, IDs, relations, precision, transformations, no loss/duplicate/unintended changes. Eventual consistency: §6. Internal API/DB only with approved architecture/access.
- MUST NOT: Treat dependent representations as independent evidence.
2.4.17. Time-Based & Temporal Testing
- WHEN: Time, deadlines, schedules or calendars affect behavior.
- MUST: Before/at/after boundaries, expiry, repeats, period transitions, applicable zones/DST/clock precision; approved time control; record initial time/zone.
- MUST NOT: Depend on incidental execution time, change shared clocks or invent tolerances.
2.4.18. Event-Driven & Asynchronous Testing
- WHEN: Events, callbacks, queues, streams or deferred processing.
- MUST: Message contract, correlation, processing, outcome/effects; applicable repeats, ordering, delay, loss, reconnect/recovery per contract. Bounded waits; preserve correlation IDs/sanitized diagnostics.
- MUST NOT: Equate receipt with completed business operation without required confirmation.
2.4.19. Authentication, Authorization & Isolation Testing
- WHEN: Identity, sessions, roles, permissions or access boundaries.
- MUST: Test allowed/denied actions, others' resources, modifications, expiration/revocation per access matrix; rejection without unintended changes/disclosure. Approved accounts/environments; CORE/SECURITY_RULES.md applies.
- MUST NOT: Expand security testing without approval.
2.4.20. Multi-Brand, Multi-Product & Configuration-Based Testing
- WHEN: Brand/product/provider/environment/flag/parameter differences.
- MUST: Determine applicability from config/contracts; reuse common behavior, isolate differences, check isolation/permitted shared state; record config and non-applicability (§8).
- MUST NOT: Assume shared backend or identical API/data/rules; copy tests or hide gaps via conditional skips.
2.4.21. Cross-Browser, Cross-Device & Platform Compatibility Testing
- WHEN: Platform-dependent behavior.
- MUST: Risk-based critical paths and actual differences per approved matrix (§8).
- MUST NOT: Claim untested platform coverage.
2.4.22. Localization & Internationalization Testing
- WHEN: Language, region or format affects behavior.
- MUST: Approved translations/fallback, number/date/currency formats, text direction and input where applicable; distinguish displayed/machine-readable values and preserve semantics.
- MUST NOT: Infer regulatory rules from language/region/currency alone.
2.4.23. Visual & Accessibility Testing
- WHEN: In approved scope.
- MUST: Approved baselines, stable environment, criteria and comparison rules; important states/errors/focus/keyboard interaction where applicable; new tools require approval.
- MUST NOT: Hide differences via tolerance, update snapshots for PASS alone, or claim complete accessibility from automation.
2.4.24. Migration & Backward Compatibility Testing
- WHEN: Version/schema/config/interface change.
- MUST: Approved versions/data/plan; verify preservation, supported contracts, repeated migration, recovery/rollback and before/after independent expectations. Destructive actions: isolated resources and cleanup/recovery plan.
- MUST NOT: Autonomously migrate production.
2.4.25. Scope & Restrictions (global)
- MUST NOT: Unit Tests (including framework tests); Performance, Load, Stress, Spike, Soak or Capacity Testing; related tools/scenarios/CI jobs. Such requests = OUT OF SCOPE; only an approved CORE scope change can alter this. No independent CORE or architecture-boundary changes.
- Only permitted levels/supported interfaces. Additional types/tools/dependencies require approval. Manual Exploratory is outside mandatory regression; MAY use Error Guessing for candidates, but only reproducible cases with confirmed expectations enter regression. Nondeterministic exploration is not coverage.
- No fixed feature/provider/UI technology list; stable observable interfaces; no fragile coordinate-based critical checks. External providers' internal algorithms excluded unless approved; verify product obligations at interface boundaries.
- Fault/destructive/risky checks require approval and isolation; Mock/Stub replaces dependency, never subject under test. MUST NOT disrupt real providers. §7 prohibits real financial/risky actions with real consequences.
- Ordinary functional tests, bounded concurrency and functional timeouts allowed. Respect approved worker/request/generation/duration/repetition limits; no independent increases. Resource-intensive/fault/concurrent/destructive checks lacking required limits or isolation = BLOCKED.
- Exact arithmetic: no imprecise JS number for contractual monetary/exact fractional quantities. Approved Decimal or bigint minor units; decimal strings for storage/transport, not arithmetic. Preserve precision in parsing, DTOs, generation, assertions; contractual scale/step/rounding/tolerance. MAY use number for safe integer counters or quantities not requiring exact fractional arithmetic.
3. Test Scenario Contract
3.1. Objective
One test = one primary objective, unambiguous expectation/PASS-FAIL criteria; related assertions allowed. Separate independent objectives. No dependence on other tests' order/results.
3.2. Structure
Preconditions, data, actions, expected result, assertions, applicable cleanup and evidence required; reuse components/config/reporting without duplicating implementation or metadata in specs (§4,6–7,10.3,11).
3.3. Naming
Stable, unique, informative English names matching assertions; separate names/results per parameterized case. Approved tags and existing requirement/case IDs if applicable. No invented external IDs, suite-based copies or duplicated scenario configuration (§8).
4. Scenario Structure and Playwright
4.1. Organization
Use AAA or Given–When–Then; specs read as business scenarios. Approved components/Fixtures (§2.1); await all Promise operations/assertions, including intentional concurrency; native Playwright synchronization. SHOULD use test.step for meaningful business/diagnostic stages, not elementary actions. MUST NOT put low-level UI/API/infrastructure in specs, use fixed delays instead of conditions or create valueless abstractions.
4.2. Arrange
Isolated setup via approved Fixtures/Factories/Builders/Services/API (§7); verify necessary setup succeeds without repeating fixture guarantees. SHOULD use API for auxiliary setup not under test.
4.3. Act
Use the tested interface and responsible components. No bypass/substitution/state change invalidating the test (§2.4.25).
4.4. Assert
Primary expectation and applicable related effects explicit; meaningful assertion names/readable at spec level (§6, CORE/ASSERTION_RULES.md).
4.5. Cleanup
Attempt required cleanup regardless of result via approved teardown/Fixtures. Preserve original failure; report cleanup errors separately. Never delete outside authorized scope or compromise other tests' isolation.
4.6. Authentication & Session Reuse
- Centralize authentication in approved Fixtures/components. Ordinary UI: valid Playwright storageState (or approved restoration for other storage); API: approved token/session mechanism. Minimize logins, monitor validity/lifetime; renew only when necessary within approved attempt limits; synchronize renewal across workers for the same state.
- Isolate state by environment, brand, account, role and applicable context. Independent Browser Context per UI test; separate accounts for parallel server-state mutations; isolate data within workers (§7).
- Login/Logout/Token Expiration/Session Management/access rejection: isolated sessions or guest contexts per objective; no automatic renewal masking tested behavior.
- Trusted components retrieve secrets securely; no token values exposed to agent, Git, logs, Allure or artifacts. Protect credentials/cookies/state per CORE/SECURITY_RULES.md.
- SHOULD: Supported API authentication for UI setup when valid; retain auth state only for the run.
- MUST NOT: Unnecessary per-test login, auth logic in specs, expired/revoked tokens in ordinary tests, incompatible/non-isolated sessions, security bypass or uncontrolled login/refresh attempts.
import { test, expect } from '../fixtures/test.fixture';
test('rejects registration with an invalid email', async ({ registrationPage }) => {
  await registrationPage.open();
  await registrationPage.submitWithEmail('invalid-email');
  await expect(registrationPage.emailValidationMessage).toBeVisible();
  await expect(registrationPage.registrationForm).toBeVisible();
});
Illustration only, not an existing contract: use real Fixtures/confirmed expectations; verify no entity was created when contract requires it and authorized evidence is available.
5. Design by Test Level
- UI: Observable user behavior; Pages/Components; stable semantic locators and approved Test IDs.
- API: Typed Clients/Endpoints/DTOs/Schemas; contractual status, relevant headers/body, business outcome, applicable invariants/effects/rejection reasons. Status alone does not prove business success; runtime validation per §2.4.11.
- Integration: Supported interfaces; identify real/simulated boundaries; data transfer, compatibility, state consistency and error handling.
- E2E: Complete business scenario within objective; final outcome and significant intermediate states; real interfaces/integrations under test.
- Specialized: §2.4. All levels: §§3–4, CORE/ARCHITECTURE.md, CORE/DEPENDENCY_RULES.md, CORE/ASSERTION_RULES.md; only necessary components.
6. Assertion Quality and Result Validity
- MUST: Specific expected value/state/outcome/observable behavior; independent oracle (§2.2); negative cases check exact expected rejection and applicable effects. UI: web-first assertions; async: bounded polling of specific condition.
- MUST NOT: Generic truthiness where precision is required; same implementation under test for actual/expected; unexpected errors as negative-case success; suppress, conditionally skip or unjustifiably weaken mandatory assertions.
- MAY: Soft assertions only if violations cause FAIL and continuation is safe/useful. Missing required assertions, unexpected skip, zero executed tests or unreached subject do not establish coverage. Details: CORE/ASSERTION_RULES.md.
7. Test Data, Fixtures and Isolation
- MUST: Synthetic, controlled, reproducible, traceable data; unique mutable entities as needed for independence; valid Factory/Builder defaults, explicit negative overrides; retain necessary inputs/seed/safe IDs. Explicit Fixture dependencies and predictable lifecycle. Authorized test accounts/data/resources only.
- MUST NOT: Shared mutable data between independent tests (only within approved concurrency scenario, §2.4.13); hidden global/mutable Fixture dependencies; real financial operations or other risky actions with real-world consequences.
- SHOULD: Test scope; worker scope MAY be used only with guaranteed isolation/cleanup. Setup/cleanup/auth: §§4.2,4.5,4.6. Details: CORE/TEST_DATA_RULES.md, CORE/SECURITY_RULES.md.
8. Device, Browser and Environment Coverage
- MUST: Approved matrix and Playwright Projects; reuse identical behavior, separate only significant feature/UI/contract differences. Approved configuration for brand/product/environment/device/browser/locale/currency/flags; report actual configuration. Verify actual target, resources, integrations, configuration and limits before execution; unknown/unconfirmed = BLOCKED.
- MUST NOT: Duplicate solely for config, independently expand matrix/limits (§2.4.25), guess values or switch environments, substitute emulation for physical device tests, disable mandatory assertions to hide differences, or run production tests without explicit Project Owner approval and approved safe execution policy.
- Applicability: §§2.4.20–2.4.22; security: CORE/SECURITY_RULES.md.
9. Reliability and Flaky Tests
- MUST: Follow §§3,4,6,7; approved retries/timeouts/workers; retain first failure and evidence; unchanged test passing on retry = FLAKY (§11), not root cause (§10.2). Verification after fix is a separate run. Investigate within approved resource/attempt limits.
- MUST NOT: Hide defects with retries, increase retries/timeouts/workers independently, automatically delete/disable/skip/quarantine unstable tests, or count FLAKY as stable coverage.
- Quarantine requires approval, reason, owner, review deadline and coverage impact.
10. Execution and Failure Analysis
10.1. Execution
Use approved repository commands/config; static checks → discovery (verify expected scope) → targeted tests → required regression; mandatory CORE/QUALITY_GATES.md checks. Report unperformed checks, blockers and limitations. MUST NOT independently change dependencies/config/limits for success, run excluded checks or claim unperformed checks passed.
10.2. Failure classification
Evidence only; unresolved root cause = UNKNOWN. FLAKY_TEST is instability, not root cause (§9).
Classification	Required action
PRODUCT_BUG	Preserve correct failing test, expected/actual and evidence. Never change product or weaken test to resolve defect.
TEST_BUG	Fix permitted test code; reverify.
FRAMEWORK_BUG	Fix authorized component; verify affected coverage.
ENVIRONMENT_ISSUE	Record issue; authorized retry or escalate.
TEST_DATA_ISSUE	Fix authorized data/setup; reverify.
CORE_VIOLATION	Block acceptance until resolved.
UNKNOWN	Record evidence, uncertainty and unresolved hypotheses; no confirmed defect claim.


Classification never replaces execution status; confirmed product defect does not invalidate a correct test.
10.3. Bug Report & Failure Artifacts
Archive: One automatic failed_tests__<run-id>.zip per logical run (local command or predefined CI run sharing run-id across commands, Projects, workers, shards). Include each instance with ≥1 failure (including FLAKY) in its own folder; attempts in attempt-0, attempt-1, etc. No failures = no ZIP. Preserve evidence during execution; consolidate after completion. On runner crash, attempt finalization collection; report incomplete/missing shards/artifacts and causes. If ZIP fails, retain safe originals and report error. Approved size/retention limits; never silently delete evidence.

Per-case contents:
- bug-ticket.md: English template below; confirmed PRODUCT_BUG = Bug Report; otherwise diagnostic draft with explicit classification, no confirmed defect claim.
- execution.json: full test title, Project, Environment, Build if available, run ID, parameterized case ID if applicable, attempt results, classification, existing requirement references and observed reproducibility if known.
- screenshot.png: required for UI failure if page available and safe; capture before cleanup/context closure; attach to corresponding Allure attempt.
- console.log: available sanitized UI console or authorized BE diagnostic logs; no fabricated server logs.
- network.json: available sanitized network evidence; BE/API: authorized request/response data instead of screenshot when no UI.
- video.webm: if needed for dynamic behavior and available/authorized; trace.zip/other artifacts per approved policy and safety.
  Justify missing mandatory/necessary artifacts.
Naming: Short clear English ticket [UI]/`[BE]` + observed issue; case folder UI_/`BE_` + short test-case name (e.g. UI_invalid_email_accepted, BE_duplicate_debit). UI = interface, BE = API/backend/server integration; mixed E2E = primary tested boundary, not guessed cause; record confirmed different cause in ticket. No secrets/personal data in names; full title in metadata. Unique run ID; folders unique per Project/scenario/parameters/execution (short stable collision suffix); no overwrite.

Example consolidated archive structure (illustration):
failed_tests__run-123.zip
├── UI_invalid_email_accepted/
│   ├── bug-ticket.md
│   ├── execution.json
│   ├── attempt-0/
│   │   ├── screenshot.png
│   │   ├── console.log
│   │   └── video.webm
│   └── attempt-1/
│       ├── screenshot.png
│       └── console.log
└── BE_duplicate_debit/
    ├── bug-ticket.md
    ├── execution.json
    └── attempt-0/
        ├── network.json
        └── console.log
Bug Ticket Template (MUST): Fields in order; short, specific, reproducible steps; confirmed facts only.
**Issue summary:** [UI] or [BE] Short issue description

**Steps to reproduce:**
- <step 1>
- <step 2>

**Expected:**
<confirmed expected behavior>

**Actual:**
<observed actual behavior>

**Reported thread:**
<existing thread URL or Not reported>

**Environment:**
<environment / build / brand / Project, as applicable>

**More info (screen recording / screenshot):**
<relative paths to available evidence in this test-case folder>
Issue summary: observed issue; flag unconfirmed diagnostic status. Expected: confirmed source if available. Actual: observed facts. More info: classification, reproducibility, proposed Severity with rationale for confirmed defect, relative artifact links. No invented thread/IDs/parameters/evidence; unknown = Not available / Not applicable; unpublished thread = Not reported. Severity/Priority per approved triage. No automatic external ticket publication implied.

Centralize screenshots, Allure attachments and ZIP in approved Reporter/Fixtures/Artifact Manager; never duplicate collection in specs. Sanitize/mask before saving/publishing (including video/traces/network/logs); exclude unsafe artifacts and record reason per CORE/SECURITY_RULES.md. Never expose secrets, fabricate/substitute evidence, conceal original error, archive tests without failures or generate separate ZIPs per test/Project/retry.
11. Reporting and Traceability
Use approved Playwright/Allure; preserve results and §10.3 artifacts. Report discovered vs executed counts, final test-instance statuses and attempts separately without double counting. Link existing requirement/case IDs if available; record coverage gaps, blockers, exceptions, residual risks and mock limitations. Protect artifacts per §10.3 / CORE/SECURITY_RULES.md.
MUST NOT invent results/evidence/IDs, hide failures/instability/unperformed checks, equate Pass Rate with sufficient coverage/release readiness, or claim full coverage without confirmed scope and traceability.
Test status	Meaning
PASS	All mandatory checks completed successfully; no preceding failure in retry sequence.
FAIL	Unsuccessful execution; no successful retry.
FLAKY	Unchanged test passed after failure in retry sequence.
SKIPPED	Skipped; reason recorded.
NOT_RUN	Not executed or interrupted without final result or recorded failure; reason recorded.


Report root cause (§10.2), instability (§9) and change acceptance (ACCEPTED/REJECTED/BLOCKED) independently. Unexecuted blocked case = NOT_RUN, reason BLOCKED. Report interruptions/incompleteness; recorded failure without successful retry remains FAIL. Acceptance never changes test status.
12. Review / Definition of Done
Verify applicable CORE requirements, pass mandatory CORE/QUALITY_GATES.md, provide results/evidence/classification/limitations, obtain independent review per approved process, satisfy CORE/DEFINITION_OF_DONE.md.
Unmet mandatory criteria block acceptance unless the rule allows an explicitly documented Project Owner-approved exception. No self-approved exceptions, override of prohibitions, or PASS for blocked/unverified/unreliable results. A confirmed PRODUCT_BUG permits acceptance of a correct test per DoD; test remains FAIL.