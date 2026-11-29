# DEPENDENCY_GUARD — Independent Verification Contract

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md and the referenced owning standards.
Implementation: Instruction module for the independent code-reviewer role; not an executable guard or sandbox.

## 1. Sources
CORE/DEPENDENCY_RULES.md; CORE/CODING_STANDARDS.md §§1–2.

## 2. Checks
Inspect package manifests, lockfiles, compiler/runtime settings, scripts and changed imports against the baseline.
Confirm authorization, purpose, compatible versions, package-manager consistency and reproducible resolution for dependency changes.
Identify new postinstall scripts, remote executable downloads, disabled type/lint checks and unapproved tools.
Do not install/upgrade dependencies or execute package scripts as a side effect of inspecting them.
Check internal import direction under supervisor/architecture_guard.md; do not duplicate the same finding.

## 3. Evidence and disposition
Record exact changed package/configuration fields, approval reference and affected verification.
Unavailable tooling or compatibility evidence is BLOCKED where mandatory; a vulnerability claim requires evidence for the installed version and use.
Do not claim security audit coverage when no audit was performed.

