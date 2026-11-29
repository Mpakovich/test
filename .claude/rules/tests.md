---
paths:
  - "tests/**/*.ts"
  - "src/assertions/**/*.ts"
  - "src/flows/**/*.ts"
---

# Test Scenarios — CORE Routing

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md. This file routes applicable work; it does not define competing engineering standards.

## 1. Required context
Read CORE/CORE.md and these applicable sources: CORE/TEST_DESIGN.md §§2.4.25, 3–6, 9–12; CORE/ASSERTION_RULES.md; CORE/QUALITY_GATES.md; CORE/DEFINITION_OF_DONE.md.
Use the task's approved expectations, current scope restrictions and assigned file ownership. Read referenced sections directly when needed; reuse unchanged context.

## 2. Review focus
Evaluate independent objective; oracle/source; data isolation; mandatory assertions; actual discovery/execution; retained failures and coverage gaps against the referenced owning rules. Findings must identify the violated CORE source and concrete affected behavior.
A checklist item is not proof of an automated check. Missing mandatory context blocks affected work, not independent defined work.

## 3. Handoff
Report case/objective mapping, actual checks, execution status, classification and acceptance separately. Keep the handoff source-linked; do not copy full CORE documents.
Policy conflicts return to qa-architect for resolution; do not edit policy/configuration to bypass a finding.
