// Copyright (C) 2026 IT Lightning, LLC. All rights reserved.
// See LICENSE.

// Source markdown is written once, in one canonical dialect, and rewritten at render time.
//
//  1. Citations. `guides/x.md`, `playbooks/x.md`, `themes/x.md`, `feeds/<id>/` and `fields/x.md` name
//     entries in the SparkLogs guide, read through the guide tool: they ship exactly as written.
//     `skill-shared/x.md` names a file under src/skill-shared/ that ships inside each citing skill,
//     so skill markdown is rewritten to a path under that skill's references/skill-shared/.
//  2. Command invocation. Claude namespaces a plugin command as /sparklogs:<filename-stem>.
//     Remaining commands are named sparklogs-explain / sparklogs-summary so Desktop's
//     unscoped picker matches skill naming; Claude Code therefore shows
//     /sparklogs:sparklogs-explain. Cursor uses the frontmatter name. Codex ships no
//     repo commands, so the citation names the skill.
//
// Source stays single-source: no host dialect is hand-written into src/.

import path from 'node:path';
import { shipMarkdown } from './frontmatter.mjs';

// Identifier tags on prose backticks (lint rules in identifier-tags.mjs). Render keeps the KEEP_TAGS
// annotation and drops the STRIP_TAGS one, leaving the plain backticked identifier.
export const KEEP_TAGS = new Set(['arg', 'col', 'LQL']);
export const STRIP_TAGS = new Set(['tool', 'value', 'other']);
export const ALL_TAGS = new Set([...KEEP_TAGS, ...STRIP_TAGS]);
export const IDENTIFIER_BODY = '[a-z][a-z0-9_.]*';
const TAGGED_RE = new RegExp('`(' + IDENTIFIER_BODY + ')` \\((' + [...ALL_TAGS].join('|') + ')\\)', 'g');

export function stripAuthoringTags(text) {
  return text.replace(TAGGED_RE, (full, body, tag) => {
    if (STRIP_TAGS.has(tag)) return '`' + body + '`';
    return full;
  });
}

// A line that opens or closes a fenced code block. Every markdown scan here toggles on it, so
// lint and render agree on what is code.
const FENCE_LINE = /^(```|~~~)/;

export function isFenceLine(line) {
  return FENCE_LINE.test(line.trim());
}

/**
 * The host-independent part of rendering one shipped markdown file: authoring frontmatter and
 * markers out, authoring tags stripped, the host-variant arm kept. The skill-shared path and
 * per-host command rewrites apply on top of this.
 */
export function renderSharedMarkdown(text, file, { commands }) {
  return applyHostVariants(stripAuthoringTags(shipMarkdown(text, file)), { commands }, file);
}

// The top-level directories of the SparkLogs guide. A citation under one of them is a guide entry.
export const CORPUS_TOPS = ['guides', 'playbooks', 'themes', 'feeds', 'fields'];
export const SKILL_SHARED_TOP = 'skill-shared';

// A citation ends at a `.md` file or a directory slash. Bounding the tail that way keeps a trailing
// sentence period out of the match, which an open character class would swallow. `<id>`-style
// segments are citations too: the reader substitutes the id and follows the path.
function citationRe(tops) {
  return new RegExp(
    `(?<![\\w./$-])(?:${tops.join('|')})/[A-Za-z0-9<][A-Za-z0-9._/<>-]*?(?:\\.md|/)(?![\\w-])`,
    'g',
  );
}

const CORPUS_REF_RE = citationRe(CORPUS_TOPS);
const SKILL_SHARED_REF_RE = citationRe([SKILL_SHARED_TOP]);

/** A citation with a `<placeholder>` segment names a shape, not a file, so it cannot be resolved. */
export function isPlaceholderRef(ref) {
  return ref.includes('<');
}

// One canonical citation shape in source: no leading ./ or ../ and no src/. Any other shape slips
// past the matchers' left boundary: a skill-shared citation is never rewritten or resolved and ships
// dead, and a guide citation is miscounted by the check that every cited entry is served. Refuse it.
export const NONCANONICAL_REF_RE = new RegExp(
  `(?<![\\w$-])(?:\\.{1,2}/|src/)+(?:${[...CORPUS_TOPS, SKILL_SHARED_TOP].join('|')})/[A-Za-z0-9<][A-Za-z0-9._/<>-]*?(?:\\.md|/)(?![\\w-])`,
  'g',
);

export function listNoncanonicalRefs(text) {
  return [...text.matchAll(NONCANONICAL_REF_RE)].map((match) => match[0]);
}

// Some source prose is only true on hosts that ship commands. Both truths live in src, side by side,
// and the renderer keeps the arm that matches the host. Anything else drifts: a single body cannot
// describe an invocation that exists on two hosts and not on the other two.
const HOST_VARIANT_KEYS = new Set(['commands']);
const HOST_VARIANT_RE = /<!-- BEGIN HOSTVARIANT:([a-z]+) -->\n([\s\S]*?)<!-- ELSE HOSTVARIANT:\1 -->\n([\s\S]*?)<!-- END HOSTVARIANT:\1 -->\n?/g;
const HOST_VARIANT_TAG_RE = /<!-- (?:BEGIN|ELSE|END) HOSTVARIANT:([a-z]+) -->/g;

export function applyHostVariants(text, capabilities, file = 'markdown') {
  for (const [, key] of text.matchAll(HOST_VARIANT_TAG_RE)) {
    if (!HOST_VARIANT_KEYS.has(key)) throw new Error(`${file} has unknown host variant key: ${key}`);
  }
  const tagCount = [...text.matchAll(HOST_VARIANT_TAG_RE)].length;
  const blocks = [...text.matchAll(HOST_VARIANT_RE)];
  if (tagCount !== blocks.length * 3) {
    throw new Error(`${file} has an unbalanced HOSTVARIANT block`);
  }
  return text.replace(HOST_VARIANT_RE, (_, key, whenTrue, whenFalse) => {
    const arm = capabilities[key] ? whenTrue : whenFalse;
    return `${arm.replace(/\n+$/, '')}\n`;
  });
}

const COMMAND_RE = /\/sparklogs:([a-z][a-z-]*)/g;

// Cursor command argument substitution is not documented, so the rendered body must read correctly
// whether or not the host injects the invocation's free text. This phrase does.
export const CURSOR_ARGUMENT_TEXT = 'the request text provided with this command.';

export function listCorpusRefs(text) {
  return [...text.matchAll(CORPUS_REF_RE)].map((match) => match[0]);
}

export function listSkillSharedRefs(text) {
  return [...text.matchAll(SKILL_SHARED_REF_RE)].map((match) => match[0]);
}

/**
 * A skill-shared file ships under the citing skill's references/ subtree, so the citation becomes a
 * path relative to the directory the citing file sits in. Guide citations are left as written.
 */
export function rewriteSkillSharedRelative(text, fileDirPkgRel, referencesDirPkgRel) {
  return text.replace(SKILL_SHARED_REF_RE, (ref) => {
    const target = path.posix.join(referencesDirPkgRel, ref);
    return path.posix.relative(fileDirPkgRel, target) + (ref.endsWith('/') ? '/' : '');
  });
}

export function rewriteCommandsForCursor(text) {
  return text.replace(COMMAND_RE, (_, name) => {
    const stem = name.startsWith('sparklogs-') ? name.slice('sparklogs-'.length) : name;
    return `/sparklogs-${stem}`;
  });
}

/** Codex and generic ship no commands; the workflow is named, not invoked. */
export function rewriteCommandsAsSkillNames(text) {
  return text.replace(COMMAND_RE, (_, name) => (
    name.startsWith('sparklogs-') ? name : `sparklogs-${name}`
  ));
}

export function rewriteArgumentsForCursor(text) {
  return text.replaceAll('$ARGUMENTS', CURSOR_ARGUMENT_TEXT);
}

function expectEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)}`);
  }
}

export function proveHostTransforms() {
  expectEqual(
    rewriteSkillSharedRelative(
      'See `skill-shared/writing-voice.md` and `guides/lql-reference.md`.',
      'skills/sparklogs-ask',
      'skills/sparklogs-ask/references',
    ),
    'See `references/skill-shared/writing-voice.md` and `guides/lql-reference.md`.',
    'skill-shared rewrite from a SKILL.md leaves the guide citation as written',
  );
  expectEqual(
    rewriteSkillSharedRelative(
      'See `skill-shared/writing-voice.md`.',
      'skills/sparklogs-ask/references',
      'skills/sparklogs-ask/references',
    ),
    'See `skill-shared/writing-voice.md`.',
    'skill-shared rewrite from a skill-local reference',
  );
  expectEqual(
    rewriteSkillSharedRelative(
      'See `skill-shared/writing-voice.md`.',
      'skills/sparklogs-ask/references/skill-shared',
      'skills/sparklogs-ask/references',
    ),
    'See `writing-voice.md`.',
    'skill-shared rewrite from another skill-shared file',
  );
  // The tail bound must stop at .md so the sentence period survives.
  expectEqual(
    listSkillSharedRefs('Read skill-shared/writing-voice.md. Then stop.').join(','),
    'skill-shared/writing-voice.md',
    'skill-shared listing leaves the sentence period alone',
  );
  // A directory name that merely ends in a corpus word is not a citation.
  const nonCitations = 'skills/sparklogs-ask/SKILL.md and myguides/x.md and my-skill-shared/x.md';
  expectEqual(
    [...listCorpusRefs(nonCitations), ...listSkillSharedRefs(nonCitations)].join(','),
    '',
    'citation listing ignores non-citations',
  );
  expectEqual(
    rewriteCommandsForCursor('Offer `/sparklogs:sparklogs-explain` next.'),
    'Offer `/sparklogs-explain` next.',
    'cursor rewrite strips a filename that already carries sparklogs-',
  );
  expectEqual(
    rewriteCommandsAsSkillNames('Offer `/sparklogs:sparklogs-explain` next.'),
    'Offer `sparklogs-explain` next.',
    'skill-name rewrite keeps a filename that already carries sparklogs-',
  );
  expectEqual(
    rewriteArgumentsForCursor('Investigate: $ARGUMENTS'),
    `Investigate: ${CURSOR_ARGUMENT_TEXT}`,
    'cursor argument rewrite',
  );
  const refs = listCorpusRefs('`guides/a.md` `feeds/win.x/` `themes/b.md` `feeds/<id>/`');
  expectEqual(
    refs.join(','),
    'guides/a.md,feeds/win.x/,themes/b.md,feeds/<id>/',
    'corpus reference listing',
  );
  if (isPlaceholderRef('guides/a.md') || !isPlaceholderRef('feeds/<id>/')) {
    throw new Error('placeholder detection misfired');
  }
  // A prefixed citation is invisible to the matchers, which is exactly why it must be refused.
  expectEqual(
    listCorpusRefs('See `./guides/lql-reference.md` and `src/feeds/win.x/`.').join(','),
    '',
    'prefixed citations are outside the matcher',
  );
  expectEqual(
    listNoncanonicalRefs(
      'a `./guides/a.md` b `../themes/b.md` c `src/feeds/win.x/` d `guides/ok.md` e `./skill-shared/v.md`',
    ).join(','),
    './guides/a.md,../themes/b.md,src/feeds/win.x/,./skill-shared/v.md',
    'noncanonical citation detection',
  );
  const variant = '<!-- BEGIN HOSTVARIANT:commands -->\nslash form\n<!-- ELSE HOSTVARIANT:commands -->\nskill form\n<!-- END HOSTVARIANT:commands -->\n';
  expectEqual(applyHostVariants(variant, { commands: true }, 'v.md'), 'slash form\n', 'variant true arm');
  expectEqual(applyHostVariants(variant, { commands: false }, 'v.md'), 'skill form\n', 'variant false arm');
  for (const [broken, label] of [
    ['<!-- BEGIN HOSTVARIANT:commands -->\nx\n', 'missing ELSE and END'],
    ['<!-- BEGIN HOSTVARIANT:commands -->\nx\n<!-- END HOSTVARIANT:commands -->\n', 'missing ELSE'],
    ['<!-- BEGIN HOSTVARIANT:nope -->\nx\n<!-- ELSE HOSTVARIANT:nope -->\ny\n<!-- END HOSTVARIANT:nope -->\n', 'unknown key'],
  ]) {
    let threw = false;
    try {
      applyHostVariants(broken, { commands: true }, 'v.md');
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`applyHostVariants did not reject: ${label}`);
  }
}
