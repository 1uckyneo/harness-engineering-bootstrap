import { existsSync, readFileSync, statSync } from 'node:fs';
import { atomicWrite, containedPath, hash, locateSourceSymbol, readJson, sourcePath, type SourceIgnoreCache } from './files.ts';
import type { Freshness, KnowledgeDocument, SourceRef, WikiConfig } from './types.ts';

export const WIKI_LOCK_PATH = '.lumine/wiki.lock.json';

export interface LockedSourceState {
  repoId: string;
  path: string;
  symbol?: string;
  fileHash: string;
  symbolHash?: string;
}

export interface LockedDocState {
  path: string;
  docHash: string;
  syncedAt: string;
  sources: Record<string, LockedSourceState>;
}

export interface WikiLockfile {
  schemaVersion: 1;
  updatedAt: string;
  documents: Record<string, LockedDocState>;
}

export function lockSourceKey(source: Pick<SourceRef, 'repoId' | 'path' | 'symbol'>): string {
  return `${source.repoId}:${source.path}${source.symbol ? `#${source.symbol}` : ''}`;
}

export function readWikiLock(root: string): WikiLockfile {
  const file = containedPath(root, WIKI_LOCK_PATH, false);
  const raw = readJson<Partial<WikiLockfile> | null>(file, null);
  if (raw?.schemaVersion === 1 && raw.documents && typeof raw.documents === 'object' && !Array.isArray(raw.documents)) {
    return {
      schemaVersion: 1,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
      documents: raw.documents as Record<string, LockedDocState>
    };
  }
  return { schemaVersion: 1, updatedAt: '', documents: {} };
}

export function writeWikiLock(root: string, lock: WikiLockfile): void {
  const sortedDocs: Record<string, LockedDocState> = {};
  for (const id of Object.keys(lock.documents).sort()) {
    const entry = lock.documents[id];
    const sortedSources: Record<string, LockedSourceState> = {};
    for (const key of Object.keys(entry.sources).sort()) sortedSources[key] = entry.sources[key];
    sortedDocs[id] = { ...entry, sources: sortedSources };
  }
  const normalized: WikiLockfile = {
    schemaVersion: 1,
    updatedAt: lock.updatedAt || new Date().toISOString(),
    documents: sortedDocs
  };
  atomicWrite(containedPath(root, WIKI_LOCK_PATH, false), `${JSON.stringify(normalized, null, 2)}\n`);
}

export function computeDocLockEntry(
  root: string,
  config: WikiConfig,
  doc: KnowledgeDocument,
  syncedAt = new Date().toISOString(),
  fileCache = new Map<string, { text: string; fileHash: string } | null>(),
  ignoreCache?: SourceIgnoreCache
): LockedDocState {
  const sources: Record<string, LockedSourceState> = {};
  for (const source of doc.sources) {
    const fileKey = `${source.repoId}:${source.path}`;
    let file = fileCache.get(fileKey);
    if (file === undefined) {
      try {
        const absolute = sourcePath(root, config, source.repoId, source.path, ignoreCache);
        if (!existsSync(absolute) || !statSync(absolute).isFile() || statSync(absolute).size > 2_000_000) {
          file = null;
        } else {
          const text = readFileSync(absolute, 'utf8');
          file = text.includes('\0') ? null : { text, fileHash: hash(text) };
        }
      } catch {
        file = null;
      }
      fileCache.set(fileKey, file);
    }
    if (!file) throw new Error(`UPDATE_SOURCES_MISSING:${fileKey}`);
    let symbolHash: string | undefined;
    if (source.symbol) {
      const located = locateSourceSymbol(file.text, source.path, source.symbol);
      if (!located) throw new Error(`SOURCE_SYMBOL_MISSING:${source.id}:${source.symbol}`);
      symbolHash = located.symbolHash;
    }
    const key = lockSourceKey(source);
    sources[key] = {
      repoId: source.repoId,
      path: source.path,
      ...(source.symbol ? { symbol: source.symbol } : {}),
      fileHash: file.fileHash,
      ...(symbolHash ? { symbolHash } : {})
    };
  }
  return {
    path: doc.path,
    docHash: doc.revision,
    syncedAt,
    sources
  };
}

function readLegacyObservationFreshness(root: string, doc: KnowledgeDocument): { freshness: Freshness; checkedAt: string | null } | null {
  try {
    const legacyFile = containedPath(root, `.lumine/wiki-state/observations/${hash(doc.id)}.json`, false);
    if (!existsSync(legacyFile)) return null;
    const raw = JSON.parse(readFileSync(legacyFile, 'utf8')) as Record<string, unknown>;
    const obs = (raw?.kind === 'lumine-wiki-state' && raw.schemaVersion === 3 ? raw.value : raw) as { revision?: string; freshness?: Freshness; checkedAt?: string } | undefined;
    if (!obs || typeof obs.freshness !== 'string') return null;
    if (obs.revision === doc.revision && obs.freshness === 'current') {
      return { freshness: 'current', checkedAt: obs.checkedAt ?? null };
    }
    return { freshness: obs.freshness === 'missing-source' ? 'missing-source' : 'stale', checkedAt: obs.checkedAt ?? null };
  } catch {
    return null;
  }
}

export function evaluateDocFreshness(
  root: string,
  config: WikiConfig,
  doc: KnowledgeDocument,
  lock: WikiLockfile,
  fileCache = new Map<string, { text: string; fileHash: string } | null>(),
  ignoreCache?: SourceIgnoreCache
): { freshness: Freshness; checkedAt: string | null; staleSources: string[] } {
  const staleSources: string[] = [];
  const readCached = (source: SourceRef): { text: string; fileHash: string } | null => {
    const fileKey = `${source.repoId}:${source.path}`;
    if (fileCache.has(fileKey)) return fileCache.get(fileKey) ?? null;
    try {
      const absolute = sourcePath(root, config, source.repoId, source.path, ignoreCache);
      if (!existsSync(absolute) || !statSync(absolute).isFile() || statSync(absolute).size > 2_000_000) {
        fileCache.set(fileKey, null);
        return null;
      }
      const text = readFileSync(absolute, 'utf8');
      const value = text.includes('\0') ? null : { text, fileHash: hash(text) };
      fileCache.set(fileKey, value);
      return value;
    } catch {
      fileCache.set(fileKey, null);
      return null;
    }
  };

  for (const source of doc.sources) {
    if (!readCached(source)) {
      return { freshness: 'missing-source', checkedAt: lock.documents[doc.id]?.syncedAt ?? null, staleSources: [lockSourceKey(source)] };
    }
  }

  const entry = lock.documents[doc.id];
  if (!entry) {
    const legacy = readLegacyObservationFreshness(root, doc);
    if (legacy) return { ...legacy, staleSources: [] };
    return { freshness: 'unverified', checkedAt: null, staleSources: [] };
  }
  if (entry.docHash !== doc.revision) {
    return { freshness: 'unverified', checkedAt: entry.syncedAt, staleSources: [] };
  }

  for (const source of doc.sources) {
    const file = readCached(source);
    if (!file) return { freshness: 'missing-source', checkedAt: entry.syncedAt, staleSources: [lockSourceKey(source)] };
    const key = lockSourceKey(source);
    const locked = entry.sources[key] ?? entry.sources[`${source.repoId}:${source.path}`];
    if (!locked) {
      staleSources.push(key);
      continue;
    }
    if (source.symbol) {
      const located = locateSourceSymbol(file.text, source.path, source.symbol);
      if (!located) {
        staleSources.push(key);
        continue;
      }
      // Symbol-level freshness immunity: if the anchored function body is byte-identical,
      // edits elsewhere in the same file do not falsely mark this Wiki page stale!
      if (locked.symbolHash && located.symbolHash === locked.symbolHash) {
        continue;
      }
      if (locked.symbolHash && located.symbolHash !== locked.symbolHash) {
        staleSources.push(key);
        continue;
      }
    }
    if (file.fileHash !== locked.fileHash) {
      staleSources.push(key);
    }
  }

  if (staleSources.length > 0) {
    return { freshness: 'stale', checkedAt: entry.syncedAt, staleSources };
  }
  return { freshness: 'current', checkedAt: entry.syncedAt, staleSources: [] };
}
