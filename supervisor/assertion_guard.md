# ASSERTION_GUARD — Independent Verification Contract

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md and the referenced owning standards.
Implementation: Instruction module for the independent code-reviewer role; not an executable guard or sandbox.

## 1. Sources
CORE/ASSERTION_RULES.md; CORE/TEST_DESIGN.md §§2.2, 3–6.

## 2. Checks
Map each scenario objective to its confirmed source expectation and mandatory assertions.
Inspect assertion helpers, fixtures and execution paths for missing/unreached conditions, conditional omissions or caught failures.
Check web-first UI assertions, runtime API validation, semantic outcomes and exact negative rejection plus applicable absence of effects.
Verify independence of expected values, precision, supported tolerances and bounded eventual consistency.
Check async awaits and that soft assertions still fail the test.
Reject trivial/self comparisons and status-only checks presented as complete business coverage.

## 3. Evidence and disposition
For each gap identify the source expectation and actual assertion/path.
An assertion count or presence of expect() does not establish correctness. Where the source expectation is missing, use BLOCKED rather than inventing it.

