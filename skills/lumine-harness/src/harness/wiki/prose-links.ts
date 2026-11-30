import { existsSync } from 'node:fs';
import path from 'node:path';
import { marked } from '../vendor/marked.ts';
import { splitReference } from './reader-model.ts';
import type { CheckIssue, KnowledgeDocument } from './types.ts';

/** Inspect rendered Markdown links, including resolved reference definitions. Never render or execute HTML. */
function linkCounts(body: string): Map<string, number> {
  const counts = new Map<string, number>();
  if (body.includes('[')) {
    marked.walkTokens(marked.lexer(body), token => {
      // An image description is rendered as alt text, including any nested link syntax.
      if (token.type === 'image') token.tokens = [];
      if (token.type === 'link') counts.set(token.href, (counts.get(token.href) ?? 0) + 1);
    });
  }
  return counts;
}

export function readerOnlyLinks(
  root: string, doc: KnowledgeDocument, wikiPaths: ReadonlyMap<string, string>, previousBody?: string
): CheckIssue[] {
  if (doc.body === previousBody) return [];
  const issues: CheckIssue[] = [];
  const existing = previousBody === undefined ? new Map<string, number>() : linkCounts(previousBody);
  for (const [href, count] of linkCounts(doc.body)) {
    // Real paths, local anchors, external URLs and source: links have other owners.
    const { id, fragment } = splitReference(href);
    if (!id || /[/?\\:]/.test(id) || count <= (existing.get(href) ?? 0)) continue;
    const target = wikiPaths.get(id);
    if (!target || existsSync(path.resolve(root, path.dirname(doc.path), id))) continue;
    const relative = path.posix.relative(path.posix.dirname(doc.path), target);
    const destination = relative.replaceAll('%', '%25').replaceAll('#', '%23') + (fragment ? '#' + fragment : '');
    issues.push({
      code: 'WIKI_LINK_REQUIRES_PATH', severity: 'warning', document: doc.id,
      message: doc.locale === 'zh-CN'
        ? `${doc.path} — 正文链接 ${href} 只在 Lumine 阅读器中可用。请链接到 <${destination}>。`
        : `${doc.path} — The link ${href} only opens in the Lumine reader. Link to <${destination}>.`
    });
  }
  return issues;
}
