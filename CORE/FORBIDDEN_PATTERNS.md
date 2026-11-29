# FORBIDDEN PATTERNS — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Purpose
This is a review index, not a duplicate rule source. Owning documents define applicability and permitted exceptions. A match is a finding to resolve, not proof of every semantic violation.

| Prohibited pattern | Owning source |
| --- | --- |
| Invented oracle, external ID, result or coverage claim | CORE/TEST_DESIGN.md §§2.2, 11 |
| Unit/framework-unit or performance/load/stress/spike/soak/capacity testing | CORE/TEST_DESIGN.md §2.4.25 |
| Real consequential financial/risky action; unsafe setup/cleanup | CORE/SECURITY_RULES.md §2 |
| Assuming safety from environment name, UI label or HTTP method | CORE/SECURITY_RULES.md §§1–2 |
| Secret disclosure or unsafe trace/video/network collection | CORE/SECURITY_RULES.md §§3–4 |
| Fixed sleeps, force-click workarounds, detached promises, swallowed errors | CORE/CODING_STANDARDS.md §§2–3 |
| Arbitrary limits/retries, automatic skip/delete/quarantine of failures | CORE/TEST_DESIGN.md §9 |
| Focused test.only left in a change or unexplained missing cases | CORE/QUALITY_GATES.md §§2–3 |
| Generic truthiness, self-oracle, conditional required assertions | CORE/ASSERTION_RULES.md §§1, 6 |
| Status-only business checks or types substituted for runtime validation | CORE/ASSERTION_RULES.md §3 |
| Floating-point loss in exact contractual amounts | CORE/TEST_DESIGN.md §2.4.25 |
| Shared mutable data/order dependencies or broad destructive cleanup | CORE/TEST_DATA_RULES.md §§2–3 |
| Cycles/upward imports, UI-bound DTOs, duplicate layers or speculative wrappers | CORE/ARCHITECTURE.md; CORE/DEPENDENCY_RULES.md |
| Unapproved packages, lockfile/config/control changes | CORE/DEPENDENCY_RULES.md §§2–3 |
| Duplicated specs per suite/configuration without behavioral difference | CORE/ARCHITECTURE.md §4 |
| PASS after retries presented as stable PASS | CORE/TEST_DESIGN.md §§9, 11 |
| Product defect fixed by weakening a correct test | CORE/TEST_DESIGN.md §10.2 |
| Full-CORE reload for every role or copied competing policies | CORE/CORE.md §§3–4 |
| Self-approval, false check claims or accepted unverified work | CORE/DEFINITION_OF_DONE.md |

## 2. Resolution
Identify exact path/line or artifact, violated source, impact and smallest permitted correction.
Do not automatically rewrite, delete or skip tests based solely on pattern matching.
When the owner document permits an exception, record its explicit approval and scope. Prohibitions require an approved policy change, not an exception disguised as a run parameter.
