# Claude Code — QA Automation

Use AGENTS.md as the shared workflow entry. Read it only if not already loaded; then follow its selective CORE routing. Do not import all documentation.

In an ordinary `claude` session, the primary agent implements and invokes one independent code-reviewer. Specialist invocations return their assigned result; they do not start the primary workflow or another reviewer.

Existing host permissions remain unchanged. .claude/settings.json registers command hooks; verify host loading using documentation/claude-setup.md before claiming runtime enforcement. Follow the foreground review/receipt contract in .claude/agents/code-reviewer.md. Finish changed work with exactly one matching line: `QA_RESULT: ACCEPTED`, `QA_RESULT: BLOCKED` or `QA_RESULT: REJECTED`. Codex does not run these hooks. Shell commands require the external owner policy; absent policy blocks commands, not read-only analysis.
