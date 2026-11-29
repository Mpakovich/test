/** PostToolUse records completed supervisor evidence; it cannot undo a tool call. */
import { input, initialize, isObject, safePath, secret, protectedFile, fingerprint, records, record, emit, fail } from './pre-tool-use.ts';

function textParts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(textParts);
  if (!isObject(value)) return [];
  // Only response text fields. Do not search request metadata for an approval marker.
  if (typeof value.text === 'string') return [value.text];
  if (value.content !== undefined) return textParts(value.content);
  return [];
}

async function main(): Promise<void> {
  const event = await input();
  if (event.hook_event_name !== 'PostToolUse' || typeof event.tool_name !== 'string' || !isObject(event.tool_input)) throw new Error('Event');
  initialize(event);
  const args = event.tool_input;
  if (['Write','Edit','MultiEdit','NotebookEdit'].includes(event.tool_name)) {
    const target = safePath(args.file_path ?? args.notebook_path, event.cwd);
    if (secret(target.relative) || protectedFile(target.relative)) {
      record(event, { kind: 'control-violation' });
      emit({ continue: false, stopReason: 'A protected path was modified. Action already occurred; owner review is required. No rollback was attempted.' });
      return;
    }
    // No regex lint pretending to prove semantic correctness. The actual disk
    // content is fingerprinted at supervisor entry/exit and at Stop.
    // Successful ordinary writes are silent. Candidate fingerprints already
    // invalidate stale review receipts; repeating a reminder adds context only.
  }
  if (['Agent','Task'].includes(event.tool_name) && args.subagent_type === 'code-reviewer') {
    const starts = records(event).filter(r => r.kind === 'review-start' && r.call === event.tool_use_id);
    const response = event.tool_response;
    const failed = isObject(response) && (response.isError === true || response.is_error === true);
    const matches = textParts(response).join('\n').match(/^QA_SUPERVISOR: (PASS|FAIL|BLOCKED)\s*$/gm) ?? [];
    const after = fingerprint();
    const valid = starts.length === 1 && starts[0]?.candidate === after && matches.length === 1 && !failed && args.run_in_background !== true;
    const decision = valid ? matches[0]?.trim().split(': ')[1] : 'BLOCKED';
    record(event, { kind: 'review', candidate: after, decision, call: event.tool_use_id });
    if (!valid) emit({ decision: 'block', reason: 'Supervisor receipt is missing, ambiguous, failed or stale. Use a foreground code-reviewer with one final QA_SUPERVISOR: PASS|FAIL|BLOCKED line. Do not claim acceptance.' });
    // Receipt captures a separate role response, not proof of its correctness.
  }
}
main().catch(() => fail('PostToolUse'));
