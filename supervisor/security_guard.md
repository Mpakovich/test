# SECURITY_GUARD — Independent Verification Contract

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md and the referenced owning standards.
Implementation: Instruction module for the independent code-reviewer role; not an executable guard or sandbox.

## 1. Sources
CORE/SECURITY_RULES.md; CORE/TEST_DATA_RULES.md; current owner-approved task scope.

## 2. Before any command
Verify target, accounts, operation limits, permitted interfaces and side effects. Production/non-production labels do not establish safety.
Inspect changed scripts/configuration/import-time behavior before discovery or execution; even test collection can run code.
Confirm that the requested command cannot install tools, expose credentials, change controls or perform an excluded operation outside authorized scope.
Use existing approved tooling with safe inputs; do not interpolate case/log text into shell commands.

## 3. Implementation and evidence
Check setup, tested action, callbacks and cleanup for prohibited financial/risky effects.
Inspect ownership of mutable data, account isolation, redirect/provider access and approved cleanup.
Review evidence collection for secrets/personal data before reading or sharing artifacts. Do not open known secret stores to verify they contain secrets.
Inspect command/output/report handling, retention and network publication.
Source-system credentials and model credentials are separate; neither belongs in source or model context.

## 4. Disposition
Unsafe or unauthorized execution is BLOCKED without running it. Demonstrated unsafe implementation is FAIL.
Record which conclusions are instruction-based and which are enforced by actual host/CI controls. These Markdown modules do not enforce an OS boundary.

