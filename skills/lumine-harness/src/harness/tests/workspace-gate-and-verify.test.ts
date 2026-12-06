import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { computeWorkspaceState, hasValidVerifyReceipt, runVerify } from '../core/verify-runner.ts';
import { evaluateWorkspaceStopGate, recordSessionBaseline } from '../core/workspace-gate.ts';
import { contentHash } from '../core/documents.ts';
import { syncWiki } from '../wiki/engine.ts';

function createGitProject() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lumine-gate-verify-'));
  const put = (rel: string, content: string) => {
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content, 'utf8');
  };
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  git('init');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');

  put('.lumine/root.json', JSON.stringify({ schemaVersion: 2, kind: 'lumine-root', skills: '.agents/skills' }));
  put('.lumine/project.json', JSON.stringify({
    schemaVersion: 4, workflowVersion: 3, locale: 'en',
    repositories: [{ id: 'project', path: '.' }],
    wiki: { root: 'docs/repo-wiki', watchScopes: [{ repoId: 'project', path: 'src' }] },
    selectedAdapters: [],
  }));
  put('AGENTS.md', '# Project rules\n');
  for (const name of ['lumine-plan', 'lumine-run', 'lumine-knowledge', 'lumine-design']) {
    put(`.agents/skills/${name}/SKILL.md`, `---\nname: ${name}\ndescription: ${name}\n---\n`);
  }
  const modFiles = ['grilling/INSTRUCTIONS.md', 'domain-modeling/INSTRUCTIONS.md', 'domain-modeling/GLOSSARY-FORMAT.md', 'domain-modeling/ADR-FORMAT.md', 'LICENSE'];
  const entries = modFiles.map((file) => {
    const body = `module ${file}\n`;
    put(`.agents/skills/lumine-plan/vendor/${file}`, body);
    return { path: file, upstreamPath: file, sha256: contentHash(body), upstreamSha256: '1'.repeat(64) };
  });
  put('.agents/skills/lumine-plan/vendor/manifest.json', JSON.stringify({
    schemaVersion: 1, upstream: { repository: 'https://example.invalid', commit: 'a'.repeat(40) },
    entrypoints: modFiles.slice(0, 2), files: entries, adaptation: 'fixture',
  }));
  for (const f of ['cli', 'check.mjs', 'core/workflow-cli.mjs', 'core/session-context.mjs']) put(`.lumine/${f}`, 'ok\n');
  put('src/app.ts', 'export const version = 1;\n');
  put('docs/repo-wiki/README.md', '---\ntitle: Demo\nsummary: Demo\ntype: overview\n---\n# Demo\n\nSee [app](source://src/app.ts).\n');
  syncWiki(root, [], { all: true });
  git('add', '-A');
  git('commit', '-m', 'init');
  return { root, put, clean: () => rmSync(root, { recursive: true, force: true }) };
}

test('stateless stop gate allows clean/unchanged turns silently, reminds once on unverified code edits, and allows after runVerify', () => {
  const f = createGitProject();
  try {
    const input = { product: 'antigravity' as const, sessionId: 'sess-1', cwd: f.root };
    recordSessionBaseline(f.root, input.product, input.sessionId);

    // 1. Pure Q&A with zero edits -> silent allow without WORK_STATUS
    const qaDecision = evaluateWorkspaceStopGate(input, { root: f.root });
    assert.equal(qaDecision.action, 'allow');

    // 2. Modify code without running verify -> 1-shot reject_completion reminder
    f.put('src/app.ts', 'export const version = 2;\n');
    const firstBlock = evaluateWorkspaceStopGate(input, { root: f.root });
    assert.equal(firstBlock.disposition, 'reject_completion');
    assert.match(firstBlock.message ?? '', /cli verify/);

    // 3. Same unverified workspace fingerprint stops again -> 1-shot circuit breaker pauses cleanly
    const secondStop = evaluateWorkspaceStopGate(input, { root: f.root });
    assert.equal(secondStop.disposition, 'pause_for_human');
    assert.equal(secondStop.shouldDeliver, false);

    // 4. Run objective verification -> receipt matches current workspace fingerprint -> silent allow!
    const receipt = runVerify(f.root);
    assert.equal(receipt.ok, true, JSON.stringify(receipt.checks));
    assert.equal(existsSync(path.join(f.root, '.lumine/local/verify-receipt.json')), true);
    assert.equal(hasValidVerifyReceipt(f.root, computeWorkspaceState(f.root).fingerprint), true);

    const afterVerify = evaluateWorkspaceStopGate(input, { root: f.root });
    assert.equal(afterVerify.action, 'allow');
  } finally {
    f.clean();
  }
});
