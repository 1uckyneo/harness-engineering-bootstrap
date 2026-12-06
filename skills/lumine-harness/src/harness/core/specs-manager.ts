import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from '../vendor/yaml.ts';
import { loadProjectConfig, resolveProjectPath } from './project-config.ts';
import { parseViewBlock, viewFences } from '../wiki/view-blocks.ts';
import type { ContractIssue } from './documents.ts';

export type SpecStatus = 'draft' | 'spec-review' | 'design-review' | 'plan-ready' | 'in-progress' | 'verified' | 'archived';
export type AcceptanceDimStatus = 'passed' | 'failed' | 'pending' | 'na';
export type HumanAcceptanceStatus = 'approved' | 'pending' | 'na';

export interface AcceptanceMatrixRow {
  acId: string;
  title: string;
  description: string;
  automated: AcceptanceDimStatus;
  runtime: AcceptanceDimStatus;
  knowledge: AcceptanceDimStatus;
  human: HumanAcceptanceStatus;
  evidenceNote?: string;
}

export interface SpecDesignBoard {
  id: string;
  label: string;
  kind: 'html-prototype' | 'open-artifact-board' | 'in-place-ui';
  filePath?: string;
  canvasDir?: string;
  routeUrl?: string;
  componentPath?: string;
  states?: string[];
  note?: string;
  staticUrl?: string;
}

export interface SpecPackage {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: SpecStatus;
  mode: 'package' | 'single' | 'legacy';
  archived: boolean;
  updatedAt: string;
  rootPath: string;
  specMarkdown?: string;
  specPath?: string;
  planMarkdown?: string;
  planPath?: string;
  validationMarkdown?: string;
  validationPath?: string;
  designBoards: SpecDesignBoard[];
  acceptance: AcceptanceMatrixRow[];
}

const slash = (value: string): string => value.split(path.sep).join('/');
const SAFE_SLUG = /^[a-z0-9][a-z0-9._-]{0,119}$/i;

function parseFrontmatter(markdown: string): { meta: Record<string, unknown>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown);
  if (!match) return { meta: {}, body: markdown };
  try {
    const parsed = parseYaml(match[1], { maxAliasCount: 0, uniqueKeys: true });
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { meta: parsed as Record<string, unknown>, body: markdown.slice(match[0].length) };
    }
  } catch { /* fallback to empty frontmatter */ }
  return { meta: {}, body: markdown.slice(match[0].length) };
}

function firstHeading(body: string, fallback: string): string {
  return /^#\s+(.+?)\s*#*\s*$/m.exec(body)?.[1]?.trim() || fallback;
}

function firstParagraph(body: string): string {
  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || /^(?:#|>|```|~~~|\||[-*+]\s|<!--|<a\s)/.test(trimmed)) continue;
    return trimmed.slice(0, 280);
  }
  return '';
}

function normalizeStatus(value: unknown, archived: boolean): SpecStatus {
  if (archived) return 'archived';
  const raw = String(value ?? 'draft').toLowerCase();
  if (['draft', 'spec-review', 'design-review', 'plan-ready', 'in-progress', 'verified', 'archived'].includes(raw)) {
    return raw as SpecStatus;
  }
  if (raw === 'active' || raw === 'ready') return 'in-progress';
  if (raw === 'completed' || raw === 'historical') return 'archived';
  return 'draft';
}

function normalizeDim(value: string | undefined): AcceptanceDimStatus {
  const v = (value ?? '').trim().toLowerCase();
  if (/^(?:pass|passed|ok|yes|通过|已通过|✓|✅)$/.test(v)) return 'passed';
  if (/^(?:fail|failed|no|失败|未通过|✗|❌)$/.test(v)) return 'failed';
  if (/^(?:na|n\/a|不适用|-|—)$/.test(v)) return 'na';
  return 'pending';
}

function normalizeHumanDim(value: string | undefined): HumanAcceptanceStatus {
  const v = (value ?? '').trim().toLowerCase();
  if (/^(?:approved|passed|pass|ok|yes|已验收|已确认|通过|✓|✅)$/.test(v)) return 'approved';
  if (/^(?:na|n\/a|不适用|-|—)$/.test(v)) return 'na';
  return 'pending';
}

function parseAcceptanceCriteria(specMarkdown: string, validationMarkdown?: string): AcceptanceMatrixRow[] {
  const { body: specBody } = parseFrontmatter(specMarkdown);
  const rows: AcceptanceMatrixRow[] = [];
  const lines = specBody.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const heading = /^#{2,4}\s+(AC-[A-Za-z0-9_-]+)\s*[:：\-—]?\s*(.*)$/.exec(lines[i].trim());
    if (!heading) continue;
    const acId = heading[1].trim();
    const title = heading[2].trim() || acId;
    const descLines: string[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (/^#{1,4}\s+/.test(lines[j])) break;
      if (lines[j].trim() && !/^<!--/.test(lines[j].trim())) descLines.push(lines[j].trim());
      if (descLines.length >= 3) break;
    }
    rows.push({
      acId,
      title,
      description: descLines.join(' ').slice(0, 320),
      automated: 'pending',
      runtime: 'pending',
      knowledge: 'pending',
      human: 'pending'
    });
  }

  // Merge 4D acceptance matrix rows from validation.md or embedded validation table in specMarkdown
  const combinedValidation = [validationMarkdown ?? '', specMarkdown].join('\n');
  for (const line of combinedValidation.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const cells = trimmed.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 5) continue;
    const acMatch = /^(AC-[A-Za-z0-9_-]+)\b/.exec(cells[0]);
    if (!acMatch) continue;
    const acId = acMatch[1];
    let row = rows.find((r) => r.acId === acId);
    if (!row) {
      row = {
        acId,
        title: cells[0].replace(/^AC-[A-Za-z0-9_-]+\s*[:：\-—]?\s*/, '') || acId,
        description: '',
        automated: 'pending',
        runtime: 'pending',
        knowledge: 'pending',
        human: 'pending'
      };
      rows.push(row);
    }
    // Support both 5-column (AC | automated | runtime | knowledge | human) and 6-column (+ note / title)
    const offset = cells.length >= 6 && !/^(?:pass|passed|fail|failed|pending|na|n\/a|通过|失败|待|不适用|✓|✅|❌|-|—)/i.test(cells[1]) ? 1 : 0;
    row.automated = normalizeDim(cells[1 + offset]);
    row.runtime = normalizeDim(cells[2 + offset]);
    row.knowledge = normalizeDim(cells[3 + offset]);
    row.human = normalizeHumanDim(cells[4 + offset]);
    const noteCell = cells[5 + offset];
    if (noteCell) row.evidenceNote = noteCell;
  }
  return rows;
}

function discoverHtmlFiles(root: string, dirRelative: string): string[] {
  const absolute = resolveProjectPath(root, dirRelative, 'spec design directory');
  if (!existsSync(absolute) || !statSync(absolute).isDirectory()) return [];
  const found: string[] = [];
  const visit = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === '_blobs') continue;
        visit(full);
      } else if (entry.isFile() && /\.html?$/i.test(entry.name) && !entry.name.endsWith('.dc.html')) {
        found.push(slash(path.relative(root, full)));
      }
    }
  };
  visit(absolute);
  return found.sort();
}

function readOpenArtifactCanvasBoards(root: string, canvasRelDir: string): SpecDesignBoard[] {
  const boards: SpecDesignBoard[] = [];
  try {
    const normalized = canvasRelDir.replace(/\/project\/canvas\.json$/, '').replace(/\/canvas\.json$/, '');
    const projectDir = resolveProjectPath(root, path.posix.join(normalized, 'project'), 'canvas project');
    const manifestPath = resolveProjectPath(root, path.posix.join(normalized, 'project', 'canvas.json'), 'canvas manifest');
    if (!existsSync(manifestPath)) return boards;
    const canvas = JSON.parse(readFileSync(manifestPath, 'utf8')) as { v?: number; boards?: Record<string, { name?: string; title?: string }>; order?: string[] };
    if (canvas?.v !== 3 || !canvas.boards || typeof canvas.boards !== 'object') return boards;
    const keys = Array.isArray(canvas.order) && canvas.order.length
      ? [...new Set([...canvas.order.filter((k) => k in canvas.boards!), ...Object.keys(canvas.boards)])]
      : Object.keys(canvas.boards);
    for (const key of keys) {
      if (!key.endsWith('.dc.html') || key.includes('..') || key.includes('\\') || path.isAbsolute(key)) continue;
      const full = path.join(projectDir, key);
      if (!existsSync(full) || !statSync(full).isFile()) continue;
      const info = canvas.boards[key];
      const label = info?.title || info?.name || path.posix.basename(key, '.dc.html');
      boards.push({
        id: `oa-${key.replace(/[^a-zA-Z0-9_-]+/g, '-')}`,
        label,
        kind: 'open-artifact-board',
        filePath: slash(path.relative(root, full)),
        canvasDir: normalized
      });
    }
  } catch { /* ignore unreadable canvas */ }
  return boards;
}

function extractDesignBoardsFromMarkdown(root: string, markdown: string, baseDirRel: string, existing: SpecDesignBoard[]): void {
  const addUnique = (board: SpecDesignBoard) => {
    if (existing.some((item) => item.id === board.id || (board.filePath && item.filePath === board.filePath))) return;
    existing.push(board);
  };
  const { meta, body } = parseFrontmatter(markdown);

  if (typeof meta.openArtifact === 'string' && meta.openArtifact.trim()) {
    for (const board of readOpenArtifactCanvasBoards(root, meta.openArtifact.trim())) addUnique(board);
  }
  if (Array.isArray(meta.inPlace)) {
    for (const [idx, item] of meta.inPlace.entries()) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      addUnique({
        id: `inplace-meta-${idx + 1}`,
        label: String(entry.label ?? entry.componentPath ?? `In-place UI ${idx + 1}`),
        kind: 'in-place-ui',
        ...(typeof entry.routeUrl === 'string' ? { routeUrl: entry.routeUrl } : {}),
        ...(typeof entry.componentPath === 'string' ? { componentPath: entry.componentPath } : {}),
        ...(Array.isArray(entry.states) ? { states: entry.states.map(String) } : {}),
        ...(typeof entry.note === 'string' ? { note: entry.note } : {})
      });
    }
  }

  for (const fence of viewFences(body)) {
    let block: ReturnType<typeof parseViewBlock>;
    try { block = parseViewBlock(fence.value); } catch { continue; }
    if (block.type !== 'design-showcase') continue;
    for (const [idx, item] of block.items.entries()) {
      if (block.kind === 'open-artifact' && item.path) {
        const resolved = item.path.startsWith('./') || item.path.startsWith('../')
          ? path.posix.normalize(path.posix.join(baseDirRel, item.path))
          : item.path;
        const canvasBoards = readOpenArtifactCanvasBoards(root, resolved);
        if (canvasBoards.length) {
          for (const b of canvasBoards) addUnique({ ...b, note: item.note ?? b.note });
        } else {
          addUnique({
            id: `${block.id}-${idx + 1}`,
            label: item.label,
            kind: 'open-artifact-board',
            canvasDir: resolved,
            ...(item.note ? { note: item.note } : {})
          });
        }
      } else if (block.kind === 'html-prototypes' && item.path) {
        const resolved = item.path.startsWith('./') || item.path.startsWith('../')
          ? path.posix.normalize(path.posix.join(baseDirRel, item.path))
          : (existsSync(path.resolve(root, baseDirRel, item.path)) ? path.posix.join(baseDirRel, item.path) : item.path);
        addUnique({
          id: `${block.id}-${idx + 1}`,
          label: item.label,
          kind: 'html-prototype',
          filePath: resolved,
          ...(item.states ? { states: item.states } : {}),
          ...(item.note ? { note: item.note } : {})
        });
      } else if (block.kind === 'in-place') {
        addUnique({
          id: `${block.id}-${idx + 1}`,
          label: item.label,
          kind: 'in-place-ui',
          ...(item.routeUrl ? { routeUrl: item.routeUrl } : {}),
          ...(item.componentPath ? { componentPath: item.componentPath } : {}),
          ...(item.states ? { states: item.states } : {}),
          ...(item.note ? { note: item.note } : {})
        });
      }
    }
  }
}

function readPackageDir(root: string, slug: string, dirRel: string, archived: boolean): SpecPackage | null {
  const absDir = resolveProjectPath(root, dirRel, 'spec package');
  const readIf = (name: string): { path: string; text: string; mtimeMs: number } | undefined => {
    const file = path.join(absDir, name);
    if (!existsSync(file) || !statSync(file).isFile()) return undefined;
    return { path: slash(path.join(dirRel, name)), text: readFileSync(file, 'utf8'), mtimeMs: statSync(file).mtimeMs };
  };
  const specFile = readIf('spec.md') ?? readIf('README.md');
  const planFile = readIf('plan.md');
  const validationFile = readIf('validation.md');
  const htmlFiles = discoverHtmlFiles(root, dirRel);
  if (!specFile && !planFile && !validationFile && !htmlFiles.length) return null;

  const primary = specFile ?? planFile ?? validationFile;
  const parsed = primary ? parseFrontmatter(primary.text) : { meta: {}, body: '' };
  const id = typeof parsed.meta.id === 'string' && parsed.meta.id.trim() ? parsed.meta.id.trim() : slug;
  const title = typeof parsed.meta.title === 'string' && parsed.meta.title.trim() ? parsed.meta.title.trim() : firstHeading(parsed.body, slug);
  const summary = typeof parsed.meta.summary === 'string' && parsed.meta.summary.trim() ? parsed.meta.summary.trim() : firstParagraph(parsed.body);

  const designBoards: SpecDesignBoard[] = htmlFiles.map((filePath, index) => ({
    id: `proto-${index + 1}-${path.posix.basename(filePath, path.posix.extname(filePath)).replace(/[^a-zA-Z0-9_-]+/g, '-')}`,
    label: path.posix.basename(filePath, path.posix.extname(filePath)).replace(/[-_]+/g, ' '),
    kind: 'html-prototype',
    filePath
  }));

  // Auto-discover Open Artifact canvases inside the package's design/ directory as well as openArtifactDir/<slug>
  const findNestedCanvases = (dir: string): string[] => {
    if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
    const found: string[] = [];
    if (existsSync(path.join(dir, 'project', 'canvas.json'))) {
      found.push(slash(path.relative(root, dir)));
    }
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.isSymbolicLink() || entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === '_blobs' || entry.name === 'project') continue;
      found.push(...findNestedCanvases(path.join(dir, entry.name)));
    }
    return found;
  };
  const config = loadProjectConfig(root);
  const oaDir = config.design?.openArtifactDir ?? 'docs/design-docs/artifacts';
  const candidateCanvases = [
    ...findNestedCanvases(path.join(absDir, 'design')),
    path.posix.join(oaDir, slug),
  ];
  for (const candidateCanvas of candidateCanvases) {
    if (existsSync(path.resolve(root, candidateCanvas, 'project', 'canvas.json'))) {
      for (const board of readOpenArtifactCanvasBoards(root, candidateCanvas)) {
        if (!designBoards.some((b) => b.filePath === board.filePath)) designBoards.push(board);
      }
    }
  }
  if (specFile) extractDesignBoardsFromMarkdown(root, specFile.text, dirRel, designBoards);
  if (planFile) extractDesignBoardsFromMarkdown(root, planFile.text, dirRel, designBoards);

  const acceptance = parseAcceptanceCriteria(specFile?.text ?? planFile?.text ?? '', validationFile?.text);
  const latestMtime = Math.max(specFile?.mtimeMs ?? 0, planFile?.mtimeMs ?? 0, validationFile?.mtimeMs ?? 0, statSync(absDir).mtimeMs);
  return {
    id,
    slug,
    title,
    summary,
    status: normalizeStatus(parsed.meta.status, archived),
    mode: 'package',
    archived,
    updatedAt: new Date(latestMtime).toISOString(),
    rootPath: dirRel,
    ...(specFile ? { specMarkdown: specFile.text, specPath: specFile.path } : {}),
    ...(planFile ? { planMarkdown: planFile.text, planPath: planFile.path } : {}),
    ...(validationFile ? { validationMarkdown: validationFile.text, validationPath: validationFile.path } : {}),
    designBoards,
    acceptance
  };
}

function readSingleSpecFile(root: string, fileRel: string, archived: boolean, mode: 'single' | 'legacy' = 'single'): SpecPackage {
  const abs = resolveProjectPath(root, fileRel, 'spec document');
  const markdown = readFileSync(abs, 'utf8');
  const { meta, body } = parseFrontmatter(markdown);
  const slug = path.posix.basename(fileRel, '.md');
  const id = typeof meta.id === 'string' && meta.id.trim() ? meta.id.trim() : slug;
  const title = typeof meta.title === 'string' && meta.title.trim() ? meta.title.trim() : firstHeading(body, slug);
  const summary = typeof meta.summary === 'string' && meta.summary.trim() ? meta.summary.trim() : firstParagraph(body);
  const designBoards: SpecDesignBoard[] = [];
  extractDesignBoardsFromMarkdown(root, markdown, path.posix.dirname(fileRel), designBoards);
  const acceptance = parseAcceptanceCriteria(markdown);
  return {
    id,
    slug,
    title,
    summary,
    status: normalizeStatus(meta.status, archived),
    mode,
    archived,
    updatedAt: new Date(statSync(abs).mtimeMs).toISOString(),
    rootPath: fileRel,
    specMarkdown: markdown,
    specPath: fileRel,
    designBoards,
    acceptance
  };
}

export function listSpecPackages(root: string, options: { includeArchived?: boolean; includeLegacy?: boolean } = {}): SpecPackage[] {
  const results: SpecPackage[] = [];
  const scanDir = (relDir: string, archived: boolean) => {
    const abs = path.resolve(root, relDir);
    if (!existsSync(abs) || !statSync(abs).isDirectory()) return;
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue;
      if (entry.isDirectory()) {
        if (!archived && entry.name === 'archive') continue;
        const pkg = readPackageDir(root, entry.name, path.posix.join(relDir, entry.name), archived);
        if (pkg) results.push(pkg);
      } else if (entry.isFile() && entry.name.endsWith('.md') && !/^(?:index|README)\.md$/i.test(entry.name)) {
        results.push(readSingleSpecFile(root, path.posix.join(relDir, entry.name), archived, 'single'));
      }
    }
  };

  scanDir('docs/specs', false);
  if (options.includeArchived) scanDir('docs/specs/archive', true);

  // Read-only legacy compatibility for projects that have not yet migrated docs/product-specs or docs/exec-plans
  if (options.includeLegacy !== false) {
    const existingIds = new Set(results.map((r) => r.id));
    for (const legacyDir of ['docs/product-specs', 'docs/exec-plans/active']) {
      const abs = path.resolve(root, legacyDir);
      if (!existsSync(abs) || !statSync(abs).isDirectory()) continue;
      for (const entry of readdirSync(abs, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.md') || /^(?:index|README)\.md$/i.test(entry.name)) continue;
        const item = readSingleSpecFile(root, path.posix.join(legacyDir, entry.name), false, 'legacy');
        if (!existingIds.has(item.id)) {
          existingIds.add(item.id);
          results.push(item);
        }
      }
    }
  }

  return results.sort((a, b) => Number(a.archived) - Number(b.archived) || b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title));
}

export function findSpecPackage(root: string, ref: string): SpecPackage | null {
  const all = listSpecPackages(root, { includeArchived: true, includeLegacy: true });
  return all.find((item) => item.id === ref || item.slug === ref || item.rootPath === ref) ?? null;
}

export function createSpecPackage(
  root: string,
  slug: string,
  options: { title?: string; mode?: 'package' | 'single'; locale?: 'zh-CN' | 'en' } = {}
): { path: string; files: string[]; slug: string } {
  if (!SAFE_SLUG.test(slug)) throw new Error('SPEC_SLUG_INVALID');
  const locale = options.locale ?? loadProjectConfig(root).locale;
  const zh = locale === 'zh-CN';
  const title = options.title?.trim() || slug;
  const mode = options.mode ?? 'package';

  if (mode === 'single') {
    const rel = `docs/specs/${slug}.md`;
    const abs = resolveProjectPath(root, rel, 'spec file');
    if (existsSync(abs)) throw new Error(`SPEC_ALREADY_EXISTS:${rel}`);
    mkdirSync(path.dirname(abs), { recursive: true });
    const content = zh ? `---
id: ${slug}
title: ${title}
summary: 明确本次变更的业务目标、关键技术选型、实施步骤与验收结果。
status: draft
---

# ${title}

## 目标与场景

说明要解决的问题、涉及角色与关键边界。

## 关键技术选型

\`\`\`lumine-view
version: 1
id: tech-choice
type: decision
title: 方案取舍
choice: 写明本次选定的技术方案
alternatives:
  - 备选方案 A
rationale: 说明为什么选择该方案以及代价边界
basis: documented
\`\`\`

## 实施步骤

1. 步骤一
2. 步骤二

## 验收标准与实测矩阵

### AC-001：核心行为可观察通过

说明前提、动作与预期结果。

| 验收项 | 自动化测试 | 真实运行 | 知识同步 | 人工验收 | 备注 |
| --- | --- | --- | --- | --- | --- |
| AC-001 | pending | pending | pending | pending | 待运行 ./.lumine/cli verify |
` : `---
id: ${slug}
title: ${title}
summary: Goal, key technical decisions, implementation steps, and acceptance criteria for this change.
status: draft
---

# ${title}

## Goal & Scenarios

Describe the user problem, actors, and boundaries.

## Key Technical Decisions

\`\`\`lumine-view
version: 1
id: tech-choice
type: decision
title: Technical choice
choice: Chosen technical approach
alternatives:
  - Alternative A
rationale: Why this option fits best and its trade-offs
basis: documented
\`\`\`

## Implementation Steps

1. Step 1
2. Step 2

## Acceptance & Verification Matrix

### AC-001: Observable core behavior passes

Describe preconditions, actions, and observable outcome.

| AC | Automated | Runtime | Knowledge | Human | Notes |
| --- | --- | --- | --- | --- | --- |
| AC-001 | pending | pending | pending | pending | Run ./.lumine/cli verify |
`;
    writeFileSync(abs, content, 'utf8');
    return { path: rel, files: [rel], slug };
  }

  const dirRel = `docs/specs/${slug}`;
  const absDir = resolveProjectPath(root, dirRel, 'spec package');
  if (existsSync(absDir)) throw new Error(`SPEC_ALREADY_EXISTS:${dirRel}`);
  mkdirSync(path.join(absDir, 'design'), { recursive: true });
  const specRel = `${dirRel}/spec.md`;
  const planRel = `${dirRel}/plan.md`;
  const valRel = `${dirRel}/validation.md`;

  const specContent = zh ? `---
id: ${slug}
title: ${title}
summary: 明确产品目标、业务规则、关键技术选型与可观察验收标准。
status: spec-review
---

# ${title}

## 目标与范围

说明为谁解决什么问题、包含范围与非目标。

## 场景规则与关键技术选型

可直接在此记录影响产品体验或数据契约的关键技术选型（使用 \`lumine-view\` 的 \`decision\` / \`comparison\` / \`callout\` 块）。

## 验收标准

### AC-001：核心场景可观察通过

描述前提条件、用户操作与系统可观察结果。
` : `---
id: ${slug}
title: ${title}
summary: Product goals, rules, key technical decisions, and observable acceptance criteria.
status: spec-review
---

# ${title}

## Goals & Scope

Describe who benefits, in-scope changes, and non-goals.

## Scenarios, Rules & Key Technical Decisions

Document business rules alongside key technical or data choices that shape the design.

## Acceptance Criteria

### AC-001: Core observable scenario passes

Describe preconditions, actions, and expected observable results.
`;

  const planContent = zh ? `---
id: ${slug}-plan
title: ${title} · 实施计划
status: draft
---

# ${title} · 实施计划

## 改动模块与落点

列出受影响仓库、核心模块及文件边界。

## 实施里程碑

1. 里程碑一
2. 里程碑二

## 验证安排

说明自动化命令、真实运行验证、Wiki 同步范围与人工抽查项。
` : `---
id: ${slug}-plan
title: ${title} · Implementation Plan
status: draft
---

# ${title} · Implementation Plan

## Affected Modules

List affected repositories, modules, and file boundaries.

## Milestones

1. Milestone 1
2. Milestone 2

## Verification Plan

List automated commands, runtime checks, Wiki updates, and human checks.
`;

  const valContent = zh ? `---
id: ${slug}-validation
title: ${title} · 四维验收记录
status: draft
---

# ${title} · 四维验收记录

| 验收项 | 自动化测试 | 真实运行 | 知识同步 | 人工验收 | 证据说明 |
| --- | --- | --- | --- | --- | --- |
| AC-001 | pending | pending | pending | pending | 待运行 ./.lumine/cli verify |
` : `---
id: ${slug}-validation
title: ${title} · 4D Verification Record
status: draft
---

# ${title} · 4D Verification Record

| AC | Automated | Runtime | Knowledge | Human | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC-001 | pending | pending | pending | pending | Pending ./.lumine/cli verify |
`;

  writeFileSync(path.join(absDir, 'spec.md'), specContent, 'utf8');
  writeFileSync(path.join(absDir, 'plan.md'), planContent, 'utf8');
  writeFileSync(path.join(absDir, 'validation.md'), valContent, 'utf8');
  return { path: dirRel, files: [specRel, planRel, valRel], slug };
}

export function archiveSpecPackage(root: string, ref: string): { from: string; to: string; id: string } {
  const pkg = findSpecPackage(root, ref);
  if (!pkg) throw new Error(`SPEC_NOT_FOUND:${ref}`);
  if (pkg.archived) throw new Error(`SPEC_ALREADY_ARCHIVED:${pkg.id}`);
  if (pkg.mode === 'legacy') throw new Error(`SPEC_LEGACY_READONLY:${pkg.id}`);

  const fromAbs = resolveProjectPath(root, pkg.rootPath, 'spec archive source');
  const archiveBase = resolveProjectPath(root, 'docs/specs/archive', 'spec archive directory');
  mkdirSync(archiveBase, { recursive: true });
  const targetName = path.basename(fromAbs);
  const toRel = path.posix.join('docs/specs/archive', targetName);
  const toAbs = resolveProjectPath(root, toRel, 'spec archive destination');
  if (existsSync(toAbs)) throw new Error(`SPEC_ARCHIVE_EXISTS:${toRel}`);

  // Update status: archived in the primary spec markdown before moving
  if (pkg.specPath) {
    const specAbs = resolveProjectPath(root, pkg.specPath, 'spec markdown');
    const raw = readFileSync(specAbs, 'utf8');
    const updated = /^status:\s*[^\n]+$/m.test(raw)
      ? raw.replace(/^status:\s*[^\n]+$/m, 'status: archived')
      : raw.replace(/^---\r?\n/, '---\nstatus: archived\n');
    writeFileSync(specAbs, updated, 'utf8');
  }
  renameSync(fromAbs, toAbs);
  return { from: pkg.rootPath, to: toRel, id: pkg.id };
}

export function checkSpecPackages(root: string, targetRef?: string): { ok: boolean; issues: ContractIssue[]; packages: SpecPackage[] } {
  const packages = targetRef
    ? (() => { const found = findSpecPackage(root, targetRef); if (!found) throw new Error(`SPEC_NOT_FOUND:${targetRef}`); return [found]; })()
    : listSpecPackages(root, { includeArchived: false, includeLegacy: false });
  const issues: ContractIssue[] = [];

  for (const pkg of packages) {
    for (const board of pkg.designBoards) {
      if (board.kind === 'html-prototype' && board.filePath) {
        const abs = resolveProjectPath(root, board.filePath, 'html prototype');
        if (!existsSync(abs) || !statSync(abs).isFile() || !readFileSync(abs, 'utf8').trim()) {
          issues.push({ code: 'SPEC_DESIGN_MISSING', path: board.filePath, message: `Missing or empty HTML prototype: ${board.filePath}`, remediation: 'Restore the prototype file or update the design reference.' });
        }
      } else if (board.kind === 'open-artifact-board') {
        if (board.filePath) {
          const abs = resolveProjectPath(root, board.filePath, 'open-artifact artboard');
          if (!existsSync(abs) || !statSync(abs).isFile()) {
            issues.push({ code: 'SPEC_CANVAS_BOARD_MISSING', path: board.filePath, message: `Missing Open Artifact artboard: ${board.filePath}`, remediation: 'Ensure the canvas artboard is present in the handoff directory.' });
          }
        } else if (board.canvasDir) {
          const manifest = path.posix.join(board.canvasDir, 'project', 'canvas.json');
          if (!existsSync(resolveProjectPath(root, manifest, 'canvas manifest'))) {
            issues.push({ code: 'SPEC_CANVAS_MISSING', path: manifest, message: `Missing Open Artifact canvas manifest: ${manifest}`, remediation: 'Publish or adopt the canvas directory before handoff.' });
          }
        }
      } else if (board.kind === 'in-place-ui' && board.componentPath) {
        const cleanPath = board.componentPath.split('#')[0];
        const abs = resolveProjectPath(root, cleanPath, 'in-place component');
        if (!existsSync(abs)) {
          issues.push({ code: 'SPEC_INPLACE_MISSING', path: cleanPath, message: `In-place UI component not found: ${cleanPath}`, remediation: 'Verify the component path listed in design-showcase.' });
        }
      }
    }
  }
  return { ok: issues.length === 0, issues, packages };
}
