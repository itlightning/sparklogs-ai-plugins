// Copyright (C) 2026 IT Lightning, LLC. All rights reserved.
// See LICENSE.

// Frontmatter for shipped markdown: parse the authored block, write it back as strict YAML, and
// strip authoring-only lines before a file ships.

export const SHIP_FRONTMATTER_KEYS = new Set([
  'name',
  'description',
  'argument-hint',
  'alwaysApply',
  'globs',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
  'model',
]);

// Authored frontmatter is one scalar per line. Any other line, and any key outside
// SHIP_FRONTMATTER_KEYS, fails here rather than shipping something a host would misread.
export function parseFrontmatter(text, file = 'markdown') {
  if (!text.startsWith('---\n')) return { data: {}, body: text };
  const end = text.indexOf('\n---\n', 4);
  if (end < 0) throw new Error(`${file} missing closing frontmatter delimiter`);
  const data = {};
  for (const line of text.slice(4, end).split('\n')) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const scalar = line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/);
    if (!scalar) throw new Error(`${file} unsupported frontmatter line: ${line}`);
    if (!SHIP_FRONTMATTER_KEYS.has(scalar[1])) throw new Error(`${file} unknown frontmatter key: ${scalar[1]}`);
    data[scalar[1]] = unquote(scalar[2]);
  }
  return { data, body: text.slice(end + 5) };
}

function unquote(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
    || (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

const YAML_INDICATOR_CHARS = new Set(['-', '?', ':', ',', '[', ']', '{', '}', '#', '&', '*', '!', '|', '>', "'", '"', '%', '@', '`']);

// A plain YAML scalar cannot start with an indicator character or whitespace, end with
// whitespace, be empty, contain ": " (mapping separator) or " #" (comment start), or end
// with ":" (mapping key). Anything outside that is quoted so the parsed value round-trips.
function isSafePlainScalar(value) {
  if (value === '') return false;
  if (/\s$/.test(value)) return false;
  const first = value[0];
  if (YAML_INDICATOR_CHARS.has(first) || /\s/.test(first)) return false;
  if (value.includes(': ') || value.includes(' #') || value.endsWith(':')) return false;
  return true;
}

function formatFrontmatterValue(value) {
  const text = String(value);
  return isSafePlainScalar(text) ? text : JSON.stringify(text);
}

export function formatFrontmatter(data) {
  const keys = [...SHIP_FRONTMATTER_KEYS].filter((key) => data[key] != null && data[key] !== '');
  if (keys.length === 0) return '';
  const lines = ['---'];
  for (const key of keys) lines.push(`${key}: ${formatFrontmatterValue(data[key])}`);
  lines.push('---', '');
  return `${lines.join('\n')}`;
}

// Brackets a block copied from the SparkLogs writing core; the copy procedure finds it by these lines.
const CORE_BLOCK_MARKER_RE = /^<!-- core-block:(?:start|end)\b[^>]*-->$/;

export function shipMarkdown(text, file = 'markdown') {
  const { data, body } = parseFrontmatter(text, file);
  const unmarked = body.split('\n').filter((line) => !CORE_BLOCK_MARKER_RE.test(line)).join('\n');
  const head = formatFrontmatter(data);
  const shipped = unmarked.replace(/^\n+/, '');
  return head ? `${head}\n${shipped}` : shipped;
}

function expectThrow(fn, label) {
  try {
    fn();
  } catch {
    return;
  }
  throw new Error(`parseFrontmatter did not reject: ${label}`);
}

// Async so the YAML parser loads only for this round-trip check: the render core stays on node
// built-ins.
export async function proveShipMarkdown() {
  const { default: yaml } = await import('js-yaml');
  const agent = shipMarkdown('---\nname: sparklogs-example-agent\nmodel: haiku\ndescription: Example agent.\n---\n\n# Agent\n', 'agent.md');
  if (!agent.includes('model: haiku')) throw new Error('shipMarkdown dropped model');
  if (!agent.endsWith('---\n\n# Agent\n')) throw new Error('shipMarkdown did not start the body at H1');
  const core = shipMarkdown('# Voice\n\n<!-- core-block:start (synced 2026-01-02) -->\n- rule\n<!-- core-block:end -->\n', 'v.md');
  if (core.includes('core-block') || !core.includes('- rule')) throw new Error('shipMarkdown mishandled core-block markers');
  expectThrow(() => parseFrontmatter('---\nname: x\nindexes: [playbooks]\n---\n', 'SKILL.md'), 'a key outside SHIP_FRONTMATTER_KEYS');
  expectThrow(() => parseFrontmatter('---\nname: x\naliases:\n  - a\n---\n', 'SKILL.md'), 'a block list');
  expectThrow(() => parseFrontmatter('---\nname: x\n', 'SKILL.md'), 'an unclosed block');

  const colonDescription = 'Cited investigation: gather logs into a summary';
  const shipped = shipMarkdown(`---\nname: sparklogs-ask\ndescription: ${colonDescription}\n---\n\n# Title\n`, 'SKILL.md');
  const parsed = yaml.load(shipped.slice(4, shipped.indexOf('\n---\n', 4)));
  if (parsed.description !== colonDescription) {
    throw new Error('formatFrontmatter did not round-trip a description containing ": "');
  }
}
