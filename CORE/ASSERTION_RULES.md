# ASSERTION RULES — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Oracle and objective
Each test has one primary objective and explicit mandatory PASS/FAIL conditions. Assertions may cover related consequences.
Expected values/states derive from approved requirements, contracts or owner instructions; observed behavior alone is insufficient.
Do not compute expected values using the same implementation under test, compare a value with itself, or silently update snapshots to match a defect.
Record unresolved contradictions; block affected assertions instead of choosing a convenient oracle.

## 2. UI assertions
Use web-first Playwright assertions on meaningful Locators for eventually visible/interactive state.
An immediate isVisible/isEnabled snapshot does not establish eventual readiness.
Assert the user-observable property required by the case: content, state, navigation, error, focus or other contracted outcome.
Visibility alone does not prove business completion, correct identity or absence of unintended effects.
Avoid fragile style/DOM-detail checks unless those details are the approved requirement.

## 3. API and integration assertions
Check exact contracted status, applicable headers and runtime-validated response structure, then relevant semantics/business outcome.
A 2xx response alone does not establish success. A TypeScript cast does not validate runtime JSON.
Distinguish missing/null/empty, numeric scale, units, ordering and uniqueness according to contract.
Verify cross-boundary effects through authorized observable interfaces and authoritative sources; dependent representations are not independent proof.
Record mock/real boundaries and compatibility limits.

## 4. Negative and integrity cases
Verify the exact rejection class/reason and relevant unchanged state or absence of side effects.
An arbitrary timeout, parser error, unavailable service or generic exception is not a successful negative test.
Use valid baseline setup and isolate the intended invalid condition.
Never create prohibited real effects merely to assert rollback or rejection.

## 5. Eventual consistency and time
Poll a named observable condition using approved bounds and consistency semantics. Preserve the last useful sanitized observation.
Do not use fixed delays, infinite polling or increasing limits until success. Repeated reads may themselves have effects; verify permitted interface behavior.
Use contractual time precision and tolerances. No arbitrary epsilon for money, deadlines or state transitions.

## 6. Composition and result validity
Reusable assertions are allowed when they expose a clear objective, typed input and useful diagnostics. Keep the primary expectation readable at spec level.
Soft assertions are allowed only when safe continuation is useful and every violation still causes FAIL.
Await every asynchronous assertion. No conditional omission, caught failure, unjustified truthiness, broad regex or relaxed matcher that hides a required difference.
Unreached assertions, skipped subjects and zero executed tests do not establish coverage.
Diagnostics identify expected/actual and source without leaking protected data; artifact handling follows CORE/SECURITY_RULES.md and CORE/TEST_DESIGN.md §10.3.
