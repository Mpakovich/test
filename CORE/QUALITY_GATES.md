# QUALITY GATES — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Contract
Run only approved repository checks in order: static checks -> discovery -> targeted execution -> required regression -> independent review.
Each gate records command/check, scope, actual result, evidence and limitations. Gate status: PASS, FAIL, BLOCKED or NOT_APPLICABLE with rationale. These are gate outcomes, not test execution statuses.
Missing tools/configuration or unavailable evidence cannot produce PASS. Do not install tools or invent commands to satisfy a gate.

## 2. Mandatory gates
| Gate | Required evidence |
| --- | --- |
| G0 Scope and expectations | Source cases/contracts, objective, risk, applicability, gaps, allowed paths/actions |
| G1 Safety and readiness | Verified execution profile, accounts, safe effects, limits, cleanup/evidence policy |
| G2 Structural/static quality | Applicable approved formatting/type/lint/import checks; review of forbidden patterns and changed dependencies |
| G3 Discovery | Intended vs discovered case/project/parameter identities; no accidental duplicates, focus or omissions |
| G4 Targeted execution | Actual expected instances, outcomes/attempts, assertions reached, sanitized evidence |
| G5 Impact regression | Justified affected coverage and required approved regression results |
| G6 Reporting and traceability | Counts, failures/flakiness, sources, safe artifacts, gaps and classifications |
| G7 Independent verification | Fresh review of actual candidate, source expectations and evidence by a role other than the implementer, including independent approved checks where applicable |

No test.only in accepted changes. Unexpected skips, empty selection, unreached subjects and zero executed cases block execution acceptance.
G2 static success does not imply G4/G5 success. Unavailable automated structural checks require a reported gap and approved verification approach; do not call an undocumented manual substitute equivalent.

## 3. Failure and interruption
Retain original failure and all retry attempts. Classify root cause under CORE/TEST_DESIGN.md §10.2; unsupported conclusions remain UNKNOWN.
FLAKY is not stable coverage. Do not add retries or silently quarantine to pass a gate.
Interrupted/incomplete runs report discovered, started and final statuses separately; recorded failures remain failures per CORE/TEST_DESIGN.md §11.
Correct tests exposing confirmed PRODUCT_BUG may be accepted under CORE/DEFINITION_OF_DONE.md without changing FAIL into PASS.
Failed archive creation preserves safe originals and reports incomplete evidence.

## 4. Documentation-only work
For a policy/agent documentation change, verify required paths, references, ownership, contradictions, draft status and unaffected content.
Product discovery/execution/regression are NOT_APPLICABLE when no executable product behavior changed; this does not establish product coverage.
No unit/framework-unit tests may be introduced to verify the framework or these controls.
Hook placeholders, planned checks and absent supervisors are not implemented gates.

## 5. Decision
BLOCKED: mandatory evidence/prerequisites unavailable. REJECTED: unresolved violations in submitted work. ACCEPTED: applicable DoD satisfied with recorded review.
A budget limit ends investigation with an honest handoff, never a successful gate.

## 6. Pre-PR verification boundary
Independent verification must precede PR preparation/publication and final acceptance claims. An implementer's self-check is necessary evidence but does not satisfy this independent stage.
Bind the verification report to the reviewed candidate and source/configuration versions. Material changes invalidate affected conclusions and require reverification.
Unresolved blocking violations or missing mandatory evidence stop the ordinary PR path. Correct tests exposing confirmed product defects follow the explicitly reviewed disposition in CORE/DEFINITION_OF_DONE.md §3; their execution remains FAIL.
A satisfactory verification report permits the next authorized review stage; it does not authorize publication or replace human review.
Project-specific orchestration implements this policy outside CORE. Documented workflow requirements must not be represented as enforced CI/branch controls until those controls exist.
