# FAILURE_ANALYZER — Independent Verification Contract

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md and the referenced owning standards.
Implementation: Instruction module for the independent code-reviewer role; not an executable guard or sandbox.

## 1. Sources
CORE/TEST_DESIGN.md §§9–11; CORE/ASSERTION_RULES.md.

## 2. Procedure
Preserve the first failure and retry sequence. Determine whether setup, action, assertion, environment or cleanup failed using safe evidence.
Separate execution status from root-cause classification and acceptance.
Use PRODUCT_BUG, TEST_BUG, FRAMEWORK_BUG, ENVIRONMENT_ISSUE, TEST_DATA_ISSUE, CORE_VIOLATION or UNKNOWN only as supported by evidence.
FLAKY indicates instability, not an explanation. Do not add retries/timeouts or weaken a test to remove the symptom.
Unknown cause stays UNKNOWN with concrete hypotheses and a bounded proposed diagnostic.

## 3. Handoff
Return expected/source, observed facts, safe evidence references, uncertainty and next authorized action.
The primary session may invoke the existing failure-analyzer specialist for a concrete unresolved diagnosis and receives its result directly; this module does not spawn additional agents.
Repairs return to the writing engineer, followed by fresh independent verification.
A confirmed product defect does not convert a failing execution into PASS. Any exceptional acceptance follows CORE/DEFINITION_OF_DONE.md §3 and requires its explicit reviewed disposition.

