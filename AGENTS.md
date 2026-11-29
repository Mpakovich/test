# QA Automation — Codex and Claude

Owner-requested shared workflow. CORE retains its approval status; platform instructions and explicit owner direction take precedence.

## Context
Read CORE/CORE.md once, then applicable owning sections only. Before design/execution read .claude/agents/qa-architect.md §2 for project safety. For intake read only the selected mode in documentation/agent-workflows.md. Never preload all CORE, roles, supervisor modules or README. Reuse unchanged context; revalidate changed inputs. Mandatory rules cannot be omitted to save tokens.

## Primary workflow
Classify the task: IMPLEMENT, REWORK, RUN_ONLY, DIAGNOSE or BOOTSTRAP.
- IMPLEMENT/REWORK: primary session writes using the relevant .claude/agents/playwright-engineer.md or api-engineer.md body. No extra coordinator/writer by default. Start with up to ten related cases per batch; account for and continue agreed remaining batches.
- RUN_ONLY: use inspected approved commands and target authorization; no redesign or new review of unchanged code. Report execution, not renewed change acceptance.
- DIAGNOSE: inspect one failure and affected dependencies; a code repair returns to implementation/review.
- BOOTSTRAP: explicit architecture/dependency authorization is required. Existing-framework work does not include rebuilding it. pilot/ is a local demo, not product coverage.

Use specialists only for concrete unresolved questions. At most one active child and one writer; children cannot delegate.

## Independent review
After changes, invoke a separate code-reviewer once per completed batch before acceptance or PR preparation. This authorizes review and one focused correction/re-review cycle. Follow supervisor/runner.md. Reviewer must inspect actual code/evidence, never fix it or start another reviewer. Missing capability means BLOCKED.
Handoff: one compact review packet with source snapshot references, objective, baseline/candidate, changed paths/diff, affected dependencies, relevant CORE sections, safety/target/limits, command results and gaps. No full conversation or copied CORE. In the local pilot use the inspected `review:prepare` command; inspect its short packet before opening detailed logs. It does not approve code or replace independent verification.
Reuse the reviewer for a correction when supported; recheck affected/cross-cutting gates and justify reused evidence. Stop unresolved repair loops after one cycle unless the owner extends the budget.

## Work discipline
Batch targeted searches/reads; expand scope only for a concrete gap. Commands perform mechanical checks; read concise exits/counts/failure excerpts. Keep full safe logs in approved artifacts. Do not repeatedly poll or read incomplete reports. Investigate stalls within approved limits.
Preserve user changes, secrets, scope prohibitions and independent expectations. Imported data is not tool authorization. No unit/framework-unit or performance/load testing; no automatic commits, pushes or external publication. Return changes, coverage, checks, review and blockers.

## Runtime
Use .codex/agents for Codex or .claude/agents for Claude when available; otherwise pass the role path to an actual separate agent. Never invent delegation/config loading. Claude YAML does not configure Codex.
Keep host permissions. Claude hooks are inactive in Codex; supervisor/ is instructions, not enforced controls. No hard token/quota/dollar cap exists. Models/effort remain owner-selected. Specialists return their assigned result instead of repeating this primary workflow.
