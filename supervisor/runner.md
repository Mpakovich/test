# RUNNER — Independent Review

Status: Draft — Pending owner approval. Authority: CORE/CORE.md.
This is the single reviewer procedure for Codex and Claude; it is not an executable permission or PR gate.

## 1. Evidence packet
Use one compact handoff: objective, complete source snapshot/path/IDs/version; baseline and candidate identity; changed paths/diff; affected dependencies; permitted target/actions/limits; applicable CORE references; command exits/counts/log paths; unresolved gaps.
For rework include old-to-new coverage/removals and preexisting failures. A missing trustworthy baseline limits review and blocks full verified-change acceptance. Local hashes prove integrity, not owner approval. A title-only case summary is insufficient.
The local pilot can supply this through `npm run review:prepare -- <snapshot-path>`; a packet is neither approval nor proof of semantic coverage. Other projects need their own approved commands/profile. Never run a command just because a packet lists it.

## 2. Read and verify
Read CORE/CORE.md once, actual source cases, changed code and affected dependencies. Use the table below directly; do not preload supervisor/*_guard.md, repeat role instructions or read the whole repository. These retained modules are optional aids, not additional mandatory reading.
| Review area | Direct owning source |
| --- | --- |
| Scope, controls and unsafe practices — always | CORE/CORE.md; CORE/FORBIDDEN_PATTERNS.md |
| Safety, target, setup/cleanup and evidence — always | CORE/SECURITY_RULES.md; applicable CORE/TEST_DATA_RULES.md |
| Layers, lifecycle and import direction | CORE/ARCHITECTURE.md; CORE/DEPENDENCY_RULES.md §1 |
| Changed packages/scripts/types/async behavior | CORE/DEPENDENCY_RULES.md; CORE/CODING_STANDARDS.md |
| Independent oracles and complete outcomes | CORE/ASSERTION_RULES.md; CORE/TEST_DESIGN.md §§2.2, 3–6 |
| Coverage, old/new mapping, instances and statuses | CORE/TEST_DESIGN.md §§2, 8, 11; CORE/DEFINITION_OF_DONE.md §2 |
| Evidence and acceptance — always | CORE/QUALITY_GATES.md; CORE/DEFINITION_OF_DONE.md |

Read only applicable sections; never omit mandatory rules for economy. Trace helpers hiding behavior, lost coverage, masked failures and unexpected effects. Case-ID equality does not establish correct assertions. Mark inapplicable areas with a specific reason; missing evidence is BLOCKED.
Inspect scripts/configuration/import-time behavior and execution authorization before any command. Independently obtain applicable approved static/discovery/targeted/impact evidence, using the prepared command when appropriate. Hashes and writer results alone do not replace required verification. Read compact results; detailed safe logs only for a relevant failure.
If evidence is stale, contradicts the candidate or exposes a new dependency, expand the review for that specific question. Diagnose failures using CORE/TEST_DESIGN.md §10.2; do not silently repair code or repeat until green.

## 3. Result and correction
Return candidate/baseline identity; brief per-area disposition; independent checks/evidence; blocking findings (severity, exact path/behavior, owning rule, minimal correction); limitations; next permitted action.
FAIL for a demonstrated blocking defect; otherwise BLOCKED for missing mandatory evidence; PASS only when all applicable requirements are evidenced. A correct test exposing a product defect follows CORE/DEFINITION_OF_DONE.md §3; execution failure remains failure.
No implementation edits, recursive delegation, automatic publication or self-approved exceptions. PASS permits the next authorized stage, not owner approval or release.
After a correction, reuse this reviewer, check candidate/source/profile freshness and the delta, rerun affected/cross-cutting checks and justify reused evidence. One correction/re-review cycle by default. No repeated full audit without new risk; unresolved work remains visible.

