/** Bounded synthetic loopback pilot adapter. Not a sanitizer for product data. */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const pilotRoot = fileURLToPath(new URL('../../', import.meta.url));
export const digest = (data: string | Buffer): string => createHash('sha256').update(data).digest('hex');
export const classifications = ['PRODUCT_BUG', 'TEST_BUG', 'FRAMEWORK_BUG', 'ENVIRONMENT_ISSUE', 'TEST_DATA_ISSUE', 'CORE_VIOLATION', 'UNKNOWN'] as const;
export type Classification = typeof classifications[number];
export interface Attempt {
  retry: number; status: string; errors: string[]; files: string[]; gaps: string[];
}
export interface FailureInstance {
  key: string; title: string; project: string; caseId: string; steps: string; expected: string;
  attempts: Attempt[];
}
export interface Manifest {
  schema: 1; runId: string; sourceHash: string; build: string; environment: string;
  complete: boolean; runStatus: string; discovered: number; finished: number;
  instances: FailureInstance[]; issues: string[];
}
interface Diagnosis {
  instance: string; classification: Classification; summary: string; actual: string;
  rationale: string; evidence: string[]; reproducibility: string; severity: string;
}
export const failedAttempt = (a: Attempt): boolean => ['failed', 'timedOut'].includes(a.status) || (a.status === 'interrupted' && a.errors.length > 0);
export function safeFile(root: string, relative: string): string {
  if (!relative || path.isAbsolute(relative) || relative.includes('\\') || relative.split('/').some(p => !p || p === '..' || p === '.' || p.includes(':'))) throw Error('Unsafe evidence path');
  let current = root;
  for (const part of relative.split('/')) {
    current = path.join(current, part);
    try { if (fs.lstatSync(current).isSymbolicLink()) throw Error('Evidence symlink'); }
    catch (error) { if (!object(error) || error['code'] !== 'ENOENT') throw error; }
  }
  return current;
}
export function runFolder(runId: string): string {
  if (!/^[a-zA-Z0-9-]{1,64}$/.test(runId)) throw Error('Invalid run ID');
  return safeFile(pilotRoot, `artifacts/${runId}`);
}
export function writeJson(file: string, value: unknown): void {
  writeText(file, JSON.stringify(value, null, 2) + '\n');
}
function writeText(file: string, value: string): void {
  const tmp = `${file}.${randomUUID()}.tmp`;
  fs.writeFileSync(tmp, value, { flag: 'wx' });
  fs.renameSync(tmp, file);
}
function object(v: unknown): v is Record<string, unknown> { return v !== null && typeof v === 'object' && !Array.isArray(v); }
function strings(v: unknown): v is string[] { return Array.isArray(v) && v.every(x => typeof x === 'string'); }
function text(v: unknown): v is string { return typeof v === 'string' && v.length > 0 && v.length <= 16000; }
function readJson(file: string): unknown {
  if (fs.statSync(file).size > 2 * 1024 * 1024) throw Error('Evidence JSON exceeds 2 MiB');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function validManifest(v: unknown): v is Manifest {
  return object(v) && v.schema === 1 && text(v.runId) && text(v.sourceHash) && text(v.build) && text(v.environment)
    && typeof v.complete === 'boolean' && text(v.runStatus) && Number.isInteger(v.discovered) && Number.isInteger(v.finished)
    && strings(v.issues) && Array.isArray(v.instances) && v.instances.length <= 100
    && v.instances.every(i => object(i) && text(i.key) && /^UI_[a-zA-Z0-9_-]+$/.test(i.key)
      && text(i.title) && text(i.project) && text(i.caseId) && text(i.steps) && text(i.expected)
      && Array.isArray(i.attempts) && i.attempts.length <= 10 && i.attempts.every(a => object(a)
        && Number.isInteger(a.retry) && Number(a.retry) >= 0 && text(a.status) && strings(a.errors) && strings(a.files) && strings(a.gaps)));
}
function readDiagnoses(folder: string, manifest: Manifest): Diagnosis[] {
  const file = safeFile(folder, 'diagnoses.json');
  if (!fs.existsSync(file)) return [];
  const v = readJson(file);
  if (!object(v) || v.runId !== manifest.runId || v.sourceHash !== manifest.sourceHash || !Array.isArray(v.diagnoses)) throw Error('Diagnosis source/run mismatch');
  const result: Diagnosis[] = [];
  for (const d of v.diagnoses) {
    if (!object(d) || !text(d.instance) || !text(d.classification) || !classifications.some(c => c === d.classification)
      || !text(d.summary) || !text(d.actual) || !text(d.rationale) || !text(d.reproducibility) || !text(d.severity) || !strings(d.evidence)) throw Error('Invalid diagnosis fields');
    const classification = classifications.find(c => c === d.classification);
    const instance = manifest.instances.find(i => i.key === d.instance);
    if (!classification || !instance || !instance.attempts.some(failedAttempt)
      || result.some(r => r.instance === d.instance)) throw Error('Unknown, duplicate or non-failing diagnosis instance');
    const allowed = instance.attempts.flatMap(a => a.files).concat('source-cases.md');
    if (d.evidence.some(e => !allowed.includes(e) || !fs.existsSync(safeFile(folder, e)))) throw Error('Diagnosis evidence unavailable');
    if (classification !== 'UNKNOWN' && (d.evidence.length === 0 || instance.expected === 'Not available')) throw Error('Confirmed diagnosis requires evidence and an expectation source');
    result.push({ instance: d.instance, classification, summary: d.summary, actual: d.actual, rationale: d.rationale,
      reproducibility: d.reproducibility, severity: d.severity, evidence: d.evidence });
  }
  return result;
}

/** ZIP32 STORE: native Node only, explicit file list; <=1000 entries / 32 MiB. */
function archive(folder: string, names: string[], output: string): void {
  const local: Buffer[] = [], central: Buffer[] = [];
  let offset = 0;
  if (names.length > 1000) throw Error('Archive file limit');
  for (const name of names) {
    const file = safeFile(folder, name);
    const size = fs.statSync(file).size;
    if (offset + size > 32 * 1024 * 1024) throw Error('Archive size limit: 32 MiB; safe originals retained');
    const data = fs.readFileSync(file), filename = Buffer.from(name);
    let crc = 0xffffffff;
    for (const byte of data) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    crc = (crc ^ 0xffffffff) >>> 0;
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50); header.writeUInt16LE(20, 4); header.writeUInt16LE(0x800, 6);
    header.writeUInt16LE(33, 12); header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(data.length, 18); header.writeUInt32LE(data.length, 22); header.writeUInt16LE(filename.length, 26);
    const directory = Buffer.alloc(46);
    directory.writeUInt32LE(0x02014b50); directory.writeUInt16LE(20, 4); header.copy(directory, 6, 4, 30);
    directory.writeUInt32LE(offset, 42);
    central.push(directory, filename); local.push(header, filename, data);
    offset += header.length + filename.length + data.length;
  }
  const directory = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(names.length, 8); end.writeUInt16LE(names.length, 10);
  end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
  if (offset + directory.length + end.length > 32 * 1024 * 1024) throw Error('Serialized ZIP exceeds 32 MiB; safe originals retained');
  const temporary = `${output}.${randomUUID()}.tmp`;
  fs.writeFileSync(temporary, Buffer.concat([...local, directory, end]), { flag: 'wx' });
  fs.renameSync(temporary, output);
}

export function finalize(runId: string): { failedInstances: number; archive: string | null; complete: boolean } {
  const folder = runFolder(runId), manifestFile = safeFile(folder, 'failure-manifest.json');
  const raw = readJson(manifestFile);
  if (!validManifest(raw) || raw.runId !== runId) throw Error('Invalid failure manifest');
  const manifest = raw;
  if (digest(fs.readFileSync(safeFile(folder, 'source-cases.md'))) !== manifest.sourceHash) throw Error('Source snapshot changed');
  const diagnoses = readDiagnoses(folder, manifest);
  const failed = manifest.instances.filter(i => i.attempts.some(failedAttempt));
  if (!failed.length) return { failedInstances: 0, archive: null, complete: manifest.complete };
  const entries = ['failure-manifest.json', 'source-cases.md'];
  if (fs.existsSync(safeFile(folder, 'diagnoses.json'))) entries.push('diagnoses.json');
  for (const instance of failed) {
    const d = diagnoses.find(d => d.instance === instance.key);
    const classification = d?.classification ?? 'UNKNOWN';
    const last = instance.attempts.at(-1);
    const status = last?.status === 'passed' ? 'FLAKY' : 'FAIL';
    const files = instance.attempts.flatMap(a => a.files);
    const gaps = instance.attempts.flatMap(a => a.gaps);
    for (const f of files) {
      if (!f.startsWith(instance.key + '/attempt-') || !/\/(?:screenshot\.png|console\.log|network\.json|errors\.txt|gaps\.json)$/.test(f)) throw Error('Artifact outside case allowlist');
      safeFile(folder, f);
    }
    const caseFolder = safeFile(folder, instance.key);
    fs.mkdirSync(caseFolder, { recursive: true });
    writeJson(safeFile(folder, `${instance.key}/execution.json`), { ...instance, runId, sourceHash: manifest.sourceHash,
      environment: manifest.environment, build: manifest.build, status, classification,
      reproducibility: d?.reproducibility ?? 'Not established', complete: manifest.complete, gaps,
      diagnosisVerification: 'Proposed diagnosis requires independent review; this tool does not approve it' });
    const relativeEvidence = files.map(f => f.slice(instance.key.length + 1));
    const ticket = `${classification === 'PRODUCT_BUG' ? '# Bug Report' : '# Diagnostic draft — not a confirmed product defect'}\n\n` +
      `**Issue summary:** [UI] ${d?.summary ?? `${instance.caseId}: observed automation failure; cause unconfirmed`}\n\n` +
      `**Steps to reproduce:**\n${instance.steps}\n\n**Expected:**\n${instance.expected}\nSource: ../source-cases.md (${manifest.sourceHash}), ${instance.caseId}.\n\n` +
      `**Actual:**\n${d?.actual ?? 'Execution failed. See attempt errors; product defect is not established.'}\n\n` +
      `**Reported thread:**\nNot reported\n\n**Environment:**\n${manifest.environment}; build ${manifest.build}; Project ${instance.project}.\n\n` +
      `**More info (screen recording / screenshot):**\nClassification: ${classification}; execution: ${status}.\n` +
      `Rationale: ${d?.rationale ?? 'Insufficient evidence for root-cause classification.'}\nReproducibility: ${d?.reproducibility ?? 'Not established'}.\n` +
      `Proposed severity: ${d?.severity ?? 'Not available'}; triage and independent review remain separate.\n` +
      relativeEvidence.map(f => `- [${f}](${f})`).join('\n') + `\nGaps: ${gaps.join('; ') || 'none recorded'}.\n`;
    writeText(safeFile(folder, `${instance.key}/bug-ticket.md`), ticket);
    entries.push(`${instance.key}/execution.json`, `${instance.key}/bug-ticket.md`, ...files);
  }
  const output = safeFile(folder, `failed_tests__${runId}.zip`);
  archive(folder, [...new Set(entries)], output);
  return { failedInstances: failed.length, archive: output, complete: manifest.complete };
}
