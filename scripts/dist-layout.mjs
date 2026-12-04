// Copyright (C) 2026 IT Lightning, LLC. All rights reserved.
// See LICENSE.

// Published layout: src/ is what ships. Dist is src plus host wrappers and one README.
// An unknown path in src/ or in dist output fails validation.

import { CORPUS_TOPS } from './host-transforms.mjs';

export const ASSETS_DIR = 'src/assets';
export const METADATA_FILE = 'src/metadata/plugin.json';

export const BRAND_ASSETS = ['logo.svg', 'logo.png', 'icon.svg', 'icon-256.png', 'icon-512.png'];

export const HOSTS = ['claude', 'cursor', 'codex', 'generic'];

export const AGENT_PLUGINS_PLUGIN_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
export const AGENT_PLUGINS_MCP_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';

// What each host package actually contains, and where its two config files go.
// `trees` excludes skills/ (always rendered). Each skill carries the src/skill-shared/ files it cites
// under its own references/skill-shared/.
// Codex documents skills, MCP servers and hooks as the bundled component kinds: no commands, no
// rules, no subagents. Generic follows Agent Plugins v1, which defines skills and mcp.json only.
export const HOST_LAYOUT = {
  claude: {
    trees: ['agents'],
    commands: true,
    manifest: '.claude-plugin/plugin.json',
    mcpFile: '.mcp.json',
  },
  cursor: {
    trees: ['agents', 'rules'],
    commands: true,
    manifest: '.cursor-plugin/plugin.json',
    mcpFile: 'mcp.json',
  },
  // Codex reads a bundled .mcp.json through the same server config type as ~/.codex/config.toml.
  // The shipped entry is URL plus transport only (OAuth). A config.toml entry of the same name
  // outranks the plugin's, so the install guide offers it only as a fallback.
  codex: {
    trees: [],
    commands: false,
    manifest: '.codex-plugin/plugin.json',
    mcpFile: '.mcp.json',
  },
  generic: {
    trees: [],
    commands: false,
    manifest: 'plugin.json',
    mcpFile: 'mcp.json',
  },
};

// The published branch is the repository's default branch, so its root has to answer the questions a
// visitor arrives with: what is this, how do I install it, how do I contribute, where do I report a
// vulnerability. These ride to the dist root verbatim.
export const DIST_ROOT_FILES = ['LICENSE', 'NOTICE', 'CONTRIBUTING.md', 'AGENTS.md', 'SECURITY.md'];
export const DIST_ROOT_DOCS = ['docs'];

// Authoring and maintainer docs stay on `source`. They address someone with the repo checked out and
// link to files (`.github/workflows`, `CODEOWNERS`) and a branch context that the published tree does
// not have, so publishing them would ship dead links and claims that are false where they landed.
export const DIST_ROOT_DOCS_EXCLUDE = new Set([
  'docs/information-architecture.md',
  'docs/maintainer-guide.md',
]);

// The largest source file (a SKILL.md) is about 20 KiB. A dump that is not a skill should fail before it ships.
export const MAX_SRC_FILE_BYTES = 64 * 1024;
// A host package is about 200 KB: skills with their own and skill-shared references, agents,
// commands and assets. Guide content ships in no package.
export const MAX_PACKAGE_BYTES = 512 * 1024;
// Decimal megabytes: 2 MB. The dist tree is about 0.85 MB: four packages plus the landing-page docs.
export const MAX_DIST_BYTES = 2 * 1000 * 1000;

export const DOCS_URL = 'https://sparklogs.com/docs/it-fleet-intelligence';

const SRC_TOP = new Set(['skills', 'skill-shared', 'commands', 'agents', 'rules', 'assets', 'metadata']);

const SRC_EXTS = new Set(['.md', '.json', '.svg', '.png']);

export function classifySrcPath(relativePosix) {
  const parts = relativePosix.split('/');
  if (parts[0] !== 'src' || parts.length < 2) {
    return { ok: false, reason: `not under src/: ${relativePosix}` };
  }
  const top = parts[1];
  if (!SRC_TOP.has(top)) {
    return { ok: false, reason: `unknown src/ directory: ${relativePosix}` };
  }
  const name = parts[parts.length - 1];
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot) : '';
  if (!SRC_EXTS.has(ext)) {
    return { ok: false, reason: `disallowed file type in src/: ${relativePosix}` };
  }
  return { ok: true };
}

export function unexpectedDistPaths(relativePosixPaths) {
  const rootFiles = new Set(['README.md', ...DIST_ROOT_FILES]);
  const unexpected = [];
  for (const rel of relativePosixPaths) {
    if (rootFiles.has(rel)) continue;
    if (rel === '.claude-plugin/marketplace.json') continue;
    if (rel === '.cursor-plugin/marketplace.json') continue;
    if (rel === '.agents/plugins/marketplace.json') continue;
    if (rel.startsWith('plugins/')) continue;
    if (DIST_ROOT_DOCS.some((dir) => rel.startsWith(`${dir}/`))) continue;
    unexpected.push(rel);
  }
  return unexpected;
}

export function forbiddenDistNames(relativePosixPaths) {
  const hits = [];
  for (const rel of relativePosixPaths) {
    const base = rel.split('/').pop();
    if (base === 'yarn.lock' || base === 'package.json') {
      hits.push(rel);
    }
    if (rel.startsWith('scripts/') || rel.startsWith('src/')) {
      hits.push(rel);
    }
    // docs/ is a published landing-page tree at the dist root only; a package must never carry it.
    if (rel.startsWith('plugins/') && rel.includes('/docs/')) {
      hits.push(rel);
    }
  }
  return hits;
}

const PACKAGE_TOP_FILES = new Set(['README.md', 'LICENSE', 'mcp.json', '.mcp.json', 'plugin.json']);
const PACKAGE_TOP_DIRS = new Set([
  'skills', 'commands', 'agents', 'rules', 'assets',
  '.claude-plugin', '.cursor-plugin', '.codex-plugin',
]);

// A skill's references/ holds its own files and the skill-shared files it cites, nothing deeper:
// guide content is read through the guide tool and never ships in a package.
const SKILL_REFERENCE_RE = /^skills\/[^/]+\/references\/(?:skill-shared\/)?[^/]+$/;

export function classifyPackageRel(relativePosix) {
  if (PACKAGE_TOP_FILES.has(relativePosix)) return { ok: true };
  const top = relativePosix.split('/')[0];
  if (!PACKAGE_TOP_DIRS.has(top)) {
    return { ok: false, reason: `unexpected path in host package: ${relativePosix}` };
  }
  if (/^skills\/[^/]+\/references\//.test(relativePosix) && !SKILL_REFERENCE_RE.test(relativePosix)) {
    return { ok: false, reason: `unexpected path under a skill's references/: ${relativePosix}` };
  }
  return { ok: true };
}

export function oversize(bytes, cap) {
  return bytes > cap;
}

export function proveLayoutGuards() {
  const srcBad = classifySrcPath('src/oops.md');
  if (srcBad.ok) throw new Error('IN-list guard did not reject src/oops.md');
  const srcOk = classifySrcPath('src/skill-shared/writing-voice.md');
  if (!srcOk.ok) throw new Error('IN-list guard rejected a legal skill-shared file');
  for (const top of CORPUS_TOPS) {
    if (classifySrcPath(`src/${top}/x.md`).ok) throw new Error(`IN-list guard accepted guide content under src/${top}/`);
    if (classifyPackageRel(`${top}/x.md`).ok) throw new Error(`package IN-list accepted guide content under ${top}/`);
  }
  const distBad = unexpectedDistPaths([
    'yarn.lock', 'README.md', 'LICENSE', 'SECURITY.md', 'docs/install/claude.md',
    'plugins/claude/sparklogs/LICENSE',
  ]);
  if (!distBad.includes('yarn.lock') || distBad.length !== 1) {
    throw new Error(`dist unexpected-path guard misfired: ${distBad.join(',')}`);
  }
  const forbid = forbiddenDistNames([
    'plugins/claude/sparklogs/yarn.lock', 'README.md', 'docs/install/claude.md',
    'plugins/claude/sparklogs/docs/leak.md',
  ]);
  if (!forbid.includes('plugins/claude/sparklogs/yarn.lock')) {
    throw new Error('forbidden-name guard missed yarn.lock inside a package');
  }
  if (forbid.includes('docs/install/claude.md')) {
    throw new Error('forbidden-name guard rejected the published root docs tree');
  }
  if (!forbid.includes('plugins/claude/sparklogs/docs/leak.md')) {
    throw new Error('forbidden-name guard missed docs/ inside a package');
  }
  const pkgBad = classifyPackageRel('yarn.lock');
  if (pkgBad.ok) throw new Error('package IN-list did not reject yarn.lock');
  for (const [rel, want] of [
    ['skills/sparklogs-ask/references/guides/lql-reference.md', false],
    ['skills/sparklogs-ask/references/feeds/win.eventlog.system/fields.md', false],
    ['skills/sparklogs-ask/references/skill-shared/writing-voice.md', true],
    ['skills/sparklogs-investigate/references/output-template.md', true],
  ]) {
    if (classifyPackageRel(rel).ok !== want) throw new Error(`package IN-list misjudged ${rel}`);
  }
  if (!oversize(MAX_SRC_FILE_BYTES + 1, MAX_SRC_FILE_BYTES)) {
    throw new Error('per-file size guard did not fire over the cap');
  }
  if (oversize(MAX_SRC_FILE_BYTES, MAX_SRC_FILE_BYTES)) {
    throw new Error('per-file size guard fired on the cap itself');
  }
  if (!oversize(MAX_DIST_BYTES + 1, MAX_DIST_BYTES)) {
    throw new Error('dist size guard did not fire over the cap');
  }
}
