import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { publishReaderAssets } from "./build-reader.ts";

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

function fixture() {
  const root = mkdtempSync(path.join(os.tmpdir(), "lumine-reader-build-test-"));
  const dest = path.join(root, "published"), stage = path.join(root, "stage");
  mkdirSync(path.join(dest, "chunks"), { recursive: true });
  mkdirSync(path.join(stage, "chunks"), { recursive: true });
  const oldChunk = "export const version = 'old';\n";
  const oldChunkLegal = "Old chunk legal notice\n";
  const oldReader = "import { version } from './chunks/chunk-OLD00000.js';\n";
  const oldLicenses = "shared@1 (MIT)\nShared notice\n\n--------------------\n\nold@1 (MIT)\nOld notice";
  writeFileSync(path.join(dest, "chunks/chunk-OLD00000.js"), oldChunk);
  writeFileSync(path.join(dest, "chunks/chunk-OLD00000.js.LEGAL.txt"), oldChunkLegal);
  writeFileSync(path.join(dest, "reader.js"), oldReader);
  writeFileSync(path.join(dest, "THIRD-PARTY-LICENSES.txt"), oldLicenses);
  writeFileSync(path.join(dest, "manifest.json"), JSON.stringify({ schemaVersion: 1, files: {
    "chunks/chunk-OLD00000.js": hash(oldChunk),
    "chunks/chunk-OLD00000.js.LEGAL.txt": hash(oldChunkLegal),
    "reader.js": hash(oldReader),
    "THIRD-PARTY-LICENSES.txt": hash(oldLicenses),
  } }));
  writeFileSync(path.join(stage, "chunks/chunk-NEW00000.js"), "export const version = 'new';\n");
  writeFileSync(path.join(stage, "reader.js"), "import { version } from './chunks/chunk-NEW00000.js';\n");
  writeFileSync(path.join(stage, "THIRD-PARTY-LICENSES.txt"), "shared@1 (MIT)\nShared notice\n\n--------------------\n\nnew@1 (MIT)\nNew notice");
  return { root, stage, dest, oldChunk, oldChunkLegal, oldReader, close: () => rmSync(root, { recursive: true, force: true }) };
}

test("reader publication installs new chunks, switches entry, and prunes obsolete chunks", () => {
  const data = fixture();
  try {
    const newChunk = readFileSync(path.join(data.stage, "chunks/chunk-NEW00000.js"), "utf8");
    const newReader = readFileSync(path.join(data.stage, "reader.js"), "utf8");
    const licenses = readFileSync(path.join(data.stage, "THIRD-PARTY-LICENSES.txt"), "utf8");
    writeFileSync(path.join(data.stage, "manifest.json"), JSON.stringify({ schemaVersion: 1, files: {
      "reader.js": hash(newReader),
      "chunks/chunk-NEW00000.js": hash(newChunk),
      "THIRD-PARTY-LICENSES.txt": hash(licenses),
    } }));
    publishReaderAssets(data.stage, data.dest);
    assert.equal(existsSync(path.join(data.dest, "chunks/chunk-OLD00000.js")), false);
    assert.equal(existsSync(path.join(data.dest, "chunks/chunk-OLD00000.js.LEGAL.txt")), false);
    assert.ok(existsSync(path.join(data.dest, "chunks/chunk-NEW00000.js")));
    assert.equal(readFileSync(path.join(data.dest, "reader.js"), "utf8"), newReader);
    assert.equal(readFileSync(path.join(data.dest, "manifest.json"), "utf8"), readFileSync(path.join(data.stage, "manifest.json"), "utf8"));
  } finally { data.close(); }
});

test("publication fails safely when stage is missing entry or manifest", () => {
  const data = fixture();
  try {
    assert.throws(() => publishReaderAssets(data.stage, data.dest), /Reader entry or manifest missing/);
    assert.equal(readFileSync(path.join(data.dest, "reader.js"), "utf8"), data.oldReader);
    assert.equal(readFileSync(path.join(data.dest, "chunks/chunk-OLD00000.js"), "utf8"), data.oldChunk);
  } finally { data.close(); }
});

test("reader guards: no sticky diagrams/steps, no scroll-highlight listener, and no raw stack dump in home coverage card", () => {
  const browserDir = path.resolve(import.meta.dirname, "../skills/lumine-harness/src/browser");
  const styles = readFileSync(path.join(browserDir, "styles.css"), "utf8");
  const articleCss = readFileSync(path.join(browserDir, "article.module.css"), "utf8");
  for (const css of [styles, articleCss]) {
    for (const rule of css.split("}")) {
      if (/position\s*:\s*sticky/i.test(rule)) {
        const selector = rule.split("{")[0] ?? "";
        assert.doesNotMatch(selector, /diagram|figure|steps/i, `Sticky rule forbidden on diagram/figure/steps: ${selector.trim()}`);
      }
    }
  }
  const markdownTsx = readFileSync(path.join(browserDir, "reader-markdown.tsx"), "utf8");
  const articleTsx = readFileSync(path.join(browserDir, "reader-article.tsx"), "utf8");
  const readerTsx = readFileSync(path.join(browserDir, "reader.tsx"), "utf8");
  assert.doesNotMatch(markdownTsx, /data-sticky-diagram|lumine:diagram-focus/);
  assert.doesNotMatch(articleTsx, /IntersectionObserver|lumine:diagram-focus/);
  assert.doesNotMatch(readerTsx, /pillar-stack|blueprint\.stack/);
  assert.doesNotMatch(styles, /\.pillar-stack\b/);
});
