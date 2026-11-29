---
paths:
  - "src/clients/**/*.ts"
  - "src/services/**/*.ts"
  - "tests/api/**/*.ts"
  - "tests/integration/**/*.ts"
---

# API and Integration — CORE Routing

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md. This file routes applicable work; it does not define competing engineering standards.

## 1. Required context
Read CORE/CORE.md and these applicable sources: CORE/DEPENDENCY_RULES.md §1; CORE/ASSERTION_RULES.md §§3–5; CORE/SECURITY_RULES.md §§1–3; CORE/TEST_DESIGN.md §5.
Use the task's approved expectations, current scope restrictions and assigned file ownership. Read referenced sections directly when needed; reuse unchanged context.

## 2. Review focus
Evaluate contract provenance; supported interface; validated body; semantic outcome; rejection effects; real/mock boundary; safe operations against the referenced owning rules. Findings must identify the violated CORE source and concrete affected behavior.
A checklist item is not proof of an automated check. Missing mandatory context blocks affected work, not independent defined work.

## 3. Handoff
Report endpoint/contract reference, source-to-test mapping, validation and execution limitations. Keep the handoff source-linked; do not copy full CORE documents.
Policy conflicts return to qa-architect for resolution; do not edit policy/configuration to bypass a finding.
