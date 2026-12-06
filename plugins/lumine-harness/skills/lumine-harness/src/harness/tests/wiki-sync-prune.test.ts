import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyUpdate, prepareUpdate, showKnowledge, syncWiki } from '../wiki/engine.ts';
import { pruneWikiStorage } from '../wiki/compaction.ts';
import { baselineFor, compactWikiDocument } from '../wiki/documents.ts';

function fixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lumine-wiki-sync-prune-'));
  mkdirSync(path.join(root, '.lumine/wiki-state'), { recursive: true });
  mkdirSync(path.join(root, 'docs/repo-wiki'), { recursive: true });
  mkdirSync(path.join(root, 'src'), { recursive: true });
  writeFileSync(path.join(root, '.lumine/root.json'), JSON.stringify({ schemaVersion: 2, kind: 'lumine-root' }));
  writeFileSync(path.join(root, '.lumine/project.json'), JSON.stringify({
    schemaVersion: 3, workflowVersion: 2, locale: 'zh-CN',
    repositories: [{ id: 'root', path: '.' }],
    wiki: { root: 'docs/repo-wiki', watchScopes: [{ repoId: 'root', path: 'src' }] }
  }));
  writeFileSync(path.join(root, '.lumine/wiki-state/storage.json'), JSON.stringify({ schemaVersion: 1, storageVersion: 3, objectAlgorithm: 'sha256' }));
  writeFileSync(path.join(root, 'src/core.ts'), 'export function runCore() {\n  return 1;\n}\n');
  const docPath = path.join(root, 'docs/repo-wiki/核心机制.md');
  const verboseDoc = `---
id: core-mech
title: 核心机制
summary: 说明核心执行机制。
type: mechanism
status: current
locale: zh-CN
---

# 核心机制

<a id="flow"></a>
## 执行流程

核心执行逻辑说明。

<!-- lumine-wiki-metadata:v1
{
  "repositories": [
    "root"
  ],
  "sources": [
    {
      "id": "core",
      "repoId": "root",
      "path": "src/core.ts",
      "title": "核心入口",
      "symbol": "runCore",
      "kind": "source"
    }
  ],
  "sections": [
    {
      "id": "flow",
      "sources": [
        "core"
      ]
    }
  ],
  "watchScopes": [
    {
      "repoId": "root",
      "path": "src"
    },
    {
      "repoId": "root",
      "path": "src/core.ts"
    }
  ]
}
-->
`;
  writeFileSync(docPath, verboseDoc);
  return { root, docPath, close: () => rmSync(root, { recursive: true, force: true }) };
}

test('wiki sync directly syncs edited markdown, compacts redundant metadata, and stays current without local cache', () => {
  const f = fixture();
  try {
    const beforeLines = readFileSync(f.docPath, 'utf8').split('\n').length;
    const dry = syncWiki(f.root, ['core-mech'], { compact: true, dryRun: true });
    assert.equal(dry.synced.length, 1);
    assert.equal(dry.synced[0].status, 'would-sync');
    assert.equal(baselineFor(f.root, 'core-mech'), null);

    const synced = syncWiki(f.root, ['core-mech'], { compact: true });
    assert.equal(synced.synced.length, 1);
    assert.equal(synced.synced[0].compacted, true);
    const afterText = readFileSync(f.docPath, 'utf8');
    assert.ok(afterText.split('\n').length < beforeLines * 0.65, 'compact mode substantially shrinks tail metadata lines');
    assert.doesNotMatch(afterText, /"kind":"source"/);
    assert.equal(showKnowledge(f.root, 'core-mech').freshness, 'current');

    // Deleting .lumine/local simulates a fresh teammate clone: committed observation stays current!
    rmSync(path.join(f.root, '.lumine/local'), { recursive: true, force: true });
    assert.equal(showKnowledge(f.root, 'core-mech').freshness, 'current');

    // Direct manual edit without sync marks unverified, and second wiki sync restores current.
    writeFileSync(f.docPath, afterText.replace('核心执行逻辑说明。', '更新后的核心执行逻辑说明。'));
    assert.equal(showKnowledge(f.root, 'core-mech').freshness, 'unverified');
    assert.equal(syncWiki(f.root).synced.length, 1);
    assert.equal(showKnowledge(f.root, 'core-mech').freshness, 'current');
  } finally {
    f.close();
  }
});

test('wiki storage prune removes old completed transactions/updates/orphan objects while protecting live baselines and unfinished packets', () => {
  const f = fixture();
  try {
    assert.equal(syncWiki(f.root, ['core-mech']).synced.length, 1);
    // Generate 8 completed update transactions + packets
    for (let i = 0; i < 8; i++) {
      const current = readFileSync(f.docPath, 'utf8');
      const packet = prepareUpdate(f.root, ['core-mech']);
      const updated = current.replace(/核心执行逻辑说明[^\n]*/, `核心执行逻辑说明 v${i}。`);
      assert.equal(applyUpdate(f.root, packet.id, [{ id: 'core-mech', markdown: updated }]).status, 'applied');
    }
    // Also create 1 unfinished prepared packet that MUST be protected from pruning
    const pendingPacket = prepareUpdate(f.root, ['core-mech']);

    const dry = pruneWikiStorage(f.root, { keepCompleted: 2, dryRun: true });
    assert.ok(dry.prunedTransactions >= 5);
    assert.ok(dry.prunedUpdates >= 5);
    assert.ok(dry.keptProtected >= 1);

    const pruned = pruneWikiStorage(f.root, { keepCompleted: 2, dryRun: false });
    assert.ok(pruned.savedBytes > 0);
    assert.ok(pruned.afterFiles < pruned.beforeFiles);
    assert.equal(existsSync(path.join(f.root, `.lumine/wiki-state/updates/${pendingPacket.id}/packet.json`)), true, 'unfinished prepared packet is protected');
    assert.ok(readdirSync(path.join(f.root, '.lumine/wiki-state/transactions')).length <= 2);
    assert.ok(baselineFor(f.root, 'core-mech'), 'live baseline preserved');
    assert.equal(showKnowledge(f.root, 'core-mech').freshness, 'current');
  } finally {
    f.close();
  }
});

test('compactWikiDocument deduplicates child watchScopes while preserving directory scope', () => {
  const md = `---
id: demo
title: Demo
summary: Summary
type: architecture
status: current
locale: en
---

# Demo

Body.

<!-- lumine-wiki-metadata:v1
{
  "repositories": ["root"],
  "sources": [
    { "id": "a", "repoId": "root", "path": "src/a.ts", "kind": "source" },
    { "id": "b", "repoId": "root", "path": "src/sub/b.ts", "kind": "source" }
  ],
  "watchScopes": [
    { "repoId": "root", "path": "src" },
    { "repoId": "root", "path": "src/a.ts" },
    { "repoId": "root", "path": "src/sub/b.ts" }
  ]
}
-->
`;
  const compacted = compactWikiDocument(md, 'docs/repo-wiki/demo.md');
  const tail = compacted.match(/<!-- lumine-wiki-metadata:v1\n([\s\S]*?)\n-->/)?.[1];
  assert.ok(tail);
  const parsed = JSON.parse(tail);
  assert.deepEqual(parsed.watchScopes, [{ repoId: 'root', path: 'src' }]);
  assert.equal(parsed.sources.length, 2);
  assert.doesNotMatch(compacted, /"kind":"source"/);
});
