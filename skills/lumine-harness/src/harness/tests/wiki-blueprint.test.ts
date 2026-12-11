import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { blueprintKnowledge } from '../wiki/engine.ts';

function makeRepo(setup: (root: string) => void) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lumine-wiki-blueprint-'));
  mkdirSync(path.join(root, '.lumine'), { recursive: true });
  mkdirSync(path.join(root, 'docs/repo-wiki'), { recursive: true });
  writeFileSync(path.join(root, '.lumine/root.json'), JSON.stringify({ schemaVersion: 2, kind: 'lumine-root' }));
  writeFileSync(path.join(root, '.lumine/project.json'), JSON.stringify({
    schemaVersion: 2,
    workflowVersion: 2,
    locale: 'zh-CN',
    repositories: [{ id: 'root', path: '.' }],
    wiki: { root: 'docs/repo-wiki', watchScopes: [{ repoId: 'root', path: '.' }] }
  }));
  setup(root);
  return { root, close: () => rmSync(root, { recursive: true, force: true }) };
}

test('wiki blueprint detects fullstack Go + Vue repo topology, locked versions, modules, and missing pillars', () => {
  const repo = makeRepo((root) => {
    for (const dir of ['server/api', 'server/model', 'server/router', 'server/service', 'web/src/view', 'web/src/api']) {
      mkdirSync(path.join(root, dir), { recursive: true });
    }
    writeFileSync(path.join(root, 'server/go.mod'), 'module example.com/app\n\ngo 1.23.4\n\nrequire (\n\tgithub.com/gin-gonic/gin v1.10.0\n\tgorm.io/gorm v1.25.12\n)\n');
    writeFileSync(path.join(root, 'web/package.json'), JSON.stringify({
      name: 'app-web',
      engines: { node: '>=22.0.0' },
      dependencies: { vue: '^3.5.0', pinia: '^2.2.0', 'element-plus': '^2.8.0' },
      devDependencies: { vite: '^6.0.0', typescript: '^5.6.0' },
      scripts: { dev: 'vite', build: 'vite build', test: 'vitest run' }
    }));
    writeFileSync(path.join(root, 'Dockerfile'), 'FROM golang:1.23\n');
    for (const f of ['server/api/a.go', 'server/api/b.go', 'server/api/c.go', 'server/model/user.go', 'server/router/main.go', 'server/service/a.go', 'server/service/b.go', 'server/service/c.go', 'web/src/view/Home.vue', 'web/src/view/List.vue', 'web/src/view/Detail.vue']) {
      writeFileSync(path.join(root, f), '// code\n');
    }
    writeFileSync(path.join(root, 'docs/repo-wiki/README.md'), `---
id: project-overview
title: 项目概览
summary: 全栈项目总览。
type: overview
status: current
locale: zh-CN
---

# 项目概览

简介。

<!-- lumine-wiki-metadata:v1
{
  "pillars": ["overview"],
  "repositories": ["root"],
  "sources": [{"id":"router","repoId":"root","path":"server/router/main.go","title":"主路由"}]
}
-->
`);
  });
  try {
    const bp = blueprintKnowledge(repo.root);
    assert.ok(bp.topology.includes('fullstack-web'));
    assert.ok(bp.stack.some((s) => s.name === 'Go' && s.version === '1.23.4'));
    assert.ok(bp.stack.some((s) => s.name === 'Gin' && s.version === 'v1.10.0'));
    assert.ok(bp.stack.some((s) => s.name === 'GORM' && s.version === 'v1.25.12'));
    assert.ok(bp.stack.some((s) => s.name === 'vue' && s.version === '^3.5.0'));
    assert.ok(bp.stack.some((s) => s.name === 'vite' && s.version === '^6.0.0'));
    assert.ok(bp.scripts.some((s) => s.name === 'build'));

    const byId = new Map(bp.pillars.map((p) => [p.id, p]));
    assert.equal(byId.get('overview')?.status, 'covered');
    assert.equal(byId.get('structure')?.applicability, 'required');
    assert.equal(byId.get('structure')?.status, 'missing');
    assert.equal(byId.get('tech-stack')?.applicability, 'required');
    assert.equal(byId.get('tech-stack')?.status, 'missing');
    assert.equal(byId.get('data-model')?.applicability, 'required');
    assert.equal(byId.get('interfaces')?.applicability, 'required');
    assert.equal(byId.get('features')?.applicability, 'required');
    assert.ok(bp.uncoveredModules.some((m) => m.path === 'server/service'));
    assert.ok(bp.uncoveredModules.some((m) => m.path === 'web/src/view'));
  } finally {
    repo.close();
  }
});

test('wiki blueprint marks data-model as not_applicable for pure stateless library repos', () => {
  const repo = makeRepo((root) => {
    mkdirSync(path.join(root, 'src'), { recursive: true });
    writeFileSync(path.join(root, 'package.json'), JSON.stringify({
      name: 'pure-math-lib',
      devDependencies: { typescript: '^5.7.0' },
      scripts: { build: 'tsc', test: 'node --test' }
    }));
    writeFileSync(path.join(root, 'src/index.ts'), 'export const add = (a: number, b: number) => a + b;\n');
    writeFileSync(path.join(root, 'src/mul.ts'), 'export const mul = (a: number, b: number) => a * b;\n');
  });
  try {
    const bp = blueprintKnowledge(repo.root);
    assert.ok(bp.topology.includes('library-sdk'));
    const dataModel = bp.pillars.find((p) => p.id === 'data-model');
    assert.equal(dataModel?.applicability, 'not_applicable');
    assert.equal(dataModel?.status, 'not_applicable');
  } finally {
    repo.close();
  }
});

test('wiki blueprint resolves pnpm workspace catalog versions and deduplicates stack entries across packages', () => {
  const repo = makeRepo((root) => {
    mkdirSync(path.join(root, 'apps/api'), { recursive: true });
    mkdirSync(path.join(root, 'packages/contracts'), { recursive: true });
    writeFileSync(path.join(root, 'pnpm-workspace.yaml'), [
      'packages:',
      '  - apps/*',
      '  - packages/*',
      'catalog:',
      '  zod: ^4.6.7',
      '  typescript: ^5.9.0',
      'catalogs:',
      '  web:',
      '    react: ^19.3.1',
    ].join('\n'));
    writeFileSync(path.join(root, 'package.json'), JSON.stringify({
      name: 'monorepo',
      devDependencies: { typescript: 'catalog:' }
    }));
    writeFileSync(path.join(root, 'apps/api/package.json'), JSON.stringify({
      name: '@demo/api',
      dependencies: { '@nestjs/core': '^12.0.0', zod: 'catalog:', react: 'catalog:web' },
      devDependencies: { typescript: 'catalog:' }
    }));
    writeFileSync(path.join(root, 'packages/contracts/package.json'), JSON.stringify({
      name: '@demo/contracts',
      dependencies: { zod: 'catalog:' }
    }));
  });
  try {
    const bp = blueprintKnowledge(repo.root);
    const zodEntries = bp.stack.filter((s) => s.name === 'zod');
    assert.equal(zodEntries.length, 1);
    assert.equal(zodEntries[0].version, '^4.6.7');
    const tsEntries = bp.stack.filter((s) => s.name === 'typescript');
    assert.equal(tsEntries.length, 1);
    assert.equal(tsEntries[0].version, '^5.9.0');
    const reactEntry = bp.stack.find((s) => s.name === 'react');
    assert.equal(reactEntry?.version, '^19.3.1');
    assert.ok(bp.stack.every((s) => !s.version.startsWith('catalog:')));
  } finally {
    repo.close();
  }
});
