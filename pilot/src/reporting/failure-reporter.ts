import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Reporter, FullConfig, Suite, TestCase, TestResult, FullResult } from '@playwright/test/reporter';
import { digest, finalize, pilotRoot, runFolder, safeFile, writeJson } from './failure-bundle.ts';
import type { Manifest } from './failure-bundle.ts';

export default class FailureReporter implements Reporter {
  private folder = '';
  private source = '';
  private manifest: Manifest | undefined;
  private problem = false;
  private finished = new Set<string>();
  onBegin(config: FullConfig, suite: Suite): void {
    try {
      const runId = process.env['PILOT_RUN_ID'] ?? '';
      this.folder = runFolder(runId);
      if (config.shard || config.projects.length !== 1) throw Error('Pilot reporter supports one command/project, no shards');
      fs.mkdirSync(this.folder, { recursive: true });
      // Claim a unique logical run; do not overwrite a previous execution.
      fs.writeFileSync(safeFile(this.folder, 'failure-run.lock'), '', { flag: 'wx' });
      this.source = fs.readFileSync(path.resolve(pilotRoot, '../documentation/pilot/cases.md'), 'utf8');
      fs.writeFileSync(safeFile(this.folder, 'source-cases.md'), this.source, { flag: 'wx' });
      this.manifest = { schema: 1, runId, sourceHash: digest(this.source),
        build: digest(fs.readFileSync(path.join(pilotRoot, 'app/catalog.html'))), environment: 'synthetic loopback http://127.0.0.1:4179',
        complete: false, runStatus: 'running', discovered: suite.allTests().length, finished: 0, instances: [], issues: [] };
      this.checkpoint();
    } catch { this.problem = true; console.error('Failure reporter initialization failed; reporting gate BLOCKED.'); }
  }
  onTestEnd(test: TestCase, result: TestResult): void {
    const manifest = this.manifest;
    if (!manifest || this.problem) return;
    try {
      const caseId = test.title.match(/PILOT-\d{3}/)?.[0] ?? 'Not available';
      const key = `UI_${caseId.replaceAll('-', '_')}_${digest(test.id).slice(0, 12)}`;
      let instance = manifest.instances.find(i => i.key === key);
      if (!instance) {
        const block = this.source.split(`## ${caseId} —`)[1]?.split('\n## ')[0] ?? '';
        instance = { key, title: test.titlePath().join(' > '), project: test.parent.project()?.name || 'default', caseId,
          steps: block.match(/^Steps: (.+)$/m)?.[1] ?? 'Not available', expected: block.match(/^Expected(?: while open)?: (.+)$/m)?.[1] ?? 'Not available', attempts: [] };
        manifest.instances.push(instance);
      }
      const relative = `${key}/attempt-${result.retry}`, destination = safeFile(this.folder, relative);
      fs.mkdirSync(destination, { recursive: true });
      const files: string[] = [], gaps: string[] = [];
      const errors = result.errors.map(e => (e.message ?? 'Failure without message').slice(0, 16000));
      if (errors.length) {
        fs.writeFileSync(safeFile(this.folder, `${relative}/errors.txt`), errors.join('\n\n'), { flag: 'wx' });
        files.push(`${relative}/errors.txt`);
      }
      for (const name of ['screenshot.png', 'console.log', 'network.json', 'gaps.json']) {
        const attachment = result.attachments.find(a => a.name === name);
        if (!attachment) { if (name !== 'gaps.json') gaps.push(`${name}: unavailable (page/setup/capture may have failed)`); continue; }
        let data: Buffer;
        if (attachment.path) {
          const rel = path.relative(pilotRoot, attachment.path).split(path.sep).join('/');
          if (!rel.startsWith(`artifacts/${manifest.runId}/test-results/`)) throw Error('Unexpected attachment path');
          const source = safeFile(pilotRoot, rel);
          if (fs.statSync(source).size > 4 * 1024 * 1024) { gaps.push(`${name}: exceeds 4 MiB`); continue; }
          data = fs.readFileSync(source);
        } else if (attachment.body) data = attachment.body;
        else { gaps.push(`${name}: no attachment data`); continue; }
        if (data.length > 4 * 1024 * 1024) { gaps.push(`${name}: exceeds 4 MiB`); continue; }
        if (name === 'gaps.json') {
          const omitted: unknown = JSON.parse(data.toString('utf8'));
          if (!Array.isArray(omitted) || !omitted.every(item => typeof item === 'string')) throw Error('Invalid capture gaps');
          gaps.push(...omitted);
        }
        fs.writeFileSync(safeFile(this.folder, `${relative}/${name}`), data, { flag: 'wx' });
        files.push(`${relative}/${name}`);
      }
      instance.attempts.push({ retry: result.retry, status: result.status, errors, files, gaps });
      this.finished.add(test.id); manifest.finished = this.finished.size;
      this.checkpoint();
    } catch { this.problem = true; manifest.issues.push('Attempt evidence capture failed; original Playwright evidence retained'); this.checkpoint(); }
  }
  onError(): void { this.manifest?.issues.push('Runner error; consult retained runner logs'); }
  async onEnd(result: FullResult): Promise<{ status: FullResult['status'] }> {
    const manifest = this.manifest;
    if (!manifest) return { status: 'failed' };
    try {
      manifest.runStatus = result.status;
      manifest.complete = !this.problem && manifest.finished === manifest.discovered && !manifest.issues.length && !['interrupted', 'timedout'].includes(result.status);
      this.checkpoint();
      const report = finalize(manifest.runId);
      writeJson(safeFile(this.folder, 'failure-summary.json'), report);
      console.log(`Failure bundle: ${report.failedInstances} failed instances; complete=${report.complete}; ${report.archive ?? 'no ZIP required'}`);
    } catch { this.problem = true; manifest.complete = false; manifest.issues.push('ZIP finalization failed; safe originals retained. Run failures:finalize after diagnosis/recovery.'); this.checkpoint(); }
    return { status: this.problem ? 'failed' : result.status };
  }
  private checkpoint(): void { if (this.manifest) writeJson(safeFile(this.folder, 'failure-manifest.json'), this.manifest); }
}
