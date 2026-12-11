import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { analyzeChangeLens, extractFileSymbols } from '../wiki/change-lens.ts';
import { syncWiki } from '../wiki/engine.ts';
import { serveWiki } from '../wiki/server.ts';
import { exportWikiSite } from '../wiki/export.ts';

function createGitFixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lumine-lens-'));
  const put = (rel: string, content: string) => {
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content, 'utf8');
  };
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  git('init');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');

  put('.lumine/root.json', JSON.stringify({ schemaVersion: 2, kind: 'lumine-root' }));
  put('.lumine/project.json', JSON.stringify({
    schemaVersion: 4, workflowVersion: 3, locale: 'en',
    repositories: [{ id: 'project', path: '.' }],
    wiki: { root: 'docs/repo-wiki', watchScopes: [{ repoId: 'project', path: 'src' }] },
  }));
  put('src/billing.ts', 'export function chargeCard() { return true; }\nexport function refundCard() { return false; }\n');
  put('docs/repo-wiki/billing.md', [
    '---',
    'title: Billing Engine',
    'summary: Handles charges.',
    'question: How are cards charged?',
    'pillars: [features]',
    '---',
    '',
    '# Billing Engine',
    '',
    'See [chargeCard](source://src/billing.ts#chargeCard).',
  ].join('\n'));
  put('reader/index.html', '<html>Reader</html>');
  put('reader/reader.js', 'console.log(1);');

  syncWiki(root, [], { all: true });
  git('add', '-A');
  git('commit', '-m', 'initial');
  return { root, put, assetsRoot: path.join(root, 'reader'), clean: () => rmSync(root, { recursive: true, force: true }) };
}

test('extractFileSymbols detects TypeScript and Go functions/types cleanly', () => {
  const tsSyms = extractFileSymbols('export function handleOrder() {}\nexport class CartStore {}\n', 'src/order.ts');
  assert.ok(tsSyms.has('handleOrder') && tsSyms.has('CartStore'));
  const goSyms = extractFileSymbols('package api\nfunc (s *Srv) CreateUser() {}\ntype UserDTO struct {}\n', 'api/user.go');
  assert.ok(goSyms.has('CreateUser') && goSyms.has('UserDTO'));
});

test('analyzeChangeLens maps modified symbols to needs-sync Wiki docs, serves /api/lens, and exports data/lens.json', async () => {
  const f = createGitFixture();
  let server: Awaited<ReturnType<typeof serveWiki>> | undefined;
  try {
    // Modify anchored symbol, remove old symbol, add a brand new symbol
    f.put('src/billing.ts', 'export function chargeCard() { return "v2"; }\nexport function retryCharge() { return true; }\n');
    const report = analyzeChangeLens(f.root, { range: 'working' });
    assert.equal(report.summary.changedFiles, 1);
    assert.equal(report.affectedDocuments.length, 1);
    assert.equal(report.affectedDocuments[0].id, 'billing');
    assert.equal(report.affectedDocuments[0].syncStatus, 'needs-sync');
    assert.ok(report.changedSymbols.some((s) => s.symbol === 'retryCharge' && s.change === 'added'));
    assert.ok(report.changedSymbols.some((s) => s.symbol === 'refundCard' && s.change === 'removed'));

    server = await serveWiki(f.root, { port: 0, assetsRoot: f.assetsRoot });
    const res = await fetch(`${server.url}/api/lens?range=working`);
    assert.equal(res.status, 200);
    const json = await res.json() as typeof report;
    assert.equal(json.summary.needsSyncDocs, 1);

    const outDir = path.join(f.root, 'exported');
    await exportWikiSite(f.root, outDir, { assetsRoot: f.assetsRoot });
    assert.equal(existsSync(path.join(outDir, 'data/lens.json')), true);
  } finally {
    await server?.close();
    f.clean();
  }
});

test('analyzeChangeLens supports manual git pull ORIG_HEAD..HEAD, global lockfile drift on clean working tree, and short-history fallback', () => {
  const f = createGitFixture();
  const git = (...args: string[]) => execFileSync('git', args, { cwd: f.root, encoding: 'utf8', stdio: 'pipe' }).trim();
  try {
    const initialSha = git('rev-parse', 'HEAD');
    // Teammate edits code without running Agent / wiki sync across 2 commits
    f.put('src/billing.ts', 'export function chargeCard() { return "hand-written"; }\nexport function refundCard() { return false; }\n');
    git('add', '-A');
    git('commit', '-m', 'teammate manual code change');
    f.put('src/helper.ts', 'export function helperFn() { return 42; }\n');
    git('add', '-A');
    git('commit', '-m', 'teammate second commit');

    // Simulate git pull recording ORIG_HEAD pointing to pre-pull SHA while working tree is clean
    f.put('.git/ORIG_HEAD', `${initialSha}\n`);

    // 1. Clean working tree STILL detects global baselineDriftDocs from wiki.lock.json!
    const working = analyzeChangeLens(f.root, { range: 'working' });
    assert.equal(working.summary.changedFiles, 0);
    assert.equal(working.hasPulledRange, true);
    assert.equal(working.summary.baselineDriftDocs, 1);
    assert.equal(working.baselineDriftDocs?.[0]?.id, 'billing');

    // 2. Pulled range (ORIG_HEAD..HEAD) captures BOTH commits in one shot
    const pulled = analyzeChangeLens(f.root, { range: 'pulled' });
    assert.equal(pulled.summary.changedFiles, 2);
    assert.ok(pulled.changedFiles.some((c) => c.path === 'src/billing.ts'));
    assert.ok(pulled.changedFiles.some((c) => c.path === 'src/helper.ts'));
    assert.ok(pulled.changedSymbols.some((s) => s.symbol === 'helperFn' && s.change === 'added'));

    // 3. Requesting HEAD~5..HEAD on a 3-commit repo gracefully falls back to available history without error
    const shortHistory = analyzeChangeLens(f.root, { range: 'HEAD~5..HEAD' });
    assert.match(shortHistory.fallbackNote ?? '', /^shallow:3$/);
    assert.equal(shortHistory.summary.changedFiles, 2);
  } finally {
    f.clean();
  }
});

test('analyzeChangeLens groups unmapped code changes into uncoveredModules structural signals with threshold filtering', () => {
  const f = createGitFixture();
  const git = (...args: string[]) => execFileSync('git', args, { cwd: f.root, encoding: 'utf8', stdio: 'pipe' }).trim();
  try {
    // Seed existing unmapped files in two modules so we can test 1-modified vs 2-modified vs 1-added
    f.put('packages/quiet/a.ts', 'export const a = 1;\n');
    f.put('packages/busy/x.ts', 'export const x = 1;\n');
    f.put('packages/busy/y.ts', 'export const y = 1;\n');
    git('add', '-A');
    git('commit', '-m', 'seed unmapped modules');

    // Working tree: 1 modified in packages/quiet (below threshold), 2 modified in packages/busy (meets >=2), 1 added in packages/fresh (meets added>=1)
    f.put('packages/quiet/a.ts', 'export const a = 2;\n');
    f.put('packages/busy/x.ts', 'export const x = 2;\n');
    f.put('packages/busy/y.ts', 'export const y = 2;\n');
    f.put('packages/fresh/new.ts', 'export const fresh = true;\n');

    const report = analyzeChangeLens(f.root, { range: 'working' });
    const modules = report.uncoveredModules ?? [];
    assert.equal(report.summary.uncoveredModules, 2);
    assert.ok(modules.some((m) => m.module === 'packages/fresh' && m.addedCount === 1 && m.fileCount === 1));
    assert.ok(modules.some((m) => m.module === 'packages/busy' && m.addedCount === 0 && m.fileCount === 2));
    assert.equal(modules.some((m) => m.module === 'packages/quiet'), false);
  } finally {
    f.clean();
  }
});
