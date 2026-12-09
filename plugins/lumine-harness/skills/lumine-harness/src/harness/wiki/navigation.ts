import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { loadProjectConfig } from '../core/project-config.ts';
import { containedPath, hash } from './files.ts';
import { LEGACY_NAVIGATION_PATH, NAVIGATION_GROUPS, NAVIGATION_PATH, validateNavigation } from './navigation-contract.ts';
import type { CheckIssue, EditorialNavigation, EditorialPlacement, EditorialRole, KnowledgeDocument, Locale, NavigationContent, NavigationGroup, NavigationGroupId, NormativeChange } from './types.ts';

const roles: Record<string, EditorialRole> = {
  overview: 'overview', business: 'business', scenario: 'scenario', 'engineering-standard': 'standard', standard: 'standard', policy: 'standard',
  guide: 'guide', 'engineering-guide': 'guide', example: 'example', 'engineering-example': 'example',
  decision: 'decision', 'domain-language': 'decision', history: 'history'
};

function isHistorical(document: KnowledgeDocument): boolean { return ['historical', 'archived', 'completed'].includes(document.status); }

export function editorialRole(document: KnowledgeDocument, overview?: string | null): EditorialRole {
  if (isHistorical(document)) return 'history';
  if (document.id === overview) return 'overview';
  return Object.hasOwn(roles, document.type) ? roles[document.type] : 'implementation';
}

export function editorialPlacement(document: KnowledgeDocument, navigation: EditorialNavigation): EditorialPlacement {
  if (document.collection !== 'wiki') return {};
  const rule = navigation.norms.find((item) => document.id === item.id && !navigation.issues.some((issue) => issue.severity === 'error' && issue.document === item.id));
  return { editorialRole: editorialRole(document, navigation.overview), ...(rule ? { normativeScope: rule.scope } : {}) };
}

function defaultGroupForDoc(doc: KnowledgeDocument): NavigationGroupId {
  if (isHistorical(doc)) return 'reference';
  const primaryPillar = doc.pillars?.[0];
  if (primaryPillar === 'operations') return 'operate';
  if (primaryPillar === 'data-model' || primaryPillar === 'interfaces' || primaryPillar === 'decisions') return 'reference';
  const role = editorialRole(doc);
  if (['guide', 'standard', 'example'].includes(role)) return 'operate';
  if (role === 'decision' || role === 'history') return 'reference';
  return 'understand';
}

export function validateNavigationTargets(content: NavigationContent, input: Iterable<KnowledgeDocument>): CheckIssue[] {
  const documents = new Map([...input].filter((document) => document.collection === 'wiki').map((document) => [document.id, document]));
  const placements = new Map(content.groups.flatMap((group) => group.sections.flatMap((section) => section.documents.map((id) => [id, group.id] as const))));
  const hidden = new Set(content.unlisted.map((item) => item.id));
  const issues: CheckIssue[] = [];
  const error = (code: string, document: string | undefined, message: string): void => { issues.push({ code, document, severity: 'error', message }); };
  const overview = content.overview ? documents.get(content.overview) : undefined;
  if (documents.size > 0 && (!overview || overview.status !== 'current')) error('NAVIGATION_OVERVIEW_MISSING', content.overview ?? undefined, 'The homepage requires a current Wiki overview.');
  for (const id of [...placements.keys(), ...hidden]) if (!documents.has(id)) error('NAVIGATION_TARGET_MISSING', id, 'Resolve the page by its stable Wiki ID.');
  for (const [id, document] of documents) {
    if (isHistorical(document) && placements.has(id) && placements.get(id) !== 'reference') error('NAVIGATION_HISTORY_PROMOTED', id, 'Place historical pages under reference.');
  }
  for (const norm of content.norms) {
    const document = documents.get(norm.id);
    if (!document || document.status !== 'current' || !['standard', 'guide'].includes(editorialRole(document)) || placements.get(norm.id) !== 'operate')
      error('NAVIGATION_NORM_ROLE_CONFLICT', norm.id, 'An authorized norm must be a current standard or guide under operate.');
  }
  return issues;
}

/** Auto-places any current Wiki documents not yet explicitly listed into pillar-matched default sections so new pages appear immediately without friction. */
function autoPlaceUnlisted(content: NavigationContent, locale: Locale, documents: KnowledgeDocument[]): NavigationContent {
  const wikiDocs = documents.filter((d) => d.collection === 'wiki');
  const placed = new Set<string>([
    ...(content.overview ? [content.overview] : []),
    ...content.groups.flatMap((g) => g.sections.flatMap((s) => s.documents)),
    ...content.unlisted.map((u) => u.id)
  ]);
  const missing = wikiDocs.filter((d) => !placed.has(d.id) && d.status === 'current');
  if (!missing.length) return content;

  const groups = content.groups.map((g) => ({ ...g, sections: g.sections.map((s) => ({ ...s, documents: [...s.documents] })) }));
  const labels: Record<NavigationGroupId, string> = locale === 'zh-CN'
    ? { understand: '架构与功能', operate: '开发与运行指南', reference: '参考与契约' }
    : { understand: 'Architecture & Features', operate: 'Development & Operations', reference: 'Reference & Contracts' };

  for (const doc of missing) {
    const groupId = defaultGroupForDoc(doc);
    let group = groups.find((g) => g.id === groupId);
    if (!group) { group = { id: groupId, sections: [] }; groups.push(group); }
    const targetSection = group.sections[0] ?? (() => {
      const sec = { id: `auto-${groupId}`, title: labels[groupId], documents: [] as string[] };
      group!.sections.push(sec);
      return sec;
    })();
    targetSection.documents.push(doc.id);
  }
  return { ...content, groups };
}

function defaultNavigation(wikiRoot: string, locale: Locale, input: KnowledgeDocument[]): NavigationContent {
  const documents = input.filter((document) => document.collection === 'wiki');
  const overview = documents.find((document) => document.path === path.posix.join(wikiRoot, 'README.md') && document.status === 'current') ??
    documents.find((document) => (document.type === 'overview' || document.pillars?.includes('overview')) && document.status === 'current');
  const labels = locale === 'zh-CN' ? ['项目知识', '开发与操作指南', '参考与历史'] : ['Project knowledge', 'Development and operations guides', 'Reference & History'];
  const groups: NavigationGroup[] = NAVIGATION_GROUPS.map((id, index) => {
    const ids = documents.filter((document) => {
      if (document.id === overview?.id) return false;
      return defaultGroupForDoc(document) === id;
    }).map((document) => document.id);
    return { id, sections: ids.length ? [{ id: `auto-${id}`, title: labels[index], documents: ids }] : [] };
  });
  return { schemaVersion: 1, overview: overview?.id ?? null, groups, unlisted: [], norms: [] };
}

export function navigationFilePath(root: string): string | null {
  const config = loadProjectConfig(root);
  const wikiRoot = config.wiki?.root ?? 'docs/repowiki';
  const canonical = containedPath(root, NAVIGATION_PATH, false);
  if (existsSync(canonical)) return canonical;
  const legacyInWiki = containedPath(root, `${wikiRoot}/_navigation.json`, false);
  if (existsSync(legacyInWiki)) return legacyInWiki;
  const legacyState = containedPath(root, LEGACY_NAVIGATION_PATH, false);
  if (existsSync(legacyState)) return legacyState;
  return null;
}

export function readNavigation(root: string, documents: KnowledgeDocument[]): EditorialNavigation {
  const config = loadProjectConfig(root);
  const locale: Locale = config.locale === 'zh-CN' ? 'zh-CN' : 'en';
  const wikiRoot = config.wiki?.root ?? 'docs/repowiki';
  const navFile = navigationFilePath(root);
  if (!navFile) {
    return {
      ...defaultNavigation(wikiRoot, locale, documents),
      mode: 'editorial',
      revision: hash('default-nav'),
      issues: []
    };
  }
  const source = readFileSync(navFile, 'utf8');
  try {
    const validated = validateNavigation(JSON.parse(source));
    const issues = validateNavigationTargets(validated, documents);
    const merged = autoPlaceUnlisted(validated, locale, documents);
    return { ...merged, mode: 'editorial', revision: hash(source), issues };
  } catch (error) {
    return {
      ...defaultNavigation(wikiRoot, locale, documents),
      mode: 'legacy',
      revision: hash(source),
      issues: [{ code: 'NAVIGATION_INVALID', severity: 'error', message: error instanceof SyntaxError ? 'The navigation file is not valid JSON.' : String(error) }]
    };
  }
}

/** Routine text updates can change evidence, but not authorized requirements or their authority. */
export function assertNormativeChanges(previous: NavigationContent | null, next: NavigationContent | null, before: Map<string, KnowledgeDocument>, after: Map<string, KnowledgeDocument>, changes: NormativeChange[]): void {
  const previousRules = new Map(previous?.norms.map((norm) => [norm.id, norm.scope]));
  const nextRules = new Map(next?.norms.map((norm) => [norm.id, norm.scope]));
  const declared = new Set(changes.map((change) => change.id));
  for (const id of declared) if (!previousRules.has(id) && !nextRules.has(id)) throw new Error(`NORMATIVE_CHANGE_UNREGISTERED:${id}`);
  for (const id of new Set([...previousRules.keys(), ...nextRules.keys()])) {
    const from = before.get(id), to = after.get(id);
    const textChanged = from?.body !== to?.body || from?.title !== to?.title || from?.summary !== to?.summary || from?.type !== to?.type || from?.status !== to?.status;
    if ((textChanged || previousRules.get(id) !== nextRules.get(id)) && !declared.has(id)) throw new Error(`NORMATIVE_CHANGE_REQUIRED:${id}`);
  }
}
