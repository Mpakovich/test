/**
 * PreToolUse and shared hook utilities. Node >=22.15, --experimental-strip-types.
 * These controls are a bounded workflow safeguard, not an OS security boundary.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Dict = Record<string, unknown>;
export type Event = Dict & { session_id: string; cwd: string };
export const root = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'));
export const isObject = (v: unknown): v is Dict => v !== null && typeof v === 'object' && !Array.isArray(v);
export const sha = (v: string | Buffer): string => createHash('sha256').update(v).digest('hex');
export function emit(v: unknown): void { process.stdout.write(JSON.stringify(v) + '\n'); }
export function fail(event: string): void {
  // Never echo payloads or exceptions: they can contain credentials.
  if (event === 'PreToolUse') deny('QA hook could not validate the action. Check runtime/configuration locally.');
  else emit({ continue: false, stopReason: 'QA hook validation failed. Task remains BLOCKED; inspect configuration without exposing secrets.' });
}
export async function input(): Promise<Event> {
  const chunks: Buffer[] = []; let size = 0;
  for await (const raw of process.stdin) {
    const chunk = Buffer.from(raw);
    if ((size += chunk.length) > 8 * 1024 * 1024) throw new Error('Payload limit');
    chunks.push(chunk);
  }
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!isObject(value) || typeof value.session_id !== 'string' || !value.session_id || typeof value.cwd !== 'string') throw new Error('Input');
  const result = value as Event;
  safePath('.', fs.realpathSync(result.cwd));
  return result;
}
export function safePath(value: unknown, cwd: string): { absolute: string; relative: string } {
  if (typeof value !== 'string' || !value || value.includes('\0')) throw new Error('Path');
  const absolute = path.resolve(cwd, value), rel = path.relative(root, absolute);
  if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel) || rel.includes(':')) throw new Error('Outside root');
  let cursor = root;
  for (const part of rel.split(path.sep).filter(Boolean)) {
    cursor = path.join(cursor, part);
    try { if (fs.lstatSync(cursor).isSymbolicLink()) throw new Error('Link'); }
    catch (error) { if (!isObject(error) || error.code !== 'ENOENT') throw error; }
  }
  return { absolute, relative: rel.split(path.sep).join('/') };
}
export function secret(relative: string): boolean {
  return relative.split('/').some(p => p !== '.env.example' && (
    /^(?:\.env(?:\..*)?|\.auth|auth-state|storage-state|storageState|secrets?|credentials?|\.ssh|\.aws|\.git)$/i.test(p)
    || /\.(?:pem|key|p12|pfx)$/i.test(p) || /^(?:settings\.local\.json|\.mcp\.json)$/i.test(p)));
}
export function protectedFile(relative: string): boolean {
  return /^(?:CORE|\.claude|\.codex|\.agents|supervisor|\.git|\.github)(?:\/|$)/i.test(relative)
    || /(?:^|\/)(?:package(?:-lock)?\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|tsconfig[^/]*\.json|playwright\.config\.[^/]+|eslint\.config\.[^/]+|\.npmrc|\.gitignore|AGENTS\.md|CLAUDE\.md)$/i.test(relative);
}
const ignored = new Set(['.git','.browsers','node_modules','artifacts','reports','test-results','playwright-report','allure-results','allure-report']);
export function fingerprint(): string {
  const hash = createHash('sha256'); let count = 0, bytes = 0;
  function walk(directory: string, prefix = ''): void {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      const rel = prefix + entry.name, full = path.join(directory, entry.name);
      if ((entry.isDirectory() && ignored.has(entry.name)) || secret(rel)) continue;
      if (entry.isSymbolicLink()) throw new Error('Snapshot link');
      if (entry.isDirectory()) { walk(full, rel + '/'); continue; }
      if (!entry.isFile()) throw new Error('Special file');
      if (++count > 12000 || (bytes += fs.statSync(full).size) > 128 * 1024 * 1024) throw new Error('Snapshot limit');
      hash.update(rel).update('\0').update(sha(fs.readFileSync(full))).update('\0');
    }
  }
  walk(root); return hash.digest('hex');
}
export function stateDir(event: Event): string {
  const dir = path.join(os.tmpdir(), 'qa-hooks-' + sha(root + '\0' + event.session_id));
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (fs.lstatSync(dir).isSymbolicLink()) throw new Error('State link');
  return dir;
}
export function record(event: Event, data: Dict): void {
  fs.writeFileSync(path.join(stateDir(event), randomUUID() + '.json'), JSON.stringify({ ...data, at: Date.now() }), { flag: 'wx', mode: 0o600 });
}
export function records(event: Event): Dict[] {
  const dir = stateDir(event), names = fs.readdirSync(dir);
  if (names.length > 20000) throw new Error('State limit');
  return names.filter(n => /^[a-f0-9-]+\.json$/.test(n)).map(n => {
    const p = path.join(dir, n);
    if (fs.lstatSync(p).isSymbolicLink() || fs.statSync(p).size > 8192) throw new Error('Invalid state');
    const value: unknown = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!isObject(value)) throw new Error('Invalid state'); return value;
  });
}
export function baseline(event: Event): string {
  const p = path.join(stateDir(event), 'baseline');
  if (fs.lstatSync(p).isSymbolicLink()) throw new Error('Baseline link');
  const value = fs.readFileSync(p, 'utf8');
  if (!/^[a-f0-9]{64}$/.test(value)) throw new Error('Baseline');
  return value;
}
export function initialize(event: Event): void {
  const p = path.join(stateDir(event), 'baseline');
  if (fs.existsSync(p)) { baseline(event); return; }
  try { fs.writeFileSync(p, fingerprint(), { flag: 'wx', mode: 0o600 }); }
  catch (error) { if (!isObject(error) || error.code !== 'EEXIST') throw error; }
}
function policy(): { commands: unknown[]; tools: string[] } {
  const source = process.env.QA_HOOK_POLICY_FILE;
  if (!source) return { commands: [], tools: [] };
  if (!path.isAbsolute(source)) throw new Error('Policy path');
  const real = fs.realpathSync(source), rel = path.relative(root, real);
  if (!(rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel))) throw new Error('Policy inside project');
  if (fs.statSync(real).size > 65536) throw new Error('Policy size');
  const value: unknown = JSON.parse(fs.readFileSync(real, 'utf8'));
  if (!isObject(value) || !Array.isArray(value.commands) || !Array.isArray(value.tools)
    || !value.tools.every((t: unknown) => typeof t === 'string' && /^mcp__[a-zA-Z0-9_]+$/.test(t))) throw new Error('Policy');
  return { commands: value.commands, tools: value.tools as string[] };
}
function deny(reason: string): void {
  emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });
}
async function main(): Promise<void> {
  const event = await input();
  if (event.hook_event_name !== 'PreToolUse' || typeof event.tool_name !== 'string' || !isObject(event.tool_input)) throw new Error('Event');
  initialize(event);
  const name = event.tool_name, args = event.tool_input;
  if (['Write','Edit','MultiEdit','NotebookEdit'].includes(name)) {
    const target = safePath(args.file_path ?? args.notebook_path, event.cwd);
    if (secret(target.relative) || protectedFile(target.relative)) return deny('Protected policy/configuration or sensitive file; use separate owner maintenance.');
    const diagnosis = /^pilot\/artifacts\/[a-zA-Z0-9-]{1,64}\/diagnoses\.json$/.test(target.relative);
    if (!diagnosis && !/^(?:(?:src|tests|test-data|documentation)|pilot\/(?:src|tests))(?:\/|$)/.test(target.relative)) return deny('Write is outside implementation paths or the pilot diagnosis handoff.');
  } else if (name === 'Read') {
    if (secret(safePath(args.file_path, event.cwd).relative)) return deny('Sensitive path cannot enter model context.');
  } else if (name === 'Grep') {
    const target = safePath(args.path ?? '.', event.cwd);
    if (secret(target.relative) || !fs.statSync(target.absolute).isFile()) return deny('Grep requires one explicit non-sensitive file; locate names with Glob first.');
  } else if (name === 'Glob') {
    safePath(args.path ?? '.', event.cwd);
    if (typeof args.pattern !== 'string' || path.isAbsolute(args.pattern) || args.pattern.includes('..') || args.pattern.includes(':')) return deny('Glob must stay within the selected project directory.');
  } else if (['Bash','PowerShell'].includes(name)) {
    const approved = policy().commands.some(item => {
      if (!isObject(item) || item.tool !== name || item.command !== args.command || typeof item.cwd !== 'string' || !isObject(item.inputs) || !Object.keys(item.inputs).length) return false;
      if (safePath(item.cwd, root).absolute !== fs.realpathSync(event.cwd)) return false;
      return Object.entries(item.inputs).every(([file, digest]) => {
        const target = safePath(file, root);
        return !secret(target.relative) && typeof digest === 'string' && /^[a-f0-9]{64}$/i.test(digest) && sha(fs.readFileSync(target.absolute)) === digest.toLowerCase();
      });
    });
    if (!approved) return deny('Command/cwd/input hashes are not authorized in the owner QA_HOOK_POLICY_FILE. No commands are enabled by default.');
  } else if (['Agent','Task'].includes(name)) {
    if (!['test-designer','playwright-engineer','api-engineer','code-reviewer','coverage-analyzer','failure-analyzer'].includes(String(args.subagent_type))) return deny('Only the six project specialists may be delegated.');
    if (args.subagent_type === 'code-reviewer') {
      if (args.run_in_background === true) return deny('Supervisor must complete in the foreground.');
      if (typeof event.tool_use_id !== 'string') throw new Error('Call identity');
      record(event, { kind: 'review-start', call: event.tool_use_id, candidate: fingerprint() });
    }
  } else if (name.startsWith('mcp__')) {
    if (!policy().tools.includes(name)) return deny('External tool is not enabled in the owner policy.');
  } else if (!['AskUserQuestion','TodoWrite','TaskCreate','TaskUpdate','TaskList','TaskGet'].includes(name)) {
    return deny('Tool is outside this hook profile.');
  }
  // No allow response: normal host permission checks remain in force.
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(() => fail('PreToolUse'));
}

