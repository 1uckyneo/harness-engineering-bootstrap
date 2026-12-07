import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { archivePlanPackage, checkPlanPackages, createPlanPackage, listPlanPackages, readLatestVerifySummary } from '../core/plans-manager.ts';
import { serveWiki } from '../wiki/server.ts';
import { exportWikiSite } from '../wiki/export.ts';

function createFixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lumine-plans-'));
  const put = (rel: string, content: string | Buffer) => {
    const abs = path.join(root, rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, content);
  };
  put('.lumine/root.json', JSON.stringify({ schemaVersion: 2, kind: 'lumine-root', projectId: 'plans-demo', instructions: 'AGENTS.md', skills: '.agents/skills' }));
  put('.lumine/project.json', JSON.stringify({
    schemaVersion: 4, workflowVersion: 3, locale: 'zh-CN',
    repositories: [{ id: 'project', path: '.' }],
    design: { openArtifactDir: 'docs/plans' },
    wiki: { root: 'docs/repowiki', watchScopes: [] },
    selectedAdapters: [], extensions: {}
  }));
  put('docs/repowiki/README.md', '---\ntitle: Demo\nsummary: Demo repowiki\n---\n# Demo\n');
  put('reader/index.html', '<!doctype html><html><body><div id="app"></div></body></html>');
  put('reader/reader.js', 'console.log("reader");');
  put('reader/styles.css', 'body{}');
  return { root, put, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

test('plans-manager discovers multi-module specs, HTML prototypes, Open Artifact boards, tasks progress, validation assets & premature human approval check', async () => {
  const f = createFixture();
  try {
    f.put('docs/plans/checkout-v2/spec.md', [
      '---',
      'id: checkout-v2',
      'title: 结算页 v2 重构',
      'status: design-review',
      'summary: 支持优惠券与多地址切换的结算体验。',
      '---',
      '# 结算页 v2 重构',
      '',
      '查看 [购物车原型](./design/01-cart.html) 与 [子模块规格](./specs/01-coupons.md)。',
      '',
      '```lumine-view',
      'version: 1',
      'id: live-ui',
      'type: design-showcase',
      'kind: in-place',
      'title: 原位前端页面',
      'items:',
      '  - label: 结算主界面',
      '    routeUrl: http://localhost:5173/checkout',
      '    componentPath: src/CheckoutPage.tsx',
      '    states: [default, loading, empty]',
      '```',
      '',
      '### AC-01: 优惠券互斥计算正确',
      '叠加不可用优惠券时给出清晰提示。',
    ].join('\n'));
    f.put('docs/plans/checkout-v2/specs/01-coupons.md', '---\ntitle: 优惠券规则\n---\n# 优惠券规则\n\n### AC-02: 满减与折扣不叠加\n');
    f.put('docs/plans/checkout-v2/tasks.md', '# 实施任务\n\n- [x] 搭建核心状态\n- [ ] 接入结算页\n- [ ] 升格进 repowiki/features/\n');
    f.put('docs/plans/checkout-v2/design/01-cart.html', '<!doctype html><html><body><h1>Cart Prototype</h1></body></html>');
    f.put('docs/plans/checkout-v2/design/02-payment.html', '<!doctype html><html><body><h1>Payment Prototype</h1></body></html>');
    f.put('docs/plans/checkout-v2/design/oa/project/canvas.json', JSON.stringify({ v: 3, order: ['hero.dc.html'], boards: { 'hero.dc.html': { title: 'Checkout Hero' } } }));
    f.put('docs/plans/checkout-v2/design/oa/project/hero.dc.html', '<div>Hero Artboard</div>');
    f.put('docs/plans/checkout-v2/validation/README.md', [
      '# 分层验收',
      '',
      '- **AC-01**：自动化 passed · 运行 passed · 知识 na · 人工 pending — 已跑通单测',
      '- **AC-02**：自动化 passed · 运行 na · 知识 pending · 人工 approved — 无确认说明',
    ].join('\n'));
    // Minimal 1x1 PNG
    f.put('docs/plans/checkout-v2/validation/live.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'));
    f.put('docs/plans/checkout-v2/validation/report.json', JSON.stringify({ passed: true }));
    f.put('src/CheckoutPage.tsx', 'export function CheckoutPage() { return null; }\n');
    f.put('docs/plans/tiny-fix.md', '---\ntitle: 修复导出超时\nstatus: in-progress\n---\n# 修复导出超时\n\n- [x] 调大超时\n');
    f.put('.lumine/local/verify-receipt.json', JSON.stringify({
      schemaVersion: 1,
      ok: true,
      workspaceFingerprint: 'abc',
      verifiedAt: '2026-12-07T00:00:00.000Z',
      changedCodeCount: 1,
      needsSyncDocs: [],
      checks: [{ name: 'health', ok: true, summary: 'ok' }]
    }));

    const plans = listPlanPackages(f.root);
    assert.equal(plans.length, 2);
    const checkout = plans.find((p) => p.slug === 'checkout-v2')!;
    assert.equal(checkout.mode, 'multi');
    assert.equal(checkout.subSpecs.length, 1);
    assert.equal(checkout.subSpecs[0].title, '优惠券规则');
    assert.deepEqual(checkout.tasksSummary, { total: 3, done: 1, pending: 2 });
    assert.equal(checkout.designBoards.filter((b) => b.kind === 'html-prototype').length, 2);
    assert.equal(checkout.designBoards.filter((b) => b.kind === 'open-artifact-board').length, 1);
    assert.equal(checkout.designBoards.filter((b) => b.kind === 'in-place-ui').length, 1);
    assert.equal(checkout.validationAssets.filter((a) => a.kind === 'image').length, 1);
    assert.equal(checkout.validationAssets.filter((a) => a.kind === 'evidence').length, 1);
    assert.equal(checkout.acceptance.length, 2);
    assert.equal(checkout.acceptance[0].automated, 'passed');
    assert.equal(checkout.acceptance[0].knowledge, 'na');

    const latest = readLatestVerifySummary(f.root);
    assert.equal(latest?.ok, true);

    // Active plan with human=approved and no confirmation note/date triggers HUMAN_ACCEPTANCE_PREMATURE
    const check = checkPlanPackages(f.root);
    assert.equal(check.ok, false);
    assert.ok(check.issues.some((i) => i.code === 'HUMAN_ACCEPTANCE_PREMATURE'));

    // Verify /api/plans, /api/plan-preview, and /api/plan-asset
    const server = await serveWiki(f.root, { port: 0, assetsRoot: path.join(f.root, 'reader') });
    try {
      const listRes = await fetch(`${server.url}/api/plans`).then((r) => r.json()) as { plans: typeof plans; latestVerify: typeof latest };
      assert.equal(listRes.plans.length, 2);
      assert.equal(listRes.latestVerify?.ok, true);

      const board = checkout.designBoards.find((b) => b.kind === 'html-prototype')!;
      const previewRes = await fetch(`${server.url}/api/plan-preview?plan=checkout-v2&board=${encodeURIComponent(board.id)}`);
      assert.equal(previewRes.status, 200);
      assert.match(await previewRes.text(), /Cart Prototype/);

      const imgRes = await fetch(`${server.url}/api/plan-asset?plan=checkout-v2&path=${encodeURIComponent('docs/plans/checkout-v2/validation/live.png')}`);
      assert.equal(imgRes.status, 200);
      assert.equal(imgRes.headers.get('content-type'), 'image/png');
      assert.equal(imgRes.headers.get('x-content-type-options'), 'nosniff');

      const badRes = await fetch(`${server.url}/api/plan-asset?plan=checkout-v2&path=${encodeURIComponent('src/CheckoutPage.tsx')}`);
      assert.equal(badRes.status, 400);
    } finally {
      await server.close();
    }

    // Verify static export includes data/plans.json, previews/, and plan-assets/
    const outDir = path.join(f.root, 'dist-site');
    const exp = await exportWikiSite(f.root, outDir, { assetsRoot: path.join(f.root, 'reader') });
    assert.equal(exp.plans, 2);

    // Verify createPlanPackage and archivePlanPackage
    const created = createPlanPackage(f.root, 'new-search', { title: '搜索升级', mode: 'multi' });
    assert.equal(created.path, 'docs/plans/new-search');
    assert.ok(created.files.includes('docs/plans/new-search/tasks.md'));
    assert.ok(created.files.includes('docs/plans/new-search/validation/README.md'));
    assert.ok(created.files.includes('docs/plans/new-search/specs/01-module.md'));

    const archived = archivePlanPackage(f.root, 'new-search');
    assert.equal(archived.to, 'docs/plans/archive/new-search');
    assert.equal(listPlanPackages(f.root, { includeArchived: false }).some((p) => p.slug === 'new-search'), false);
    assert.equal(listPlanPackages(f.root, { includeArchived: true }).some((p) => p.slug === 'new-search' && p.archived), true);
  } finally {
    f.cleanup();
  }
});
