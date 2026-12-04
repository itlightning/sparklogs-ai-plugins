// Copyright (C) 2026 IT Lightning, LLC. All rights reserved.
// See LICENSE.

import { assertRepoRoot } from './assert-repo-root.mjs';
import { loadIdentifierSot } from './identifier-sot.mjs';
import {
  lintSrcTree,
  proveIdentifierTags,
  proveLqlRefsInMarkdown,
  vetLqlFieldsInTree,
} from './identifier-tags.mjs';
import { proveLqlFieldRefs } from './lql-field-refs.mjs';

assertRepoRoot(import.meta);

const ROOT = process.cwd();
const FIX = process.argv.includes('--fix-safe');

proveIdentifierTags();
proveLqlFieldRefs();
proveLqlRefsInMarkdown();
console.log('identifier-tag and LQL field guards: planted negatives all fired');

const sot = await loadIdentifierSot(ROOT);
const errors = await lintSrcTree(ROOT, { fixSafe: FIX, sot });
if (errors.length > 0) {
  throw new Error(`identifier tags failed:\n  ${errors.join('\n  ')}\nFix tags (membership in scripts/identifier-sot.yaml and the list_fields snapshot). --fix-safe only assigns when exactly one set matches.`);
}
console.log('identifier tags: clean');

const lqlErrors = await vetLqlFieldsInTree(ROOT, sot);
if (lqlErrors.length > 0) {
  throw new Error(`LQL field vet failed:\n  ${lqlErrors.join('\n  ')}\nUse a real field (list_fields), or a name on lql_pedagogical in scripts/identifier-sot.yaml marked illustrative where it is used.`);
}
console.log(`LQL fields: every name in src/ is vetted (${sot.live.size} live)`);
