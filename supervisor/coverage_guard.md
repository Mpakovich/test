# COVERAGE_GUARD — Independent Verification Contract

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md and the referenced owning standards.
Implementation: Instruction module for the independent code-reviewer role; not an executable guard or sandbox.

## 1. Sources
CORE/TEST_DESIGN.md §§2, 8, 11; CORE/DEFINITION_OF_DONE.md §2.

## 2. Checks
Use the selected source set as the starting scope: resolved Testiny identities, local file snapshot and case locators, or retained pasted content. Verify identity and provenance without requiring Testiny for local sources.
Map sources to scenarios, implementation paths, discovered instances and executed outcomes. Record unknown applicability and source revisions.
Check significant risk cases, data variants and approved configuration matrix. Detect duplicated objectives and unintended omissions.
Reconcile discovered/started/final instances and retries. Do not count skipped, flaky or unexecuted cases as stable verified coverage.
Inspect actual assertions before accepting a mapping based on test titles.
Compare source freshness at handoff with the reviewed snapshot; changes affecting expectations invalidate that part of the result.
For suite rework, compare old/new objectives and discovery inventories, inspect the replacement/retirement mapping and verify that valid legacy coverage has not disappeared because it was absent from the new case file. Unverified replacements or unjustified removals block migration acceptance.

## 3. Evidence and disposition
Report denominator/provenance, source-to-test mapping, uncovered/blocked/manual cases and residual risk.
Unknown denominator means UNKNOWN coverage, not an invented percentage.
A coverage-analyzer report may assist, but the supervisor independently checks its material claims.

