---
paths:
  - "src/dto/**/*.ts"
  - "src/models/**/*.ts"
  - "src/schemas/**/*.ts"
  - "src/mappers/**/*.ts"
---

# DTOs and Runtime Contracts — CORE Routing

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md. This file routes applicable work; it does not define competing engineering standards.

## 1. Required context
Read CORE/CORE.md and these applicable sources: CORE/ARCHITECTURE.md §2; CORE/DEPENDENCY_RULES.md §1; CORE/CODING_STANDARDS.md §§1, 5; CORE/ASSERTION_RULES.md §3.
Use the task's approved expectations, current scope restrictions and assigned file ownership. Read referenced sections directly when needed; reuse unchanged context.

## 2. Review focus
Evaluate contract version; request/response direction; missing/null distinctions; runtime validation; exact precision; explicit mapping against the referenced owning rules. Findings must identify the violated CORE source and concrete affected behavior.
A checklist item is not proof of an automated check. Missing mandatory context blocks affected work, not independent defined work.

## 3. Handoff
Report source contract, affected shapes, validation boundary and compatibility gap. Keep the handoff source-linked; do not copy full CORE documents.
Policy conflicts return to qa-architect for resolution; do not edit policy/configuration to bypass a finding.
