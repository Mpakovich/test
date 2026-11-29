# DEFINITION OF DONE — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Implementation acceptance
A test change is complete only when:
- Confirmed source expectations, objective, risk, applicability and level are traceable.
- Design covers applicable positive/negative/boundary/state/failure risks or records justified gaps.
- Implementation respects layer ownership, independent data, precise assertions and approved scope.
- Applicable CORE/QUALITY_GATES.md gates have actual evidence.
- Required targeted and impact-regression execution is accounted for; unperformed checks are explicit.
- Failures, flaky outcomes, unsafe/missing artifacts and residual risks are visible.
- Independent pre-PR verification addresses the actual candidate and source/configuration versions, with independent approved checks where applicable; unresolved blocking findings remain open. Later material changes require reverification.
- Owner decisions required by policy are recorded. No self-approved exception or invented approval.

## 2. Traceability record
Maintain, using the approved project format:
source path/link/version; existing case/requirement ID or Not provided; primary objective; expectation source; level/risk/techniques; applicability; data/preconditions; actions; assertions; cleanup; implementation path/title; review findings; execution/run reference; outcomes/attempts; gaps.
Do not invent external IDs. A local work identifier is explicitly local.
Coverage uses the confirmed applicable source set as denominator. Report designed, implemented, discovered, executed and stable coverage separately. Unknown scope means UNKNOWN coverage.

## 3. Defects and blocked cases
A correctly implemented failing test may be ACCEPTED when PRODUCT_BUG is confirmed with independent review, correct oracle, safe evidence and an explicit disposition of remaining gates. Its execution stays FAIL.
FLAKY cannot be counted as stable coverage. Acceptance of other independently verified work must not conceal it.
An unexecuted blocked case is NOT_RUN with reason BLOCKED. A ready code patch can be delivered while overall acceptance remains BLOCKED.
Never weaken or remove a valid test to meet a completion target.

## 4. Final handoff
Provide a concise, understandable report:
1. Implemented behavior and changed paths.
2. Requirement/case mapping and applicability.
3. Checks actually performed with result/evidence.
4. Test statuses, attempts and root-cause confidence separately.
5. Gaps, unperformed checks, blockers, residual risk and next responsible action.
6. Change acceptance: ACCEPTED, REJECTED or BLOCKED, with rationale.

Use CORE/TEST_DESIGN.md §10.3 for diagnostic/bug-ticket fields and §11 for execution status meanings; do not create competing definitions.
For QA without automation experience, explain necessary missing information in business terms; never ask them to invent selectors or implementation details.
No automatic external publication is implied.

## 5. Documentation acceptance
Documentation is review-ready when it is internally consistent, scoped, concise, source-linked and explicit about unimplemented controls.
Draft completion is not owner approval. Configuration and tool activation require their own authorized change.
