# ARCHITECTURE_GUARD — Independent Verification Contract

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md and the referenced owning standards.
Implementation: Instruction module for the independent code-reviewer role; not an executable guard or sandbox.

## 1. Sources
CORE/ARCHITECTURE.md; CORE/DEPENDENCY_RULES.md §1.

## 2. Checks
Trace changed components and their callers, including unchanged dependencies that determine behavior.
Verify responsibility, lifecycle and dependency direction; inspect aliases, re-exports, type-only and dynamic imports.
Check Page/Component ownership, fixture composition, transport/domain separation and absence of test imports into source layers.
Identify cycles, shared mutable globals, duplicated layers, speculative wrappers and tested-interface bypass.
Check reused code for compatibility with the actual case; reuse is not automatically correct.
Do not demand unused directories just to match an example tree.

## 3. Evidence and disposition
Provide the relevant import/call/lifecycle chain and owning rule. Use an approved dependency analyzer if one exists; otherwise describe the bounds of manual inspection.
A limited text scan cannot establish full dependency correctness. Unresolved dynamic boundaries are explicit gaps.

