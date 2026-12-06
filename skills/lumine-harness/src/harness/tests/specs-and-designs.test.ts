import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { archiveSpecPackage, checkSpecPackages, createSpecPackage, listSpecPackages } from '../core/specs-manager.ts';
import { serveWiki } from '../wiki/server.ts';
import { exportWikiSite } from '../wiki/export.ts';

function createFixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lumine-specs-'));
  const put = (rel: string, content: string) => {
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content, 'utf8');
  };
  put('.lumine/root.json', JSON.stringify({ schemaVersion: 2, kind: 'lumine-root' }));
  put('.lumine/project.json', JSON.stringify({
    schemaVersion: 4, workflowVersion: 3, locale: 'zh-CN',
    repositories: [{ id: 'project', path: '.' }],
    wiki: { root: 'docs/repo-wiki', watchScopes: [] },
  }));
  put('docs/repo-wiki/README.md', '---\ntitle: Demo\nsummary: Demo wiki\n---\n# Demo\n');
  put('reader/index.html', '<html><body>Reader</body></html>');
  put('reader/reader.js', 'console.log("reader");');
  return { root, put, assetsRoot: path.join(root, 'reader'), clean: () => rmSync(root, { recursive: true, force: true }) };
}

test('specs-manager discovers multi-HTML prototypes, Open Artifact boards, in-place UI, single-file specs, and 4D AC matrix', async () => {
  const f = createFixture();
  let server: Awaited<ReturnType<typeof serveWiki>> | undefined;
  try {
    f.put('src/Checkout.tsx', 'export function Checkout() { return null; }\n');
    // 1. Directory package with 2 HTML prototypes + Open Artifact v3 canvas + in-place UI showcase + 4D AC matrix
    f.put('docs/specs/checkout-v2/spec.md', [
      '---',
      'title: Checkout v2 Redesign',
      'status: design-review',
      'summary: Multi-step checkout with saved payment methods.',
      '---',
      '',
      '# Checkout v2 Redesign',
      '',
      '```lumine-view',
      'version: 1',
      'id: inplace-checkout',
      'type: design-showcase',
      'kind: in-place',
      'items:',
      '  - label: Real Checkout Route',
      '    routeUrl: http://localhost:5173/checkout',
      '    componentPath: src/Checkout.tsx',
      '    states: [default, empty, error]',
      '```',
      '',
      '### AC-01: Express payment flow',
      'Users can complete checkout in 2 clicks.',
      '',
      '### AC-02: Responsive mobile drawer',
      'Cart summary collapses cleanly on 390px viewports.',
    ].join('\n'));
    f.put('docs/specs/checkout-v2/design/01-cart.html', '<!doctype html><html><body><h1>Cart Prototype</h1></body></html>');
    f.put('docs/specs/checkout-v2/design/02-payment.html', '<!doctype html><html><body><h1>Payment Prototype</h1></body></html>');
    f.put('docs/specs/checkout-v2/design/oa/project/canvas.json', JSON.stringify({
      v: 3,
      boards: {
        'mobile-checkout.dc.html': { title: 'OA Mobile Artboard' },
      },
    }));
    f.put('docs/specs/checkout-v2/design/oa/project/mobile-checkout.dc.html', '<!doctype html><html><body><p>OA Mobile Artboard</p></body></html>');
    f.put('docs/specs/checkout-v2/plan.md', '# Plan\n\nImplement cart and payment states.\n');
    f.put('docs/specs/checkout-v2/validation.md', [
      '# Validation',
      '',
      '| AC | Summary | Automated | Runtime | Knowledge | Human | Note |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      '| AC-01 | Express payment flow | passed | passed | passed | pending | Unit tests green |',
      '| AC-02 | Responsive mobile drawer | passed | na | pending | pending | Awaiting device review |',
    ].join('\n'));

    // 2. Single-file small spec created via API
    createSpecPackage(f.root, 'small-fix', { title: 'Small Button Fix', mode: 'single' });

    const check = checkSpecPackages(f.root);
    assert.equal(check.ok, true, JSON.stringify(check.issues));

    const specs = listSpecPackages(f.root);
    const checkout = specs.find((s) => s.slug === 'checkout-v2')!;
    assert.ok(checkout);
    assert.equal(checkout.mode, 'package');
    assert.equal(checkout.designBoards.filter((b) => b.kind === 'html-prototype').length, 2);
    assert.equal(checkout.designBoards.filter((b) => b.kind === 'open-artifact-board').length, 1);
    assert.equal(checkout.designBoards.filter((b) => b.kind === 'in-place-ui').length, 1);
    assert.equal(checkout.acceptance.length, 2);
    assert.equal(checkout.acceptance[0].automated, 'passed');
    assert.equal(checkout.acceptance[0].human, 'pending');

    const small = specs.find((s) => s.slug === 'small-fix')!;
    assert.equal(small.mode, 'single');

    // 3. Verify HTTP endpoints /api/specs and /api/spec-preview
    server = await serveWiki(f.root, { port: 0, assetsRoot: f.assetsRoot });
    const specsRes = await fetch(`${server.url}/api/specs`);
    assert.equal(specsRes.status, 200);
    const specsJson = await specsRes.json() as { specs: typeof specs };
    assert.ok(specsJson.specs.some((s) => s.slug === 'checkout-v2'));

    const htmlBoard = checkout.designBoards.find((b) => b.kind === 'html-prototype')!;
    const previewRes = await fetch(`${server.url}/api/spec-preview?spec=${encodeURIComponent(checkout.id)}&board=${encodeURIComponent(htmlBoard.id)}`);
    assert.equal(previewRes.status, 200);
    assert.match(await previewRes.text(), /Prototype/);

    // 4. Verify static export includes data/specs.json and static preview HTML files
    const outDir = path.join(f.root, 'exported');
    await exportWikiSite(f.root, outDir, { assetsRoot: f.assetsRoot });
    assert.equal(existsSync(path.join(outDir, 'data/specs.json')), true);
    const exportedSpecs = JSON.parse(readFileSync(path.join(outDir, 'data/specs.json'), 'utf8')) as { specs: typeof specs };
    const exportedBoard = exportedSpecs.specs.find((s) => s.slug === 'checkout-v2')!.designBoards.find((b) => b.kind === 'html-prototype')!;
    assert.ok(exportedBoard.staticUrl);
    assert.equal(existsSync(path.join(outDir, exportedBoard.staticUrl!)), true);

    // 5. Archive moves spec cleanly to docs/specs/archive/
    archiveSpecPackage(f.root, 'small-fix');
    assert.equal(listSpecPackages(f.root, { includeArchived: true }).find((s) => s.slug === 'small-fix')?.archived, true);
  } finally {
    await server?.close();
    f.clean();
  }
});
