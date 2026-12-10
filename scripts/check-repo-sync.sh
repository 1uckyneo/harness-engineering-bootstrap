#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
canonical="$repo_root/skills/lumine-harness"
wrapper="$repo_root/plugins/lumine-harness/skills/lumine-harness"

if [ ! -f "$wrapper/SKILL.md" ]; then
  echo "Plugin wrapper is missing. Run scripts/sync-plugin-wrapper.sh." >&2
  exit 1
fi

if ! diff -qr --exclude='.DS_Store' "$canonical" "$wrapper"; then
  echo "Plugin wrapper drifted from the canonical Skill. Run scripts/sync-plugin-wrapper.sh." >&2
  exit 1
fi

if grep -n -E "卢米安的[^[:space:]]*[[:space:]]*Harness|Lumine(['’]s).*Harness" \
  "$repo_root/README.md" \
  "$repo_root/README.zh-CN.md" \
  "$repo_root/plugins/lumine-harness/.codex-plugin/plugin.json" \
  "$canonical/SKILL.md"; then
  echo "Lumine Harness must not be described as personal ownership." >&2
  exit 1
fi

lumine_chinese_link='Lumine 中文写作“[卢米安](https://www.zhihu.com/people/thrulife2gether)”'
if ! grep -Fq "$lumine_chinese_link" "$repo_root/README.zh-CN.md" || ! grep -Fq "$lumine_chinese_link" "$canonical/SKILL.md"; then
  echo "Chinese public materials must link 卢米安 to the configured Zhihu profile." >&2
  exit 1
fi

if grep -n 'Lumine Harness（卢米安）' "$repo_root/README.zh-CN.md" "$canonical/SKILL.md"; then
  echo "卢米安 corresponds to Lumine, not the complete Lumine Harness name." >&2
  exit 1
fi

node --input-type=module - "$repo_root" <<'JS'
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.argv[2];
const managerSrc = fs.readFileSync(path.join(root, 'skills/lumine-harness/src/scripts/harness-manager-main.ts'), 'utf8');
const match = /distributionVersion:\s*"([0-9]+\.[0-9]+\.[0-9]+)"/.exec(managerSrc);
assert.ok(match, 'Could not find distributionVersion in harness-manager-main.ts');
const ver = match[1];

const assetRoot = JSON.parse(fs.readFileSync(path.join(root, 'skills/lumine-harness/assets/harness/root.json'), 'utf8'));
assert.equal(assetRoot.distributionVersion, ver, `assets/harness/root.json version (${assetRoot.distributionVersion}) != ${ver}`);

const pluginMeta = JSON.parse(fs.readFileSync(path.join(root, 'plugins/lumine-harness/.codex-plugin/plugin.json'), 'utf8'));
assert.equal(pluginMeta.version, ver, `plugins/lumine-harness/.codex-plugin/plugin.json version (${pluginMeta.version}) != ${ver}`);

const ownRoot = JSON.parse(fs.readFileSync(path.join(root, '.lumine/root.json'), 'utf8'));
assert.equal(ownRoot.distributionVersion, ver, `.lumine/root.json version (${ownRoot.distributionVersion}) != ${ver}`);

for (const readme of ['README.md', 'README.zh-CN.md']) {
  const head = fs.readFileSync(path.join(root, readme), 'utf8').split(/\r?\n/).slice(0, 12).join('\n');
  assert.ok(head.includes(`v${ver}`), `${readme} top header must display current version v${ver}`);
}
console.log(`Version parity verified across source, assets, plugin, .lumine/root.json and READMEs: v${ver}`);
JS

echo "Canonical Skill and Plugin wrapper are identical."
