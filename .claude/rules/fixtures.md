---
paths:
  - "src/fixtures/**/*.ts"
  - "src/providers/**/*.ts"
  - "src/factories/**/*.ts"
  - "src/builders/**/*.ts"
---

# Fixtures and Data Lifecycle — CORE Routing

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md. This file routes applicable work; it does not define competing engineering standards.

## 1. Required context
Read CORE/CORE.md and these applicable sources: CORE/TEST_DATA_RULES.md §§1–6; CORE/SECURITY_RULES.md §§1–4; CORE/ARCHITECTURE.md §3.
Use the task's approved expectations, current scope restrictions and assigned file ownership. Read referenced sections directly when needed; reuse unchanged context.

## 2. Review focus
Evaluate dependency graph; lifetime; account/data isolation; partial setup; safe cleanup; auth-state handling against the referenced owning rules. Findings must identify the violated CORE source and concrete affected behavior.
A checklist item is not proof of an automated check. Missing mandatory context blocks affected work, not independent defined work.

## 3. Handoff
Report resource ownership/lifetime, setup guarantees, cleanup disposition and safe evidence. Keep the handoff source-linked; do not copy full CORE documents.
Policy conflicts return to qa-architect for resolution; do not edit policy/configuration to bypass a finding.
