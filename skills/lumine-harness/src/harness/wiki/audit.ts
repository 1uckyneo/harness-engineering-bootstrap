import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { analyzeWikiBlueprint } from './blueprint.ts';
import { locateSourceSymbol, sourcePath, wikiConfig } from './files.ts';
import { parseViewBlock, viewFences, type ViewBlock } from './view-blocks.ts';
import type { CheckIssue, KnowledgeDocument, WikiAuditResult, WikiBlueprint, WikiConfig } from './types.ts';

const CODE_DOC_TYPES = new Set(['architecture', 'mechanism', 'structure', 'features', 'business']);
const DECISION_DOC_TYPES = new Set(['architecture', 'mechanism', 'tech-stack', 'stack', 'decision', 'decisions']);
const DECISION_PROSE_PATTERN = /取舍|选型|为什么|备选|代价|权衡|方案对比|trade-?off|decision|rationale|alternative|why\s+(?:we|this|it)\b/i;
const STRUCTURED_CODE_TABLE_PATTERN = /^\|.*`[^`\n]+\.[a-z0-9]{1,8}`.*\|/m;

/** Extracts declared node IDs from a Mermaid flowchart/graph/state diagram for validating steps.nodes references. */
export function extractMermaidNodeIds(code: string): Set<string> {
  const ids = new Set<string>();
  const keywords = new Set(['flowchart', 'graph', 'subgraph', 'end', 'direction', 'style', 'classDef', 'class', 'click', 'linkStyle', 'stateDiagram', 'stateDiagram-v2', 'sequenceDiagram', 'erDiagram', 'participant', 'actor', 'note', 'loop', 'alt', 'else', 'opt', 'par', 'and', 'rect', 'activate', 'deactivate', 'TB', 'TD', 'BT', 'RL', 'LR']);
  for (const rawLine of code.split('\n')) {
    const line = rawLine.replace(/%%.*$/, '').trim();
    if (!line) continue;
    // Match explicit node definitions like A[Label], A("Label"), A{Label}, A((Label)), subgraph ID["Title"], participant ID
    for (const match of line.matchAll(/(?:^|[\s>&|;])([A-Za-z_][A-Za-z0-9_-]*)(?:\s*(?:\[|\(|\{|\[\[|\(\(|\{\{|--|==|-\.|\.-|-->|==>|-.->|->>|-->>|:))/g)) {
      const candidate = match[1];
      if (!keywords.has(candidate)) ids.add(candidate);
    }
    for (const match of line.matchAll(/(?:-->|==>|-.->|---|===|->>|-->>|\|\s*)\s*([A-Za-z_][A-Za-z0-9_-]*)\b/g)) {
      const candidate = match[1];
      if (!keywords.has(candidate)) ids.add(candidate);
    }
    const subgraph = /^subgraph\s+([A-Za-z_][A-Za-z0-9_-]*)\b/.exec(line);
    if (subgraph && !keywords.has(subgraph[1])) ids.add(subgraph[1]);
    const participant = /^(?:participant|actor)\s+([A-Za-z_][A-Za-z0-9_-]*)\b/.exec(line);
    if (participant && !keywords.has(participant[1])) ids.add(participant[1]);
  }
  return ids;
}

function stripFences(markdown: string): string {
  return markdown.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1\s*$/gm, '');
}

function hasVisualBreak(sectionBody: string): boolean {
  return /^#{3,6}\s/m.test(sectionBody) || /^```(?:mermaid|lumine-view)/m.test(sectionBody) || /^\|.+\|\s*$/m.test(sectionBody);
}

function isWallOfTextSection(sectionBody: string): boolean {
  const withoutHeading = sectionBody.replace(/^#{1,6}\s+.*\n?/, '').replace(/^<a\s+id="[^"]+"><\/a>\s*\n?/gm, '').trim();
  const plain = stripFences(withoutHeading).trim();
  if (plain.length > 1200 && !hasVisualBreak(withoutHeading)) return true;
  // Also catch dense runs of plain prose even when a diagram or view block appears later in the same section.
  const segments = withoutHeading.split(/^```(?:mermaid|lumine-view)[^\n]*\n[\s\S]*?^```\s*$/gm);
  for (const seg of segments) {
    const segPlain = stripFences(seg).trim();
    if (!segPlain) continue;
    const blocks = segPlain.split(/\n{2,}/).map((item) => item.trim()).filter(Boolean);
    let consecutiveLongProse = 0;
    let consecutiveChars = 0;
    for (const block of blocks) {
      const isPlainParagraph = !/^(?:#|>|\||[-*+]\s|\d+\.\s|<!--|<a\s)/.test(block) && block.length >= 120;
      if (isPlainParagraph) {
        consecutiveLongProse++;
        consecutiveChars += block.length;
        if (consecutiveLongProse >= 5 || consecutiveChars > 1200) return true;
      } else {
        consecutiveLongProse = 0;
        consecutiveChars = 0;
      }
    }
  }
  return false;
}

function fileStats(root: string, config: WikiConfig, repoId: string, relative: string, cache: Map<string, { text: string; lines: number } | null>): { text: string; lines: number } | null {
  const key = `${repoId}:${relative}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  try {
    const absolute = sourcePath(root, config, repoId, relative);
    if (!existsSync(absolute) || !statSync(absolute).isFile() || statSync(absolute).size > 2_000_000) { cache.set(key, null); return null; }
    const text = readFileSync(absolute, 'utf8');
    if (text.includes('\0')) { cache.set(key, null); return null; }
    const value = { text, lines: text.split('\n').length };
    cache.set(key, value);
    return value;
  } catch {
    cache.set(key, null);
    return null;
  }
}

export function checkDocumentSymbolsAndViews(root: string, document: KnowledgeDocument, cache = new Map<string, { text: string; lines: number } | null>()): CheckIssue[] {
  const config = wikiConfig(root);
  const issues: CheckIssue[] = [];
  const sourceById = new Map(document.sources.map((src) => [src.id, src]));
  const diagramNodeCache = new Map<string, Set<string>>();

  const checkSymbol = (sourceId: string, symbol: string, origin: string): void => {
    const ref = sourceById.get(sourceId);
    if (!ref) return;
    const file = fileStats(root, config, ref.repoId, ref.path, cache);
    if (!file) return;
    if (!locateSourceSymbol(file.text, ref.path, symbol)) {
      issues.push({
        code: 'SOURCE_SYMBOL_MISSING',
        severity: 'error',
        document: document.id,
        message: `${origin}: symbol "${symbol}" not found in ${ref.repoId}:${ref.path}`
      });
    }
  };

  for (const ref of document.sources) {
    if (ref.symbol) checkSymbol(ref.id, ref.symbol, `source:${ref.id}`);
  }

  for (const fence of viewFences(document.body)) {
    let block: ViewBlock;
    try { block = parseViewBlock(fence.value); } catch { continue; }
    if (block.type === 'codemap') {
      for (const item of block.items) {
        if (item.symbol) checkSymbol(item.source, item.symbol, `codemap:${block.id}`);
      }
    } else if (block.type === 'steps' && block.diagram) {
      const diagram = document.diagrams.find((d) => d.id === block.diagram);
      if (diagram) {
        let nodes = diagramNodeCache.get(diagram.id);
        if (!nodes) { nodes = extractMermaidNodeIds(diagram.code); diagramNodeCache.set(diagram.id, nodes); }
        for (const step of block.items) {
          for (const nodeId of step.nodes ?? []) {
            if (!nodes.has(nodeId)) {
              issues.push({
                code: 'DIAGRAM_NODES_UNMATCHED',
                severity: 'error',
                document: document.id,
                message: `steps:${block.id}/${step.id} references unknown Mermaid node "${nodeId}" in diagram "${diagram.id}"`
              });
            }
          }
        }
      }
    }
  }
  return issues;
}

export function buildWikiAuditReport(
  root: string,
  documents: KnowledgeDocument[],
  baseCheck: { status: 'passed' | 'failed'; issues: CheckIssue[]; checked: string[]; notVerified: string[] },
  existingBlueprint?: WikiBlueprint
): WikiAuditResult {
  const config = wikiConfig(root);
  const issues: CheckIssue[] = [...baseCheck.issues];
  const blueprint = existingBlueprint ?? analyzeWikiBlueprint(root, documents);
  const fileCache = new Map<string, { text: string; lines: number } | null>();

  // Macro Pillar & Module Coverage Warnings
  for (const pillar of blueprint.pillars) {
    if (pillar.applicability === 'required' && pillar.status === 'missing') {
      issues.push({
        code: 'PILLAR_MISSING',
        severity: 'warning',
        message: `${pillar.id} (${pillar.title}): ${pillar.suggestion ?? pillar.question}`
      });
    }
  }
  for (const mod of blueprint.uncoveredModules) {
    issues.push({
      code: 'MODULE_COVERAGE_GAP',
      severity: 'warning',
      message: `${mod.repoId}:${mod.path} (${mod.codeFiles} code files, ${mod.languages.join('/') || 'code'}) has no Wiki source coverage.`
    });
  }

  // Micro Per-Page Structural & Visual Quality Diagnostics
  let visualBlockDocs = 0, codemapDocs = 0, decisionDocs = 0;
  let sourcesTotal = 0, sourcesTitled = 0, sourcesAnchored = 0, orphanSources = 0;
  let wallOfTextSections = 0, readingIntentDocs = 0;

  for (const doc of documents) {
    if (doc.reading?.question?.trim()) readingIntentDocs++;
    else {
      issues.push({
        code: 'READING_INTENT_MISSING',
        severity: 'warning',
        document: doc.id,
        message: 'Add reading.question metadata to clarify the primary reader question.'
      });
    }

    const blocks: ViewBlock[] = [];
    for (const fence of viewFences(doc.body)) {
      try { blocks.push(parseViewBlock(fence.value)); } catch { /* Reported by checkWiki. */ }
    }
    if (blocks.length > 0) visualBlockDocs++;
    const hasCodemap = blocks.some((b) => b.type === 'codemap');
    const hasDecision = blocks.some((b) => b.type === 'decision');
    if (hasCodemap) codemapDocs++;
    if (hasDecision) decisionDocs++;

    const usedSourceIds = new Set<string>();
    const codemapAnchoredSourceIds = new Set<string>();
    for (const section of doc.sections) for (const id of section.sources) usedSourceIds.add(id);
    for (const diagram of doc.diagrams) for (const id of diagram.sources) usedSourceIds.add(id);
    for (const block of blocks) {
      if (block.type === 'steps') {
        for (const item of block.items) {
          if (item.source) usedSourceIds.add(item.source);
          if (item.code?.source) usedSourceIds.add(item.code.source);
        }
      } else if (block.type === 'code' && block.source) {
        usedSourceIds.add(block.source);
      } else if (block.type === 'codemap') {
        for (const item of block.items) {
          usedSourceIds.add(item.source);
          if (item.symbol) codemapAnchoredSourceIds.add(item.source);
        }
      } else if ((block.type === 'decision' || block.type === 'callout') && block.source) {
        usedSourceIds.add(block.source);
      }
    }

    let untitledCount = 0;
    let orphanCount = 0;
    let unanchoredLargeFiles: string[] = [];

    for (const src of doc.sources) {
      sourcesTotal++;
      if (src.title?.trim()) sourcesTitled++;
      else untitledCount++;

      if (!usedSourceIds.has(src.id)) {
        orphanSources++;
        orphanCount++;
      }

      const anchored = Boolean(src.symbol || src.startLine !== undefined || codemapAnchoredSourceIds.has(src.id));
      if (anchored) sourcesAnchored++;
      else if (path.extname(src.path).toLowerCase() !== '.md') {
        const stats = fileStats(root, config, src.repoId, src.path, fileCache);
        if (stats && stats.lines > 300) {
          unanchoredLargeFiles.push(`${src.id}(${src.path}, ${stats.lines}L)`);
        }
      }
    }

    if (unanchoredLargeFiles.length) {
      issues.push({
        code: 'SOURCE_UNANCHORED_LARGE_FILE',
        severity: 'warning',
        document: doc.id,
        message: `${unanchoredLargeFiles.length} large source(s) (>300L) lack symbol or startLine anchor: ${unanchoredLargeFiles.slice(0, 4).join(', ')}`
      });
    }
    if (untitledCount > 0) {
      issues.push({
        code: 'SOURCE_UNTITLED',
        severity: 'warning',
        document: doc.id,
        message: `${untitledCount}/${doc.sources.length} sources lack a human-readable title.`
      });
    }
    if (orphanCount > 0) {
      issues.push({
        code: 'SOURCE_ORPHAN',
        severity: 'warning',
        document: doc.id,
        message: `${orphanCount} registered source(s) are not bound to any section, diagram, or lumine-view block.`
      });
    }

    for (const section of doc.sections) {
      if (section.level >= 2 && isWallOfTextSection(section.body)) {
        wallOfTextSections++;
        issues.push({
          code: 'WALL_OF_TEXT',
          severity: 'warning',
          document: doc.id,
          message: `Section "${section.title}" (#${section.id}) is a dense text wall; break it with subheadings, diagrams, tables, or lumine-view blocks.`
        });
      }
    }

    const needsCodemap = CODE_DOC_TYPES.has(doc.type.toLowerCase()) || Boolean(doc.pillars?.some((p) => p === 'architecture' || p === 'structure' || p === 'features'));
    if (needsCodemap && !hasCodemap && !STRUCTURED_CODE_TABLE_PATTERN.test(doc.body)) {
      issues.push({
        code: 'ARCHITECTURE_MISSING_CODEMAP',
        severity: 'warning',
        document: doc.id,
        message: 'Add a lumine-view codemap (with symbol anchors) or structured code-entry table so readers can jump from architecture to code.'
      });
    }

    const needsDecision = DECISION_DOC_TYPES.has(doc.type.toLowerCase()) || Boolean(doc.pillars?.some((p) => p === 'architecture' || p === 'tech-stack' || p === 'decisions'));
    if (needsDecision && !hasDecision && !DECISION_PROSE_PATTERN.test(doc.body)) {
      issues.push({
        code: 'ARCHITECTURE_MISSING_DECISION',
        severity: 'warning',
        document: doc.id,
        message: 'Document key trade-offs and design rationale using a lumine-view decision block.'
      });
    }
  }

  const errorCount = issues.filter((item) => item.severity === 'error').length;
  const warningCount = issues.filter((item) => item.severity === 'warning').length;

  return {
    status: errorCount > 0 ? 'failed' : 'passed',
    issues,
    checked: baseCheck.checked,
    notVerified: baseCheck.notVerified,
    summary: {
      documents: documents.length,
      requiredPillars: blueprint.summary.requiredPillars,
      coveredRequiredPillars: blueprint.summary.coveredRequiredPillars,
      partialRequiredPillars: blueprint.summary.partialRequiredPillars,
      missingRequiredPillars: blueprint.summary.missingRequiredPillars,
      uncoveredModules: blueprint.summary.uncoveredModules,
      visualBlockDocs,
      codemapDocs,
      decisionDocs,
      sourcesTotal,
      sourcesTitled,
      sourcesAnchored,
      orphanSources,
      wallOfTextSections,
      readingIntentDocs,
      errorCount,
      warningCount
    },
    blueprint
  };
}
