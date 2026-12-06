import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inspectStorage, checkStorage, planCompaction, applyCompaction, recoverCompaction, pruneWikiStorage } from './wiki/compaction.ts';
import path from 'node:path';
import { requireHarnessRoot } from './core/root-resolver.ts';
import { applyUpdate, auditKnowledge, blueprintKnowledge, checkWiki, loadWikiConfig, prepareUpdate, queryKnowledge, recordUpdateDecision, recoverWiki, scanWiki, showKnowledge, syncWiki, mapKnowledge, outlineKnowledge, relatedKnowledge, recordSemanticReview, inspectKnowledge } from './wiki/engine.ts';
import { serveWiki } from './wiki/server.ts';
import { exportWikiSite } from './wiki/export.ts';
import { recordSourceDisposition, type SourceDispositionAction } from './wiki/dispositions.ts';
import { migrateWikiDocumentFormat, planWikiDocumentFormat } from './wiki/format-migration.ts';
import { renderKnowledgeMapMarkdown } from './wiki/map-markdown.ts';
import { contextKnowledge, impactKnowledge } from './wiki/context.ts';
import { wikiDiagnostic, wikiStatus } from './wiki/messages.ts';
import type { Candidate, ChangeManifest, Collection, Freshness, ReviewRecord } from './wiki/types.ts';

async function runWikiCommand(argv: string[]): Promise<void> {
  const args = [...argv];
  const option = (name: string): string | undefined => { const index = args.indexOf(name); if (index < 0) return undefined; const value = args[index + 1]; if (!value || value.startsWith('--')) throw new Error(`OPTION_VALUE_REQUIRED:${name}`); args.splice(index, 2); return value; };
  const rootArg = option('--root'), limit = option('--limit'), maxChars = option('--max-chars'), reference = option('--reference'), repoId = option('--repo'), type = option('--type'), freshness = option('--freshness'), collection = option('--collection'), port = option('--port'), candidate = option('--candidate'), decision = option('--decision'), reason = option('--reason'), manifestFile = option('--manifest'), reviewFile = option('--file'), direction = option('--direction'), topic = option('--topic'), scope = option('--scope'), fingerprint = option('--fingerprint'), outputFile = option('--output'), outDir = option('--out'), keepArg = option('--keep'), applyFile = option('--apply'), expect = option('--expect');
  const flag = (name: string): boolean => { const index = args.indexOf(name); if (index < 0) return false; args.splice(index, 1); return true; };
  const outline = flag('--outline'), full = flag('--full'), markdown = flag('--markdown'), storagePlan = flag('--plan'), rollback = flag('--rollback'), editorial = flag('--editorial'), includeHistory = flag('--include-history'), noSources = flag('--no-sources'), dryRun = flag('--dry-run'), syncAll = flag('--all'), compact = flag('--compact');
  if (outline && full) throw new Error('SHOW_MODE_CONFLICT');
  const jsonIndex = args.indexOf('--json'); if (jsonIndex >= 0) args.splice(jsonIndex, 1);
  if (markdown && (args[0] !== 'map' || jsonIndex >= 0)) throw new Error('MARKDOWN_MODE_CONFLICT');
  if (editorial && !(args[0] === 'storage' && args[1] === 'compact' && storagePlan && !applyFile)) throw new Error('NAVIGATION_PLAN_REQUIRED');
  if (includeHistory && args[0] !== 'query' && args[0] !== 'export') throw new Error('UNKNOWN_COMMAND');
  const root = requireHarnessRoot(rootArg ? { root: rootArg } : { cwd: process.cwd() }), config = loadWikiConfig(root);
  const output = (value: unknown): void => {
    if (jsonIndex >= 0 || !value || typeof value !== 'object') { process.stdout.write(`${JSON.stringify(value, null, 2)}\n`); return; }
    const data = value as Record<string, unknown>, zh = config.locale === 'zh-CN';
    let lines: string[];
    if (typeof data.markdown === 'string') lines = [data.markdown];
    else if (data.navigation && Array.isArray(data.topics)) lines = [renderKnowledgeMapMarkdown(value as ReturnType<typeof mapKnowledge>, (reference) => showKnowledge(root, reference), { locale: config.locale, wikiRoot: config.root })];
    else if (Array.isArray(data.topics) && !data.ruleRouting && !data.candidateOnly) lines = [(zh ? '知识地图' : 'Knowledge map'), ...data.topics.map((topic: { title: string; id: string; parentId?: string; status: string; documentRefs: string[] }) => `${topic.parentId ? '  ' : ''}${topic.title} · ${topic.id} [${topic.status}] ${topic.documentRefs.join(', ')}`)];
    else if (data.coverage && Array.isArray(data.documents)) lines = data.documents.flatMap((doc: { id: string; title: string; sections: { id: string; title: string; level: number }[] }) => [`${doc.title} · ${doc.id}`, ...doc.sections.map((section) => `${'  '.repeat(section.level)}${section.title} · ${doc.id}#${section.id}`)]);
    else if (Array.isArray(data.relations)) lines = data.relations.map((relation: { target: string; title: string; kind: string; direction: string; note?: string }) => `${relation.direction} ${relation.kind}: ${relation.title} · ${relation.target}${relation.note ? ' — ' + relation.note : ''}`);
    else if (data.ruleRouting) {
      const context = value as ReturnType<typeof contextKnowledge>;
      lines = [zh ? `任务背景：${context.question}` : `Task context: ${context.question}`,
        ...context.cards.flatMap(card => [`\n${card.title} · ${card.id}`, card.summary, ...card.matches.map(match => `${match.reference}\n${match.excerpt}`)]),
        zh ? '\n适用规范必须按 AGENTS.md 路由完整读取；下列条目不是规则摘要。' : '\nRead applicable rules in full through AGENTS.md; these references are not rule summaries.',
        ...context.requiredReading.map(rule => `${rule.title} · ${rule.reference} — ${rule.scope}`),
        ...context.related.map(item => `${zh ? '关联' : 'Related'}: ${item.title} · ${item.reference}${item.reason ? ' — ' + item.reason : ''}`),
        context.noAnswer ? (zh ? '当前知识未覆盖这个问题，请沿源码和测试核实。' : 'No matching knowledge. Investigate source and tests.') : '',
        `${zh ? '继续阅读' : 'Continue'}: wiki show <id#section>`];
    }
    else if (data.candidateOnly) {
      const impact = value as ReturnType<typeof impactKnowledge>;
      lines = [zh ? '知识影响候选；逐项判断语义变化后再更新。' : 'Knowledge impact candidates; assess semantic changes before updating.',
        ...impact.candidates.flatMap(item => [`\n${item.title} · ${item.id}`, ...item.reasons.map(reason => `${zh ? ({ source: '直接来源', scope: '关注范围', topic: '所属主题', relation: '关联机制' }[reason.kind]) : reason.kind}: ${reason.reference}`), ...item.sections, ...item.diagrams]),
        ...impact.unmatched.map(file => `${zh ? '尚无知识归属' : 'No knowledge ownership'}: ${file.repoId}:${file.path}`)];
    }
    else if (Array.isArray(data.cards)) lines = [(data.noAnswer ? (zh ? '未找到可靠匹配，请改写问题或直接核实源码。' : 'No reliable match. Reformulate the query or inspect source directly.') : (zh ? '相关知识' : 'Related knowledge')) + ` (${data.cards.length}/${data.total})`, ...data.cards.flatMap((card: { id: string; title: string; summary: string; freshness: string; reason: string; matches: { title: string; excerpt: string; reference: string }[]; sources: { repoId: string; path: string }[] }) => [`\n${card.title} · ${card.id} [${wikiStatus(card.freshness, config.locale)}]`, card.summary, ...(card.matches ?? []).map((match) => `${match.title} · ${match.reference}\n${match.excerpt}`), ...(card.reason ? [`${zh ? '匹配' : 'Matched'}: ${card.reason}`] : []), ...card.sources.map((source) => `  ${source.repoId}:${source.path}`)])];
    else if (Array.isArray(data.units)) lines = [zh ? '更新工作包已保存；核实来源后提交文本候选。' : 'Update packet saved. Verify sources before submitting text candidates.', `.lumine/wiki-state/updates/${data.id}/packet.json`, ...data.units.map((unit: { id: string; path: string }) => `${unit.id} · ${unit.path}`)];
    else if (Array.isArray(data.results)) lines = [`${zh ? '更新状态' : 'Update status'}: ${wikiStatus(String(data.status), config.locale)}`, ...data.results.map((result: { id: string; status: string; reason: string }) => `${result.id} [${wikiStatus(result.status, config.locale)}] ${result.reason}`)];
    else if (Array.isArray(data.documents)) lines = [zh ? '知识扫描' : 'Knowledge scan', ...data.documents.map((document: { id: string; freshness: string }) => `${document.id} [${wikiStatus(document.freshness, config.locale)}]`), `${zh ? '待分类文件' : 'Unclassified files'}: ${(data.unclassifiedFiles as string[]).length}`];
    else if (Array.isArray(data.pillars) && Array.isArray(data.topology)) {
      const bp = value as ReturnType<typeof blueprintKnowledge>;
      lines = [
        zh ? `项目知识画像（拓扑：${bp.topology.join(', ')}）` : `Repository Wiki Blueprint (topology: ${bp.topology.join(', ')})`,
        zh ? `技术栈与依赖 (${bp.stack.length})：${bp.stack.slice(0, 12).map((s) => `${s.name}@${s.version}`).join(' · ') || '无显式 manifest'}` : `Tech stack (${bp.stack.length}): ${bp.stack.slice(0, 12).map((s) => `${s.name}@${s.version}`).join(' · ') || 'none detected'}`,
        zh ? `9 大知识支柱（必选已覆盖 ${bp.summary.coveredRequiredPillars}/${bp.summary.requiredPillars}，部分 ${bp.summary.partialRequiredPillars}，缺失 ${bp.summary.missingRequiredPillars}，不适用 ${bp.summary.notApplicablePillars}）：` : `9 Knowledge Pillars (required covered ${bp.summary.coveredRequiredPillars}/${bp.summary.requiredPillars}, partial ${bp.summary.partialRequiredPillars}, missing ${bp.summary.missingRequiredPillars}, n/a ${bp.summary.notApplicablePillars}):`,
        ...bp.pillars.map((p) => `  [${p.status}/${p.applicability}] ${p.id} · ${p.title}${p.documents.length ? ` -> ${p.documents.join(', ')}` : p.suggestion ? ` — ${p.suggestion}` : ''}`),
        ...(bp.uncoveredModules.length ? [zh ? `未覆盖主要源码模块 (${bp.uncoveredModules.length})：` : `Uncovered major source modules (${bp.uncoveredModules.length}):`, ...bp.uncoveredModules.slice(0, 12).map((m) => `  ${m.repoId}:${m.path} (${m.codeFiles} files, ${m.languages.join('/')})`)] : [])
      ];
    }
    else if (Array.isArray(data.issues)) {
      const summary = data.summary as { documents?: number; requiredPillars?: number; coveredRequiredPillars?: number; missingRequiredPillars?: number; uncoveredModules?: number; visualBlockDocs?: number; sourcesTotal?: number; sourcesAnchored?: number; wallOfTextSections?: number; errorCount?: number; warningCount?: number } | undefined;
      lines = [
        `${zh ? '结构与质量检查' : 'Structure and quality check'}: ${wikiStatus(String(data.status), config.locale)}`,
        ...(summary ? [zh
          ? `概览：文档 ${summary.documents} 篇 | 必选支柱 ${summary.coveredRequiredPillars}/${summary.requiredPillars}（缺 ${summary.missingRequiredPillars}）| 未覆盖模块 ${summary.uncoveredModules} | 视觉块 ${summary.visualBlockDocs}/${summary.documents} | 锚定来源 ${summary.sourcesAnchored}/${summary.sourcesTotal} | 文字墙节 ${summary.wallOfTextSections} | 错误 ${summary.errorCount} / 提醒 ${summary.warningCount}`
          : `Summary: ${summary.documents} docs | required pillars ${summary.coveredRequiredPillars}/${summary.requiredPillars} (${summary.missingRequiredPillars} missing) | uncovered modules ${summary.uncoveredModules} | visual blocks ${summary.visualBlockDocs}/${summary.documents} | anchored sources ${summary.sourcesAnchored}/${summary.sourcesTotal} | text-wall sections ${summary.wallOfTextSections} | ${summary.errorCount} errors / ${summary.warningCount} warnings`] : []),
        ...data.issues.map((issue: { severity: string; code: string; document?: string; message: string }) => `[${wikiStatus(issue.severity, config.locale)}] ${issue.document ?? ''} ${issue.code}: ${issue.message}`),
        zh ? '本检查不证明语义准确、实际运行或人类接受。' : 'This check does not establish semantic accuracy, runtime behavior or human acceptance.'
      ];
    }
    else if (typeof data.url === 'string') lines = [`${zh ? '本地只读阅读器' : 'Local read-only reader'}: ${data.url}`];
    else if (Array.isArray(data.commands)) lines = [String(data.description), ...data.commands.map(String), ...(data.options as string[] ?? [])];
    else lines = [JSON.stringify(value, null, 2)];
    process.stdout.write(`${lines.join('\n')}\n`);
  };
  switch (args[0]) {
    case 'context': output(contextKnowledge(root, args.slice(1).join(' '), { limit: limit ? Number(limit) : undefined, maxChars: maxChars ? Number(maxChars) : undefined, reference })); break;
    case 'impact': output(impactKnowledge(root, args.slice(1).map(file => { const divider = file.indexOf(':'); if (divider < 1) throw new Error('IMPACT_PATH_INVALID'); return { repoId: file.slice(0, divider), path: file.slice(divider + 1) }; }))); break;
    case 'storage': {
      let result: unknown;
      if (args[1] === 'inspect' && args.length === 2) result = inspectStorage(root);
      else if (args[1] === 'check' && args.length === 2) result = checkStorage(root);
      else if (args[1] === 'prune' && args.length === 2) result = pruneWikiStorage(root, { keepCompleted: keepArg !== undefined ? Number(keepArg) : 5, dryRun });
      else if (args[1] === 'compact' && args.length === 2 && storagePlan && !applyFile) {
        const plan = planCompaction(root, { editorial }), bytes = JSON.stringify(plan, null, 2) + '\n';
        if (outputFile) { writeFileSync(path.resolve(outputFile), bytes, { flag: 'wx' }); result = { planFile: outputFile, planSha256: createHash('sha256').update(bytes).digest('hex'), operationId: plan.operationId, beforeBytes: plan.beforeBytes, afterBytes: plan.afterBytes, savedBytes: plan.savedBytes, protectedRecords: plan.protected.length }; }
        else result = plan;
      } else if (args[1] === 'compact' && args.length === 2 && applyFile && expect && !storagePlan) result = applyCompaction(root, readFileSync(path.resolve(applyFile), 'utf8'), expect);
      else if (args[1] === 'recover' && args.length === 3) result = recoverCompaction(root, args[2], { rollback });
      else throw new Error('STORAGE_ACTION_REQUIRED');
      if (jsonIndex >= 0 || (storagePlan && !outputFile)) output(result);
      else { const data = result as Record<string, unknown>; process.stdout.write((config.locale === 'zh-CN' ? 'Wiki 存储操作结果' : 'Wiki storage result') + '\n' + JSON.stringify(data, null, 2) + '\n'); }
      if ((result as {ok?: boolean}).ok === false) process.exitCode = 1;
      break;
    }
    case 'map': {
      const map = mapKnowledge(root);
      if (markdown) { const { issues } = inspectKnowledge(root); process.stdout.write(renderKnowledgeMapMarkdown(map, (reference) => showKnowledge(root, reference), { locale: config.locale, wikiRoot: config.root, issues })); }
      else output(map);
      break;
    }
    case 'related': output(relatedKnowledge(root, args.slice(1).join(' '), { direction: direction as 'in' | 'out' | 'both' | undefined })); break;
    case 'scan': output(scanWiki(root)); break;
    case 'classify': {
      const file = args[1], divider = scope?.indexOf(':') ?? -1;
      if (!file || !topic || divider < 1 || !['needs-explanation', 'covered', 'deferred'].includes(decision ?? '') || !reason || !fingerprint) throw new Error('SOURCE_DISPOSITION_ARGUMENTS_REQUIRED');
      output(recordSourceDisposition(root, { file, topicId: topic, scope: { repoId: scope!.slice(0, divider), path: scope!.slice(divider + 1) }, action: decision as SourceDispositionAction, reason, expectedFingerprint: fingerprint }));
      break;
    }
    case 'format': {
      if (args[1] === 'plan' && args.length === 2) output(planWikiDocumentFormat(root));
      else if (args[1] === 'apply' && args.length === 3) {
        const result = migrateWikiDocumentFormat(root, args[2]); output(result);
        if (result.status === 'blocked') process.exitCode = 1;
      } else throw new Error('FORMAT_ACTION_REQUIRED');
      break;
    }
    case 'query': output(queryKnowledge(root, args.slice(1).join(' '), { limit: limit ? Number(limit) : undefined, maxChars: maxChars ? Number(maxChars) : undefined, repoId, type, freshness: freshness as Freshness | undefined, collection: collection as Collection | undefined, includeHistory })); break;
    case 'show': output(outline ? outlineKnowledge(root, args.slice(1).join(' ') || undefined) : showKnowledge(root, args.slice(1).join(' '))); break;
    case 'check': { const result = checkWiki(root); output(result); if (result.status === 'failed') process.exitCode = 1; break; }
    case 'sync': {
      const result = syncWiki(root, args.slice(1), { all: syncAll, compact, dryRun });
      if (jsonIndex >= 0) output(result);
      else {
        const zh = config.locale === 'zh-CN';
        process.stdout.write([
          zh ? `Wiki 直接同步${result.dryRun ? '（预演）' : ''}：已同步 ${result.synced.length} · 已跳过 ${result.skipped.length} · 失败 ${result.failed.length}` : `Wiki sync${result.dryRun ? ' (dry-run)' : ''}: synced ${result.synced.length} · skipped ${result.skipped.length} · failed ${result.failed.length}`,
          ...result.synced.map((item) => `  [${item.status}] ${item.id} (${item.path}) — ${item.reason}`),
          ...result.failed.map((item) => `  [failed] ${item.id} (${item.path}) — ${item.reason}`)
        ].join('\n') + '\n');
      }
      if (result.failed.length) process.exitCode = 1;
      break;
    }
    case 'blueprint': output(blueprintKnowledge(root)); break;
    case 'audit': { const result = auditKnowledge(root); output(result); if (result.status === 'failed') process.exitCode = 1; break; }
    case 'update':
      if (args[1] === 'prepare') output(prepareUpdate(root, args.slice(2), manifestFile ? JSON.parse(readFileSync(path.resolve(manifestFile), 'utf8')) as ChangeManifest : undefined));
      else if (args[1] === 'review') { if (!reviewFile) throw new Error('REVIEW_FILE_REQUIRED'); output(recordSemanticReview(root, JSON.parse(readFileSync(path.resolve(reviewFile), 'utf8')) as ReviewRecord)); }
      else if (args[1] === 'decide') {
        if (!args[2] || !args[3] || !['keep-current', 'defer'].includes(decision ?? '') || !reason) throw new Error('UPDATE_DECISION_ARGUMENTS_REQUIRED');
        output(recordUpdateDecision(root, args[2], args[3], decision as 'keep-current' | 'defer', reason));
      }
      else if (args[1] === 'recover') output(recoverWiki(root));
      else if (args[1] === 'apply') {
        if (!args[2] || !candidate) throw new Error('UPDATE_PACKET_AND_CANDIDATE_REQUIRED');
        const value = JSON.parse(readFileSync(path.resolve(candidate), 'utf8')) as { candidates: Candidate[] } | Candidate[];
        const result = applyUpdate(root, args[2], Array.isArray(value) ? value : value.candidates); output(result);
        if (result.results.some((item) => item.status !== 'applied')) process.exitCode = 1;
      } else throw new Error('UPDATE_ACTION_REQUIRED');
      break;
    case 'export': {
      if (!outDir) throw new Error('EXPORT_OUT_REQUIRED');
      const result = await exportWikiSite(root, outDir, { includeSources: !noSources, includeHistory });
      if (jsonIndex >= 0) output(result);
      else process.stdout.write(`${config.locale === 'zh-CN' ? '静态 HTML 知识库已导出' : 'Static HTML Wiki exported'}: ${result.outDir}\n${config.locale === 'zh-CN' ? `文档 ${result.documents} 篇 · 源码片段 ${result.sources} 条 · 交互解释器 ${result.explainers} 个 · ${(result.totalBytes / 1024 / 1024).toFixed(2)} MB` : `${result.documents} docs · ${result.sources} sources · ${result.explainers} explainers · ${(result.totalBytes / 1024 / 1024).toFixed(2)} MB`}\n`);
      break;
    }
    case 'serve': {
      const result = await serveWiki(root, { port: port ? Number(port) : undefined });
      output({ url: result.url, locale: config.locale, readOnly: true });
      for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => { void result.close().then(() => process.exit(0)); });
      break;
    }
    default: if (args[0] && !['help', '--help', '-h'].includes(args[0])) throw new Error('UNKNOWN_COMMAND'); output({ description: config.locale === 'zh-CN' ? '文本知识库：画像、检索、核实、同步、审计、导出和阅读。' : 'Text knowledge: blueprint, query, verify, sync, audit, export and read.', commands: ["wiki blueprint [--json]", "wiki context <question> [--reference id] [--max-chars 12000]", "wiki impact <repo:path...>", 'wiki storage inspect|check', 'wiki storage prune [--keep 5] [--dry-run]', 'wiki storage compact --plan [--editorial] [--output plan.json]', 'wiki storage compact --apply <plan.json> --expect <plan-sha256>', 'wiki storage recover <operation-id> [--rollback]', 'wiki map [--markdown]', 'wiki audit', 'wiki sync [doc-id...] [--all] [--compact] [--dry-run]', 'wiki export --out <dir> [--no-sources] [--include-history]', 'wiki related <id> [--direction in|out|both]', 'wiki show [id] --outline', 'wiki show <id#fragment>', 'wiki show <id> --full', 'wiki update prepare --manifest <changes.json>', 'wiki update review --file <review.json>', 'wiki scan', 'wiki classify <repo:path> --topic <id> --scope <repo:path> --fingerprint <sha256> --decision needs-explanation|covered|deferred --reason <text>', 'wiki format plan', 'wiki format apply <document-id>', 'wiki query <text> [--limit 6] [--repo id] [--collection wiki|spec|plan] [--include-history]', 'wiki show <id|path|title>', 'wiki check', 'wiki update prepare [document-id...]', 'wiki update apply <packet-id> --candidate <json-file>', 'wiki update decide <packet-id> <document-id> --decision keep-current|defer --reason <text>', 'wiki update recover', 'wiki serve [--port 4318]'], options: ['--root <harness-root>', '--json'] });
  }
}
export async function runWikiCli(argv = process.argv.slice(2)): Promise<void> {
  try { await runWikiCommand(argv); }
  catch (error) {
    let locale: 'zh-CN' | 'en' = 'en';
    try { const rootIndex = argv.indexOf('--root'); locale = loadWikiConfig(requireHarnessRoot(rootIndex >= 0 ? { root: argv[rootIndex + 1] } : { cwd: process.cwd() })).locale; } catch { /* Root errors still have a stable diagnostic. */ }
    const diagnostic = wikiDiagnostic(error, locale);
    process.stderr.write(argv.includes('--json') ? `${JSON.stringify(diagnostic)}\n` : `[${diagnostic.code}] ${diagnostic.message}${diagnostic.candidates?.length ? `\n${diagnostic.candidates.join('\n')}` : ''}\n`);
    process.exitCode = 1;
  }
}
