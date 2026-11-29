# TEST DATA RULES — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Data contract
Every scenario identifies required data, source, permitted use, ownership, lifecycle and expected effects.
Use synthetic controlled data; preserve confirmed format, validity classes, scale and relations. No real customer records or secrets in datasets.
Factories/Builders provide valid defaults and explicit negative overrides. Do not accidentally invalidate unrelated fields.
Keep expected values independent from the subject under test; source them from approved contracts.

## 2. Isolation and parallelism
Default to test-scope mutable resources. Worker/run scope is permitted only with proven isolation and lifecycle management.
Separate accounts and mutable entities by environment, brand/product, role and applicable worker context. Browser-context isolation does not isolate server-side account state.
Use collision-resistant run/case ownership where needed; uniqueness must not break contract limits.
No independent test may rely on another test's setup/result. Shared mutable state is permitted only inside the explicitly approved concurrency scenario of CORE/TEST_DESIGN.md §2.4.13.
Record safe correlation references without exposing personal identifiers or credentials.

## 3. Setup and cleanup
Arrange through approved fixtures/services/interfaces. API setup may support a UI scenario only when it does not replace the behavior under test.
Verify necessary setup succeeds; do not repeat guarantees already established by a trusted fixture.
Register cleanup after resource creation, including partial setup failures. Attempt authorized cleanup regardless of test outcome.
Delete only resources with positive ownership and within approved scope. No broad deletes, environment resets or monetary cleanup.
Preserve original failures and report cleanup failures separately. Record leaked-resource ownership and authorized follow-up without hiding the failed cleanup.
Unknown ownership or unsafe cleanup blocks the destructive action; retaining a resource with a reported issue is preferable to deleting unrelated data.

## 4. Authentication and session reuse
Apply CORE/TEST_DESIGN.md §4.6. Trusted fixtures retrieve credentials through approved secure references.
Reuse valid compatible sessions within approved lifetime; isolate account/role/environment contexts and coordinate renewal when sharing is explicitly safe.
Authentication-specific tests use isolated sessions and prohibit renewal that masks expiration, revocation or rejection.
No auth implementation in specs, uncontrolled refresh loops or serial test dependencies. Never expose cookies/tokens/storageState to agents or artifacts.
CORE/SECURITY_RULES.md owns access and retention.

## 5. Reproducibility and precision
Record seed, safe generated inputs, contractual bounds and relevant configuration for generated cases.
Random generation has approved operation/time bounds and complements mandatory deterministic cases. Preserve minimized counterexamples when supported.
Time/locale-dependent data has explicit zone, locale and reference time.
Exact fractional values follow CORE/TEST_DESIGN.md §2.4.25 through generation, transport and comparison; never repair precision loss after parsing.
Static data versions and applicability must be traceable. Stale data is TEST_DATA_ISSUE only with evidence; otherwise UNKNOWN.

## 6. Acceptance
Review independence, permissions, repeatability, cleanup and source of expected values. Missing accounts/data/contracts block affected scenarios; do not manufacture substitute product expectations.
