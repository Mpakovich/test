---
paths:
  - "src/components/**/*.ts"
---

# Components — CORE Routing

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md. This file routes applicable work; it does not define competing engineering standards.

## 1. Required context
Read CORE/CORE.md and these applicable sources: CORE/ARCHITECTURE.md §§2–3; CORE/CODING_STANDARDS.md §§3, 6; CORE/DEPENDENCY_RULES.md §1.
Use the task's approved expectations, current scope restrictions and assigned file ownership. Read referenced sections directly when needed; reuse unchanged context.

## 2. Review focus
Evaluate root scope; stable identity; composition; independent instance state; absence of Page dependency or duplicate widget implementation against the referenced owning rules. Findings must identify the violated CORE source and concrete affected behavior.
A checklist item is not proof of an automated check. Missing mandatory context blocks affected work, not independent defined work.

## 3. Handoff
Report component responsibility, root contract, consumer paths and observed behavior. Keep the handoff source-linked; do not copy full CORE documents.
Policy conflicts return to qa-architect for resolution; do not edit policy/configuration to bypass a finding.
