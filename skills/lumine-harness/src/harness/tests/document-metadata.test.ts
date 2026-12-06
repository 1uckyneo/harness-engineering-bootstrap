import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseDocumentMetadata } from "../core/documents.ts";

const frontmatter = (metadata: string, body = "# 正文\nid: body-only\n") => `---\n${metadata}\n---\n${body}`;
const json = JSON.stringify({ id: "knowledge-session", title: "会话与身份恢复", type: "mechanism", status: "current", aliases: ["登录恢复", "session: recovery"], specIds: [], priority: 2, enabled: false }, null, 2);
const yaml = `id: knowledge-session
title: 会话与身份恢复
type: mechanism
status: current
aliases:
  - 登录恢复
  - "session: recovery"
specIds: []
priority: 2
enabled: false`;

test("JSON and YAML frontmatter preserve the same Chinese metadata and stable identity", () => {
  const expected = { id: "knowledge-session", title: "会话与身份恢复", type: "mechanism", status: "current", aliases: ["登录恢复", "session: recovery"], specIds: [], priority: "2", enabled: "false" };
  assert.deepEqual(parseDocumentMetadata(frontmatter(json)), expected);
  assert.deepEqual(parseDocumentMetadata(frontmatter(yaml).replaceAll("\n", "\r\n")), expected);
});

test("flow lists, block lists and empty fields retain string-array metadata", () => {
  const source = frontmatter(`aliases: [中文别名, "comma, inside", 'quoted: value']
specIds:
  - spec-one
  - "spec-two"
empty:
values: [1, false]
summary: |
  第一行
  第二行`);
  assert.deepEqual(parseDocumentMetadata(source), {
    aliases: ["中文别名", "comma, inside", "quoted: value"], specIds: ["spec-one", "spec-two"], empty: [], values: ["1", "false"], summary: "第一行\n第二行\n"
  });
});

test("structured Wiki metadata is not flattened into core string metadata", () => {
  assert.deepEqual(parseDocumentMetadata(frontmatter(JSON.stringify({ id: "wiki-id", sources: [{ id: "source", path: "src/main.ts" }], detail: { id: "nested-id" }, aliases: ["valid", { name: "not-a-string" }] }))), { id: "wiki-id" });
});

test("metadata is only read from an opening frontmatter block", () => {
  assert.deepEqual(parseDocumentMetadata("# 正文\nid: body-only\n---\nid: later-block\n---\n"), {});
  assert.deepEqual(parseDocumentMetadata(frontmatter("")), {});
  assert.deepEqual(parseDocumentMetadata("---\n---\nid: body-only"), {});
  assert.deepEqual(parseDocumentMetadata(frontmatter("id: metadata-id", "id: body-only\nstatus: archived")), { id: "metadata-id" });
});

test("invalid JSON or YAML and incomplete delimiters reject instead of reading body identity", () => {
  for (const metadata of ['{"id": "broken",', 'id: [broken', 'id: one\nid: two', '[one, two]', 'plain scalar', 'null', 'id: &identity original\nalias: *identity']) {
    assert.throws(() => parseDocumentMetadata(frontmatter(metadata, "id: body-only")), /DOCUMENT_METADATA_INVALID/, metadata);
  }
  assert.throws(() => parseDocumentMetadata("---\nid: header\n---not-a-delimiter\nid: body-only"), /DOCUMENT_METADATA_INVALID/);
});
