import { finalize } from '../src/reporting/failure-bundle.ts';

const [runId, ...extra] = process.argv.slice(2);
try {
  if (!runId || extra.length) throw Error('Usage: npm run failures:finalize -- <run-id>');
  const result = finalize(runId);
  console.log(JSON.stringify({ ...result, diagnosis: 'Requires independent review; no ticket published' }));
  if (!result.complete) process.exitCode = 1;
} catch {
  console.error('Failure finalization blocked: validate run ID, manifest, source snapshot, diagnosis and evidence paths. Originals retained.');
  process.exitCode = 1;
}
