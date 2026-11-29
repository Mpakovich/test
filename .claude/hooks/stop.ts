/** Stop checks candidate freshness and a separate supervisor receipt. No tests run here. */
import { input, initialize, baseline, fingerprint, records, emit, fail } from './pre-tool-use.ts';

async function main(): Promise<void> {
  const event = await input();
  if (event.hook_event_name !== 'Stop') throw new Error('Event');
  initialize(event);
  const current = fingerprint();
  const events = records(event);
  if (events.some(r => r.kind === 'control-violation')) {
    emit({ continue: false, stopReason: 'QA status: BLOCKED. A protected-path change requires owner review; the hook does not approve or revert it.' });
    return;
  }
  if (baseline(event) === current) return; // Informational/no-change turn.
  const message = typeof event.last_assistant_message === 'string' ? event.last_assistant_message : '';
  const disposition = message.match(/^QA_RESULT: (ACCEPTED|BLOCKED|REJECTED)\s*$/gm) ?? [];
  // A truthful blocked/rejected handoff may end: a Stop hook must not force
  // prohibited execution or endless retries just to obtain a green result.
  if (disposition.length === 1 && /QA_RESULT: (BLOCKED|REJECTED)/.test(disposition[0] ?? '')) return;
  const reviews = events.filter(r => r.kind === 'review' && r.candidate === current && typeof r.at === 'number');
  const latestTime = Math.max(-1, ...reviews.map(r => Number(r.at)));
  const latest = reviews.filter(r => r.at === latestTime);
  if (latest.length && latest.every(r => r.decision === 'PASS') && disposition.length === 1 && disposition[0]?.trim() === 'QA_RESULT: ACCEPTED') return;
  if (event.stop_hook_active === true) {
    emit({ continue: false, stopReason: 'QA status: BLOCKED. Required fresh supervisor PASS/completion evidence is still missing. Stopped without accepting the change to prevent a hook loop.' });
    return;
  }
  emit({ decision: 'block', reason: 'Candidate changed. Obtain independent foreground code-reviewer verification for the current files, then report QA_RESULT: ACCEPTED only with fresh PASS and CORE DoD evidence. Otherwise finish honestly with QA_RESULT: BLOCKED or QA_RESULT: REJECTED and explain missing checks. Do not run unsafe actions or invent results.' });
}
main().catch(() => fail('Stop'));
