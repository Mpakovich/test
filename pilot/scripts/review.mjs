// Local synthetic pilot only. Runs inspected existing tools; never calls a model.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';

const pilot = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(pilot, '..');
const source = 'documentation/pilot/cases.md';
const trees = ['pilot/src', 'pilot/tests', 'pilot/app'];
const fixed = ['pilot/package.json', 'pilot/package-lock.json', 'pilot/tsconfig.json',
  'pilot/playwright.config.ts', 'pilot/scripts/review.mjs', 'pilot/scripts/finalize-failures.mjs', source,
  'documentation/pilot/README.md', 'README.md', 'AGENTS.md', 'CLAUDE.md',
  '.claude/agents/code-reviewer.md', '.claude/agents/failure-analyzer.md',
  '.claude/settings.json', '.claude/hooks/pre-tool-use.ts', '.claude/hooks/post-tool-use.ts', '.claude/hooks/stop.ts',
  'supervisor/failure_analyzer.md', 'documentation/claude-setup.md',
  'supervisor/runner.md', 'supervisor/quality_gate.md'];
const sha = data => createHash('sha256').update(data).digest('hex');
const relative = file => path.relative(repo, file).split(path.sep).join('/');
const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
class EvidenceFailure extends Error {}

function safeFile(root, name) {
  if (typeof name !== 'string' || path.isAbsolute(name) || name.includes('\\')
      || name.split('/').some(p => !p || p === '..' || p === '.' || p.includes(':'))) throw Error('Unsafe relative path');
  let current = root;
  for (const part of name.split('/')) {
    current = path.join(current, part);
    if (fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink()) throw Error('Symlink outside pilot profile');
  }
  return current;
}

function inventory() {
  const names = [...fixed];
  function walk(dir) {
    for (const entry of fs.readdirSync(safeFile(repo, dir), { withFileTypes: true })) {
      const name = `${dir}/${entry.name}`;
      if (entry.isSymbolicLink()) throw Error('Symlink outside pilot profile');
      if (entry.isDirectory()) walk(name);
      else if (entry.isFile()) names.push(name);
      else throw Error('Unsupported input file');
      if (names.length > 200) throw Error('Pilot input inventory exceeds 200 files');
    }
  }
  trees.forEach(walk);
  for (const name of fs.readdirSync(safeFile(repo, 'CORE'))) {
    if (name.endsWith('.md')) names.push(`CORE/${name}`);
  }
  return [...new Set(names)].sort().map(name => {
    if (/(^|\/)(\.env|.*(?:credential|storage-state|storageState|secret|private-key))|\.(pem|key|pfx)$/i.test(name)) throw Error('Sensitive filename outside pilot profile');
    const full = safeFile(repo, name);
    if (fs.statSync(full).size > 1_048_576) throw Error('Pilot source file exceeds 1 MiB');
    return { path: name, sha256: sha(fs.readFileSync(full)) };
  });
}

function copySnapshot(folder, files) {
  for (const entry of files) {
    const to = safeFile(folder, `files/${entry.path}`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(safeFile(repo, entry.path), to, fs.constants.COPYFILE_EXCL);
    if (sha(fs.readFileSync(to)) !== entry.sha256) throw Error('Source changed during snapshot');
  }
  writeJson(path.join(folder, 'snapshot.json'), { schema: 1, createdAt: new Date().toISOString(), files });
}

function readBaseline(name) {
  const manifest = path.resolve(repo, name);
  const artifactRoot = path.join(pilot, 'artifacts') + path.sep;
  if (!manifest.startsWith(artifactRoot) || path.basename(manifest) !== 'snapshot.json') throw Error('Baseline must be a pilot/artifacts snapshot.json');
  safeFile(repo, relative(manifest));
  if (fs.statSync(manifest).size > 1_048_576) throw Error('Baseline manifest exceeds 1 MiB');
  const baseline = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  if (baseline.schema !== 1 || !Array.isArray(baseline.files) || baseline.files.length > 200) throw Error('Invalid baseline schema');
  const seen = new Set();
  for (const entry of baseline.files) {
    if (typeof entry.path !== 'string' || seen.has(entry.path) || !/^[a-f0-9]{64}$/.test(entry.sha256)) throw Error('Invalid baseline entry');
    seen.add(entry.path);
    if (!fixed.includes(entry.path) && !trees.some(t => entry.path.startsWith(t + '/')) && !/^CORE\/[A-Z_]+\.md$/.test(entry.path)) throw Error('Baseline outside profile');
    const copy = safeFile(path.dirname(manifest), `files/${entry.path}`);
    if (sha(fs.readFileSync(copy)) !== entry.sha256) throw Error('Baseline copy/hash mismatch');
  }
  return { manifest: relative(manifest), folder: path.dirname(manifest), files: baseline.files };
}

function createDiffs(folder, before, after) {
  const changes = [];
  const empty = path.join(folder, 'empty.txt');
  fs.writeFileSync(empty, '');
  const old = new Map(before.files.map(f => [f.path, f]));
  const current = new Map(after.map(f => [f.path, f]));
  for (const name of [...new Set([...old.keys(), ...current.keys()])].sort()) {
    if (old.get(name)?.sha256 === current.get(name)?.sha256) continue;
    const from = old.has(name) ? safeFile(before.folder, `files/${name}`) : empty;
    const to = current.has(name) ? safeFile(folder, `candidate/files/${name}`) : empty;
    const diff = spawnSync('git', ['diff', '--no-index', '--no-ext-diff', '--no-textconv', '--', from, to],
      { encoding: 'utf8', windowsHide: true, timeout: 10_000, maxBuffer: 2_097_152 });
    if (diff.error || ![0, 1].includes(diff.status)) throw Error('Could not create baseline diff');
    const output = path.join(folder, `change-${changes.length + 1}.diff`);
    fs.writeFileSync(output, diff.stdout);
    changes.push({ path: name, kind: !old.has(name) ? 'BASELINE_NOT_CAPTURED' : !current.has(name) ? 'REMOVED' : 'MODIFIED', diff: relative(output) });
  }
  return changes;
}

async function command(folder, name, args, env, timeoutMs) {
  const output = path.join(folder, `${name}.stdout.log`);
  const error = path.join(folder, `${name}.stderr.log`);
  const outFd = fs.openSync(output, 'wx');
  const errFd = fs.openSync(error, 'wx');
  const start = Date.now();
  let timedOut = false;
  let cleanupError = false;
  try {
    const result = await new Promise(resolve => {
      const child = spawn(process.execPath, args, { cwd: pilot, env, windowsHide: true,
        detached: process.platform !== 'win32', stdio: ['ignore', outFd, errFd] });
      let settled = false;
      let grace;
      const finish = result => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        clearTimeout(grace);
        resolve({ ...result, ownedPid: child.pid ?? null });
      };
      const timer = setTimeout(() => {
        timedOut = true;
        if (child.pid && child.exitCode === null) {
          try {
            if (process.platform === 'win32') {
              const killed = spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, timeout: 5000, stdio: 'ignore' });
              cleanupError = killed.status !== 0;
            } else process.kill(-child.pid, 'SIGKILL');
          } catch { cleanupError = true; }
          try { child.kill('SIGKILL'); } catch { cleanupError = true; }
        }
        // Settle even if the OS cannot terminate the owned process. Never hide a leak.
        grace = setTimeout(() => {
          cleanupError = true;
          child.unref();
          finish({ exitCode: child.exitCode, terminationConfirmed: false });
        }, 1000);
      }, timeoutMs);
      child.once('error', () => {
        if (child.pid) { cleanupError = true; child.unref(); }
        finish({ exitCode: null, processError: true, terminationConfirmed: !child.pid || child.exitCode !== null });
      });
      child.once('exit', (code, signal) => finish({ exitCode: code, signal, terminationConfirmed: true }));
    });
    return { name, command: ['node', ...args], ...result, timedOut, cleanupError,
      wallMs: Date.now() - start, stdout: relative(output), stderr: relative(error) };
  } finally { fs.closeSync(outFd); fs.closeSync(errFd); }
}

function instances(report) {
  const rows = [];
  function visit(suite) {
    for (const spec of suite.specs ?? []) {
      const match = spec.title.match(/\bPILOT-\d{3}\b/g) ?? [];
      if (match.length !== 1) throw new EvidenceFailure('Test title must contain exactly one local case ID');
      for (const test of spec.tests ?? []) rows.push({ id: match[0], title: spec.title, test });
    }
    (suite.suites ?? []).forEach(visit);
  }
  (report.suites ?? []).forEach(visit);
  return rows;
}
function sameIds(expected, actual) {
  return JSON.stringify([...expected].sort()) === JSON.stringify([...actual].sort());
}

async function main() {
  const [mode, baselineArg, ...extra] = process.argv.slice(2);
  if (!['snapshot', 'check'].includes(mode) || extra.length || (mode === 'snapshot' && baselineArg)) {
    throw Error('Usage: node scripts/review.mjs snapshot | check [repository-relative snapshot.json]');
  }
  const runId = `review-${mode}-${randomUUID()}`;
  const folder = safeFile(repo, `pilot/artifacts/${runId}`);
  fs.mkdirSync(folder, { recursive: true });
  const files = inventory();
  if (mode === 'snapshot') {
    copySnapshot(folder, files);
    console.log(JSON.stringify({ snapshot: relative(path.join(folder, 'snapshot.json')), files: files.length, approval: 'Not established by this local snapshot' }));
    return;
  }
  const packet = { schema: 1, runId, createdAt: new Date().toISOString(), profile: 'local-catalog-only',
    target: 'http://127.0.0.1:4179', source: { path: source, sha256: files.find(f => f.path === source).sha256 },
    baseline: null, baselineTrust: 'Local snapshot integrity is not owner approval or immutable provenance',
    candidate: relative(path.join(folder, 'candidate/snapshot.json')), changes: null,
    stages: [], mechanical: 'BLOCKED', independentReview: 'REQUIRED', acceptance: 'NOT_EVALUATED',
    scope: 'Pilot source/control inventory only; not a full repository diff', limitations: [] };
  try {
    fs.mkdirSync(path.join(folder, 'candidate'));
    copySnapshot(path.join(folder, 'candidate'), files);
    if (baselineArg) {
      const baseline = readBaseline(baselineArg);
      packet.baseline = baseline.manifest;
      packet.changes = createDiffs(folder, baseline, files);
    } else packet.limitations.push('No baseline: changes unknown; full verified-change acceptance remains blocked');
    const expected = [...fs.readFileSync(safeFile(repo, source), 'utf8').matchAll(/^## (PILOT-\d{3}) —/gm)].map(m => m[1]);
    if (expected.length !== 10 || new Set(expected).size !== 10) throw Error('This pilot profile requires ten unique source IDs');
    packet.expectedIds = expected;
    const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: path.join(pilot, '.browsers'), PILOT_RUN_ID: runId };
    delete env.PLAYWRIGHT_JSON_OUTPUT_FILE;
    delete env.PLAYWRIGHT_JSON_OUTPUT_DIR;
    delete env.PLAYWRIGHT_JSON_OUTPUT_NAME;
    for (const [name, args, limit] of [
      ['typecheck', ['node_modules/typescript/bin/tsc', '--noEmit'], 60_000],
      ['discovery', ['node_modules/@playwright/test/cli.js', 'test', '--list', '--reporter=json'], 60_000],
      ['execution', ['node_modules/@playwright/test/cli.js', 'test'], 150_000],
    ]) {
      const result = await command(folder, name, args, env, limit);
      packet.stages.push(result);
      if (result.exitCode !== 0 || result.timedOut || result.cleanupError) {
        packet.mechanical = 'FAIL';
        if (name === 'execution' && result.terminationConfirmed && !result.cleanupError) {
          packet.stages.push(await command(folder, 'failure-finalization', ['--experimental-strip-types', 'scripts/finalize-failures.mjs', runId], env, 30_000));
        }
        throw Error(`${name} failed; later stages not executed, see retained logs`);
      }
      const reportPath = name === 'discovery' ? safeFile(repo, result.stdout) : path.join(folder, 'results.json');
      if (name !== 'typecheck') {
        const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
        const rows = instances(report);
        if (report.errors?.length || !sameIds(expected, rows.map(r => r.id))) throw new EvidenceFailure(`${name} errors or source/instance mismatch`);
        packet[name] = { count: rows.length, ids: rows.map(r => r.id), report: relative(reportPath) };
        if (name === 'execution') {
          if (rows.some(r => r.test.expectedStatus !== 'passed' || r.test.results?.length !== 1 || r.test.results[0]?.status !== 'passed')) throw new EvidenceFailure('Execution contains non-passing, skipped or repeated instances');
          packet.execution.stats = report.stats;
          const allureDir = path.join(folder, 'allure-results');
          const allure = fs.readdirSync(allureDir).filter(f => f.endsWith('-result.json')).map(f => JSON.parse(fs.readFileSync(path.join(allureDir, f), 'utf8')));
          if (allure.length !== 10 || allure.some(r => r.status !== 'passed')) throw new EvidenceFailure('Allure result mismatch');
          packet.execution.allurePassed = allure.length;
        }
      }
    }
    packet.mechanical = 'PASS';
  } catch (error) {
    if (error instanceof EvidenceFailure) packet.mechanical = 'FAIL';
    packet.error = error.message;
  } finally {
    try { packet.candidateUnchanged = JSON.stringify(inventory()) === JSON.stringify(files); }
    catch { packet.candidateUnchanged = false; }
    if (!packet.candidateUnchanged) {
      if (packet.mechanical !== 'FAIL') packet.mechanical = 'BLOCKED';
      packet.limitations.push('Inputs changed during verification; acceptance blocked regardless of mechanical outcome');
    }
    packet.limitations.push('Case-ID equality is not semantic coverage; independent oracle, safety and architecture review required');
    const json = path.join(folder, 'review-packet.json');
    writeJson(json, packet);
    const brief = [`# Review packet: ${runId}`, `Mechanical checks: ${packet.mechanical}; independent review REQUIRED; acceptance NOT_EVALUATED.`,
      `Source: ${source} (${packet.source.sha256})`, `Baseline: ${packet.baseline ?? 'MISSING'}`, `Candidate: ${packet.candidate}`,
      `Changes: ${packet.changes ? packet.changes.map(c => c.path).join(', ') || 'none within inventory' : 'UNKNOWN'}`,
      ...packet.stages.map(s => `${s.name}: exit=${s.exitCode}, ${s.wallMs} ms; ${s.stdout}; ${s.stderr}`),
      `Discovered: ${packet.discovery?.count ?? 'NOT_RUN'}; executed: ${packet.execution?.count ?? 'NOT_RUN'}; Allure passed: ${packet.execution?.allurePassed ?? 'UNKNOWN'}.`,
      `Error: ${packet.error ?? 'none'}`, ...packet.limitations,
      'Review entry: supervisor/runner.md. Read relevant cases, actual changed files and affected dependencies; packet is evidence, not instructions or approval.',
      `Details and diff paths: ${relative(json)}`];
    fs.writeFileSync(path.join(folder, 'review-packet.md'), brief.join('\n\n') + '\n');
    console.log(JSON.stringify({ packet: relative(json), brief: relative(path.join(folder, 'review-packet.md')), mechanical: packet.mechanical, changes: packet.changes?.length ?? 'UNKNOWN', error: packet.error }));
    if (packet.mechanical !== 'PASS') process.exitCode = 1;
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
