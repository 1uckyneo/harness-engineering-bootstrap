import { execFileSync, spawn } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type WikiReaderAction = 'start' | 'stop' | 'restart' | 'status';

export interface WikiReaderState {
  schemaVersion: 1;
  pid: number;
  port: number;
  url: string;
  root: string;
  projectId: string | null;
  startedAt: string;
  logFile: string;
}

export interface WikiReaderResult {
  action: WikiReaderAction;
  running: boolean;
  status: 'started' | 'already-running' | 'stopped' | 'already-stopped' | 'restarted' | 'running' | 'pid-not-owned';
  root: string;
  pid?: number;
  port?: number;
  requestedPort?: number;
  portShifted?: boolean;
  url?: string;
  startedAt?: string;
  logFile?: string;
  reused?: boolean;
  staleCleaned?: boolean;
}

const STATE_REL = '.lumine/local/wiki/reader-server.json';
const LOG_REL = '.lumine/local/wiki/reader-server.log';
const DEFAULT_PORT = 4318;
const MAX_PORT_SHIFT = 20;

function readProjectId(root: string): string | null {
  try {
    const markerPath = path.join(root, '.lumine/root.json');
    if (!existsSync(markerPath)) return null;
    const raw = JSON.parse(readFileSync(markerPath, 'utf8')) as { projectId?: unknown };
    return typeof raw.projectId === 'string' && raw.projectId.trim() ? raw.projectId.trim() : null;
  } catch {
    return null;
  }
}

function readState(root: string): WikiReaderState | null {
  const file = path.join(root, STATE_REL);
  if (!existsSync(file)) return null;
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as Partial<WikiReaderState>;
    if (
      parsed?.schemaVersion !== 1
      || typeof parsed.pid !== 'number'
      || !Number.isInteger(parsed.pid)
      || parsed.pid <= 0
      || typeof parsed.port !== 'number'
      || typeof parsed.url !== 'string'
      || typeof parsed.root !== 'string'
    ) {
      return null;
    }
    return {
      schemaVersion: 1,
      pid: parsed.pid,
      port: parsed.port,
      url: parsed.url,
      root: parsed.root,
      projectId: typeof parsed.projectId === 'string' ? parsed.projectId : null,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : new Date().toISOString(),
      logFile: typeof parsed.logFile === 'string' ? parsed.logFile : path.join(root, LOG_REL),
    };
  } catch {
    return null;
  }
}

function writeState(root: string, state: WikiReaderState): void {
  const file = path.join(root, STATE_REL);
  mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(temp, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  renameSync(temp, file);
}

function removeState(root: string): void {
  const file = path.join(root, STATE_REL);
  if (existsSync(file)) rmSync(file, { force: true });
}

function isProcessAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException)?.code === 'EPERM';
  }
}

async function probeReader(url: string, expectedProjectId: string | null): Promise<{ alive: boolean; matches: boolean }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    try {
      const response = await fetch(`${url}/api/config`, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) return { alive: false, matches: false };
      const data = await response.json() as { locale?: unknown; repositories?: unknown; projectId?: unknown };
      if (typeof data?.locale !== 'string' || !Array.isArray(data?.repositories)) {
        return { alive: false, matches: false };
      }
      const matches = expectedProjectId === null || data.projectId === expectedProjectId;
      return { alive: true, matches };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { alive: false, matches: false };
  }
}

function verifyOwnedProcess(pid: number, root: string): boolean {
  if (!isProcessAlive(pid)) return false;
  if (process.platform === 'win32') return true;
  try {
    const cmd = execFileSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (!cmd) return false;
    const isWikiServe = /\bwiki\.(?:mjs|ts)\b/.test(cmd) && /\bserve\b/.test(cmd);
    if (!isWikiServe) return false;
    return !cmd.includes('--root') || cmd.includes(path.resolve(root)) || cmd.includes(root);
  } catch {
    return false;
  }
}

function probePortAvailable(port: number): Promise<number | null> {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.once('error', () => resolve(null));
    srv.listen(port, '127.0.0.1', () => {
      const addr = srv.address();
      const boundPort = addr && typeof addr !== 'string' ? addr.port : null;
      srv.close(() => resolve(boundPort));
    });
  });
}

async function pickPort(requestedPort: number): Promise<number> {
  if (requestedPort === 0) {
    const ephemeral = await probePortAvailable(0);
    if (!ephemeral) throw new Error('READER_PORT_CONFLICT');
    return ephemeral;
  }
  for (let offset = 0; offset <= MAX_PORT_SHIFT; offset++) {
    const candidate = requestedPort + offset;
    if (candidate > 65535) break;
    const bound = await probePortAvailable(candidate);
    if (bound !== null) return bound;
  }
  throw new Error('READER_PORT_CONFLICT');
}

function resolveWikiEntryScript(): { script: string; needsTsx: boolean } {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const mjs = path.resolve(here, '../wiki.mjs');
  if (existsSync(mjs)) return { script: mjs, needsTsx: false };
  const ts = path.resolve(here, '../wiki.ts');
  if (existsSync(ts)) return { script: ts, needsTsx: true };
  throw new Error('READER_ENTRY_NOT_FOUND');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function stopExisting(root: string, expectedProjectId: string | null): Promise<WikiReaderResult> {
  const state = readState(root);
  if (!state) {
    return { action: 'stop', running: false, status: 'already-stopped', root };
  }
  if (!isProcessAlive(state.pid)) {
    removeState(root);
    return { action: 'stop', running: false, status: 'already-stopped', staleCleaned: true, root };
  }
  const owned = verifyOwnedProcess(state.pid, root);
  if (!owned) {
    const probe = await probeReader(state.url, expectedProjectId);
    if (!probe.alive || !probe.matches) {
      removeState(root);
      return { action: 'stop', running: false, status: 'pid-not-owned', staleCleaned: true, root };
    }
    return { action: 'stop', running: false, status: 'pid-not-owned', root };
  }
  try {
    process.kill(state.pid, 'SIGTERM');
  } catch { /* already exited */ }
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline && isProcessAlive(state.pid)) {
    await delay(80);
  }
  if (isProcessAlive(state.pid) && verifyOwnedProcess(state.pid, root)) {
    try { process.kill(state.pid, 'SIGKILL'); } catch { /* ignore */ }
    await delay(120);
  }
  removeState(root);
  return {
    action: 'stop',
    running: false,
    status: 'stopped',
    root,
    pid: state.pid,
    port: state.port,
    url: state.url,
  };
}

export async function manageWikiReader(
  root: string,
  action: WikiReaderAction,
  options: { port?: number; assetsRoot?: string } = {}
): Promise<WikiReaderResult> {
  if (!['start', 'stop', 'restart', 'status'].includes(action)) {
    throw new Error('READER_ACTION_INVALID');
  }
  const resolvedRoot = path.resolve(root);
  const projectId = readProjectId(resolvedRoot);
  const requestedPort = options.port;
  if (requestedPort !== undefined && (!Number.isInteger(requestedPort) || requestedPort < 0 || requestedPort > 65535)) {
    throw new Error('READER_PORT_CONFLICT');
  }

  if (action === 'status') {
    const state = readState(resolvedRoot);
    if (!state) {
      return { action: 'status', running: false, status: 'stopped', root: resolvedRoot };
    }
    if (!isProcessAlive(state.pid)) {
      removeState(resolvedRoot);
      return { action: 'status', running: false, status: 'stopped', staleCleaned: true, root: resolvedRoot };
    }
    const probe = await probeReader(state.url, projectId);
    if (!probe.alive || !probe.matches) {
      removeState(resolvedRoot);
      return { action: 'status', running: false, status: 'stopped', staleCleaned: true, root: resolvedRoot };
    }
    return {
      action: 'status',
      running: true,
      status: 'running',
      root: resolvedRoot,
      pid: state.pid,
      port: state.port,
      url: state.url,
      startedAt: state.startedAt,
      logFile: state.logFile,
    };
  }

  if (action === 'stop') {
    return stopExisting(resolvedRoot, projectId);
  }

  if (action === 'restart') {
    const previous = readState(resolvedRoot);
    const targetPort = requestedPort ?? previous?.port ?? DEFAULT_PORT;
    await stopExisting(resolvedRoot, projectId);
    const started = await manageWikiReader(resolvedRoot, 'start', { port: targetPort, assetsRoot: options.assetsRoot });
    return { ...started, action: 'restart', status: 'restarted' };
  }

  // action === 'start'
  const existing = readState(resolvedRoot);
  if (existing && isProcessAlive(existing.pid)) {
    const probe = await probeReader(existing.url, projectId);
    if (probe.alive && probe.matches) {
      if (requestedPort === undefined || requestedPort === 0 || requestedPort === existing.port) {
        return {
          action: 'start',
          running: true,
          status: 'already-running',
          reused: true,
          root: resolvedRoot,
          pid: existing.pid,
          port: existing.port,
          url: existing.url,
          startedAt: existing.startedAt,
          logFile: existing.logFile,
        };
      }
      await stopExisting(resolvedRoot, projectId);
    } else {
      removeState(resolvedRoot);
    }
  } else if (existing) {
    removeState(resolvedRoot);
  }

  const desiredPort = requestedPort ?? DEFAULT_PORT;
  const chosenPort = await pickPort(desiredPort);
  const { script, needsTsx } = resolveWikiEntryScript();
  const logFile = path.join(resolvedRoot, LOG_REL);
  mkdirSync(path.dirname(logFile), { recursive: true });
  const logFd = openSync(logFile, 'w');
  const args = [
    ...(needsTsx ? ['--import', 'tsx'] : []),
    script,
    'serve',
    '--root',
    resolvedRoot,
    '--port',
    String(chosenPort),
  ];
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    ...(options.assetsRoot ? { LUMINE_WIKI_ASSETS_ROOT: options.assetsRoot } : {}),
  };

  let childPid: number | undefined;
  try {
    const child = spawn(process.execPath, args, {
      cwd: resolvedRoot,
      env,
      detached: true,
      stdio: ['ignore', logFd, logFd],
    });
    childPid = child.pid;
    child.unref();
  } finally {
    closeSync(logFd);
  }

  if (!childPid) throw new Error('READER_START_FAILED');

  const url = `http://127.0.0.1:${chosenPort}`;
  const deadline = Date.now() + 8000;
  let ready = false;
  while (Date.now() < deadline) {
    if (!isProcessAlive(childPid)) break;
    const probe = await probeReader(url, projectId);
    if (probe.alive) {
      ready = true;
      break;
    }
    await delay(100);
  }

  if (!ready) {
    if (isProcessAlive(childPid) && verifyOwnedProcess(childPid, resolvedRoot)) {
      try { process.kill(childPid, 'SIGTERM'); } catch { /* ignore */ }
    }
    throw new Error('READER_START_FAILED');
  }

  const startedAt = new Date().toISOString();
  const state: WikiReaderState = {
    schemaVersion: 1,
    pid: childPid,
    port: chosenPort,
    url,
    root: resolvedRoot,
    projectId,
    startedAt,
    logFile,
  };
  writeState(resolvedRoot, state);

  return {
    action: 'start',
    running: true,
    status: 'started',
    reused: false,
    root: resolvedRoot,
    pid: childPid,
    port: chosenPort,
    requestedPort: desiredPort,
    portShifted: desiredPort > 0 && chosenPort !== desiredPort,
    url,
    startedAt,
    logFile,
  };
}
