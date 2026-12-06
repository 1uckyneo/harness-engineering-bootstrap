import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadProjectConfig } from '../core/project-config.ts';
import { resolveHarnessRuntimeRoot } from '../core/runtime-layout.ts';
import { auditKnowledge, inspectKnowledge, mapKnowledge, relatedKnowledge } from './engine.ts';
import { readExplainer } from './explainers.ts';
import { hash, inside, readSource, slash, wikiConfig } from './files.ts';
import { highlightCode, sourceLanguage } from './highlight.ts';
import { baselineFor, parseDocument } from './documents.ts';
import { visibleJson } from './transactions.ts';
import { registeredValidationDocuments } from './validation-documents.ts';
import { parseViewBlock, viewFences, viewMarkdownText } from './view-blocks.ts';
import type { KnowledgeDocument, SourceRef } from './types.ts';

export interface WikiExportOptions {
  includeSources?: boolean;
  includeHistory?: boolean;
  assetsRoot?: string;
}

export interface WikiExportResult {
  outDir: string;
  exportedAt: string;
  snapshotId: string;
  documents: number;
  sources: number;
  explainers: number;
  totalBytes: number;
}

function locateReaderAssets(override?: string): string {
  if (override && existsSync(path.join(override, 'index.html'))) return override;
  const runtime = resolveHarnessRuntimeRoot(import.meta.url);
  const candidates = [path.join(runtime, 'wiki-reader'), path.join(runtime, '..', 'wiki-reader')];
  const found = candidates.find((directory) => existsSync(path.join(directory, 'index.html')));
  if (!found) throw new Error('WIKI_READER_ASSETS_MISSING');
  return found;
}

function copyTree(from: string, to: string, skip = new Set<string>()): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) copyFileSync(src, dst);
  }
}

function directoryBytes(directory: string): number {
  let total = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) total += directoryBytes(full);
    else if (entry.isFile()) total += statSync(full).size;
  }
  return total;
}

function writeJsonFile(file: string, value: unknown): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value)}\n`, 'utf8');
}

function buildStaticHtml(template: string, locale: string): string {
  return template
    .replace(/<html\b([^>]*)>/i, `<html lang="${locale}" data-lumine-mode="static">`)
    .replace(/(href|src)="\/(favicon-16\.svg|favicon-32\.svg|styles\.css|reader\.css|reader\.js)"/g, '$1="./$2"');
}

export async function exportWikiSite(root: string, outDir: string, options: WikiExportOptions = {}): Promise<WikiExportResult> {
  if (!outDir || !outDir.trim()) throw new Error('EXPORT_OUT_REQUIRED');
  const resolvedOut = path.resolve(outDir);
  const resolvedRoot = path.resolve(root);
  if (resolvedOut === resolvedRoot || inside(path.join(resolvedRoot, '.git'), resolvedOut) || inside(path.join(resolvedRoot, '.lumine'), resolvedOut)) {
    throw new Error('PATH_OUTSIDE_ROOT');
  }
  const assets = locateReaderAssets(options.assetsRoot);
  const config = wikiConfig(root);
  const project = loadProjectConfig(root);
  const includeSources = options.includeSources !== false;
  const includeHistory = options.includeHistory === true;

  const markerPath = path.join(root, '.lumine/root.json');
  const marker = existsSync(markerPath) ? JSON.parse(readFileSync(markerPath, 'utf8')) as { projectId?: unknown } : {};
  const projectId = typeof marker.projectId === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/.test(marker.projectId) ? marker.projectId : null;

  const primary = inspectKnowledge(root, ['wiki', 'spec', 'plan'], { includeHistoricalWiki: includeHistory });
  const validation = registeredValidationDocuments(root);
  const allDocs = [...primary.documents, ...validation.documents];
  const map = mapKnowledge(root);
  const audit = auditKnowledge(root);
  const aliases = visibleJson<Record<string, string>>(root, '.lumine/wiki-state/document-aliases.json', {});

  const exportedAt = new Date().toISOString();
  const snapshotId = hash(JSON.stringify(allDocs.map((d) => [d.id, d.revision, d.freshness]))).slice(0, 12);

  // Prepare clean export directory
  if (existsSync(resolvedOut)) {
    for (const sub of ['data', 'explainers', 'chunks', 'fonts']) {
      const target = path.join(resolvedOut, sub);
      if (existsSync(target)) rmSync(target, { recursive: true, force: true });
    }
  }
  mkdirSync(resolvedOut, { recursive: true });

  // Copy live reader assets (excluding manifest.json; index.html rewritten for static relative paths)
  copyTree(assets, resolvedOut, new Set(['index.html', 'manifest.json']));
  const rawIndex = readFileSync(path.join(assets, 'index.html'), 'utf8');
  writeFileSync(path.join(resolvedOut, 'index.html'), buildStaticHtml(rawIndex, config.locale), 'utf8');

  const documentFiles: Record<string, string> = {};
  const explainerFiles: Record<string, string> = {};
  const searchIndex: {
    id: string; title: string; summary: string; type: string; collection: string; status: string;
    freshness: string; repositories: string[]; tags: string[]; aliases: string[];
    editorialRole?: string; normativeScope?: string; text: string;
    sections: { id: string; title: string; text: string }[];
  }[] = [];

  let exportedSources = 0;
  let exportedExplainers = 0;

  for (const doc of allDocs) {
    const docHash = hash(doc.id).slice(0, 20);
    const docRel = `data/documents/${docHash}.json`;
    documentFiles[doc.id] = docRel;

    let related: { id: string; relations: unknown[]; placement?: unknown } = { id: doc.id, relations: [] };
    if (doc.collection !== 'validation') {
      try { related = relatedKnowledge(root, doc.id); } catch { /* Optional relation snapshot. */ }
    }

    const sourceFiles: Record<string, string> = {};
    const codemapSymbols: { sourceId: string; symbol: string }[] = [];

    for (const fence of viewFences(doc.body)) {
      try {
        const block = parseViewBlock(fence.value);
        if (block.type === 'codemap') {
          for (const item of block.items) if (item.symbol) codemapSymbols.push({ sourceId: item.source, symbol: item.symbol });
        } else if (block.type === 'explainer') {
          try {
            const { html } = readExplainer(root, doc.id, block.asset);
            const rel = `explainers/${docHash}/${block.asset}.html`;
            const dst = path.join(resolvedOut, rel);
            mkdirSync(path.dirname(dst), { recursive: true });
            writeFileSync(dst, html, 'utf8');
            explainerFiles[`${doc.id}:${block.asset}`] = rel;
            exportedExplainers++;
          } catch { /* Missing or invalid explainer gracefully falls back to inline text. */ }
        }
      } catch { /* Invalid view block retains raw text in reader. */ }
    }

    if (includeSources && doc.sources.length) {
      const baseline = doc.collection === 'wiki' ? baselineFor(root, doc.id) : null;
      const requests: { key: string; source: SourceRef }[] = doc.sources.map((source) => ({ key: source.id, source }));
      for (const item of codemapSymbols) {
        const baseSource = doc.sources.find((s) => s.id === item.sourceId);
        if (!baseSource) continue;
        const key = `${item.sourceId}#${item.symbol}`;
        if (!requests.some((r) => r.key === key)) {
          requests.push({ key, source: { ...baseSource, symbol: item.symbol } });
        }
      }

      for (const req of requests) {
        try {
          const excerpt = readSource(root, config, req.source);
          const repository = config.repositories.find((item) => item.id === req.source.repoId);
          const sourceRelative = repository ? slash(path.join(repository.path, req.source.path)) : req.source.path;
          const completeMarkdown = /\.md$/i.test(req.source.path) && excerpt.startLine === 1 && excerpt.endLine === excerpt.totalLines;
          let parsed: ReturnType<typeof parseDocument> | null = null;
          if (completeMarkdown) {
            try { parsed = parseDocument(excerpt.text, sourceRelative, 'validation'); } catch { /* Keep raw excerpt readable. */ }
          }
          const title = req.source.title ?? parsed?.title;
          let highlighted: Awaited<ReturnType<typeof highlightCode>> | undefined;
          if (!completeMarkdown && excerpt.text.length <= 100_000) {
            try { highlighted = await highlightCode(excerpt.text, sourceLanguage(req.source.path)); } catch { /* Highlighting is optional. */ }
          }
          const srcHash = hash(req.key).slice(0, 16);
          const srcRel = `data/sources/${docHash}-${srcHash}.json`;
          writeJsonFile(path.join(resolvedOut, srcRel), {
            source: req.source,
            ...excerpt,
            title,
            highlighted,
            ...(parsed ? { markdown: { body: parsed.body, sections: parsed.sections, title: parsed.title, path: sourceRelative, referenceFrom: `${doc.id}#source:${req.source.id}` } } : {}),
            baselineFingerprint: baseline?.sources.fingerprints[`${req.source.repoId}:${req.source.path}`] ?? null,
            observedAt: doc.checkedAt,
            readAt: exportedAt
          });
          sourceFiles[req.key] = srcRel;
          exportedSources++;
        } catch {
          // Excluded, gitignored, or missing sources are never leaked into static exports.
        }
      }
    }

    writeJsonFile(path.join(resolvedOut, docRel), {
      ...doc,
      canonicalReference: doc.id,
      related,
      sourceFiles
    });

    const wikiDoc = doc as KnowledgeDocument;
    searchIndex.push({
      id: doc.id,
      title: doc.title,
      summary: doc.summary,
      type: doc.type,
      collection: doc.collection,
      status: doc.status,
      freshness: doc.freshness,
      repositories: doc.repositories,
      tags: doc.tags,
      aliases: doc.aliases,
      ...(doc.editorialRole ? { editorialRole: doc.editorialRole } : {}),
      ...(doc.normativeScope ? { normativeScope: doc.normativeScope } : {}),
      text: viewMarkdownText(doc.body).slice(0, 40_000),
      sections: wikiDoc.sections.map((section) => ({
        id: section.id,
        title: section.title,
        text: viewMarkdownText(section.body).slice(0, 4000)
      }))
    });
  }

  writeJsonFile(path.join(resolvedOut, 'data/search-index.json'), searchIndex);
  writeJsonFile(path.join(resolvedOut, 'data/bootstrap.json'), {
    mode: 'static',
    exportedAt,
    snapshotId,
    config: {
      locale: config.locale,
      projectId,
      displayName: project.displayName ?? null,
      repositories: config.repositories.map((repo) => ({ id: repo.id })),
      maxCards: config.maxCards,
      staticMode: true,
      exportedAt,
      snapshotId
    },
    catalog: {
      issues: [...primary.issues, ...validation.issues],
      documents: allDocs.map(({ markdown: _markdown, body: _body, diagrams, sections, ...document }) => ({
        ...document,
        sections: sections.map(({ body: _sectionBody, ...section }) => section),
        diagrams: diagrams.map(({ code: _code, ...diagram }) => diagram)
      }))
    },
    map,
    blueprint: {
      topology: audit.blueprint.topology,
      stack: audit.blueprint.stack.slice(0, 24),
      pillars: audit.blueprint.pillars,
      summary: audit.blueprint.summary
    },
    auditSummary: audit.summary,
    documentFiles,
    aliases,
    explainerFiles
  });
  writeJsonFile(path.join(resolvedOut, '.lumine-static-export.json'), { schemaVersion: 1, exportedAt, snapshotId, documents: allDocs.length, sources: exportedSources, explainers: exportedExplainers });

  return {
    outDir: resolvedOut,
    exportedAt,
    snapshotId,
    documents: allDocs.length,
    sources: exportedSources,
    explainers: exportedExplainers,
    totalBytes: directoryBytes(resolvedOut)
  };
}
