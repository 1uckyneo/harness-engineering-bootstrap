import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildSessionStartOutput } from "../adapters/codex/hooks/lib/session-start-context.ts";
import { suggestHarnessPhases } from "../core/phase-router.ts";

function tempHarness() {
  const root = mkdtempSync(path.join(os.tmpdir(), "harness-session-test-"));
  mkdirSync(path.join(root, ".lumine"), { recursive: true });
  writeFileSync(path.join(root, ".lumine", "root.json"), '{"schemaVersion":2,"kind":"lumine-root"}\n');
  return root;
}

test("SessionStart uses the public AGENTS and Skill sources", () => {
  const root = tempHarness();
  try {
    const output = buildSessionStartOutput({ cwd: root });
    assert.equal(output.hookSpecificOutput.hookEventName, "SessionStart");
    assert.match(output.hookSpecificOutput.additionalContext, /root AGENTS\.md/);
    assert.match(output.hookSpecificOutput.additionalContext, /\.agents\/skills/);
    assert.match(output.hookSpecificOutput.additionalContext, /cli verify/);
    assert.match(output.hookSpecificOutput.additionalContext, /docs\/plans\//);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("phase-router requires brand-namespaced terms for Lumine Reader and ignores generic business knowledge-base phrases", () => {
  // Generic education / KB business terms must NOT trigger lumine-knowledge
  for (const prompt of [
    "帮我开发知识库阅读器功能",
    "打开知识库首页并展示知识卡片",
    "我想给教育平台加一个知识库检索模块",
    "open knowledge base reader page"
  ]) {
    const phases = suggestHarnessPhases(prompt).map((p) => p.skill);
    assert.equal(phases.includes("lumine-knowledge"), false, `Unexpected trigger for: ${prompt}`);
  }

  // Brand-namespaced Lumine Reader & RepoWiki terms MUST trigger lumine-knowledge
  for (const prompt of [
    "启动 Lumine 阅读器",
    "重启卢米安阅读器",
    "停止 Lumine 项目阅读器",
    "打开 Lumine 项目知识阅读器",
    "查看 RepoWiki 阅读器状态",
    "start Lumine Reader",
    "用 wiki lens 同步 docs/repowiki"
  ]) {
    const phases = suggestHarnessPhases(prompt).map((p) => p.skill);
    assert.equal(phases.includes("lumine-knowledge"), true, `Expected lumine-knowledge for: ${prompt}`);
  }
});
