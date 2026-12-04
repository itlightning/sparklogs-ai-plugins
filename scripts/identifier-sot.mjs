// Copyright (C) 2026 IT Lightning, LLC. All rights reserved.
// See LICENSE.

// Identifier membership: the hand lists in identifier-sot.yaml plus the committed list_fields
// snapshot (`live`), which also vets LQL field names.

import fs from 'node:fs/promises';
import path from 'node:path';
import yaml from 'js-yaml';
import { parseLiveArrayRoots, parseLiveFields, pedagogicalMatch } from './lql-field-refs.mjs';

export const LIVE_FIELDS_FILE = 'scripts/fixtures/lql-live-fields.txt';

function asList(raw, name) {
  if (!Array.isArray(raw) || !raw.every((x) => typeof x === 'string' && x)) {
    throw new Error(`identifier-sot.yaml ${name} must be a list of strings`);
  }
  return raw;
}

export function mergeSot(fileDoc, live) {
  const resident = asList(fileDoc.lql_resident, 'lql_resident');
  const familyList = asList(fileDoc.lql_families, 'lql_families');
  const pedagogical = asList(fileDoc.lql_pedagogical, 'lql_pedagogical');
  const families = new Set(familyList);
  const values = new Set();
  const groups = fileDoc.values || {};
  if (typeof groups !== 'object' || Array.isArray(groups)) {
    throw new Error('identifier-sot.yaml values must be a map of lists');
  }
  for (const [name, list] of Object.entries(groups)) {
    for (const value of asList(list, `values.${name}`)) values.add(value);
  }
  return {
    tools: new Set(asList(fileDoc.tools, 'tools')),
    args: new Set(asList(fileDoc.args, 'args')),
    cols: new Set(asList(fileDoc.cols, 'cols')),
    lql: new Set([...resident, ...families, ...live]),
    families,
    values,
    resident,
    familyList,
    pedagogical,
  };
}

export function lqlMember(sot, body) {
  if (sot.lql.has(body)) return true;
  if (sot.pedagogical && pedagogicalMatch(sot.pedagogical, body)) return true;
  if (body.endsWith('.*')) return sot.families.has(body.slice(0, -2));
  return false;
}

export function setsContaining(sot, body) {
  const hits = [];
  if (sot.tools.has(body)) hits.push('tool');
  if (sot.args.has(body)) hits.push('arg');
  if (sot.cols.has(body)) hits.push('col');
  if (lqlMember(sot, body)) hits.push('LQL');
  if (sot.values.has(body)) hits.push('value');
  return hits;
}

export function membershipError(file, body, tag, hits) {
  const elsewhere = hits.filter((t) => t !== tag);
  const hint = elsewhere.length ? ` (this body is a ${elsewhere.join('/')})` : '';
  if (tag === 'other') {
    if (body.includes('.')) {
      return `${file}: \`${body}\` (other) cannot be dotted; use LQL/col/value or drop backticks`;
    }
    if (hits.length) {
      return `${file}: \`${body}\` (other) is a product identifier${hint}`;
    }
    return null;
  }
  if (hits.includes(tag)) return null;
  return `${file}: \`${body}\` (${tag}) is not in the ${tag} set${hint}`;
}

export async function loadIdentifierSot(root) {
  const yamlPath = path.join(root, 'scripts', 'identifier-sot.yaml');
  const doc = yaml.load(await fs.readFile(yamlPath, 'utf8'));
  if (!doc || typeof doc !== 'object') throw new Error('identifier-sot.yaml is empty');
  const liveText = await fs.readFile(path.join(root, LIVE_FIELDS_FILE), 'utf8');
  const live = parseLiveFields(liveText);
  if (live.size === 0) throw new Error(`${LIVE_FIELDS_FILE} is empty; the LQL field vet would be vacuous`);
  return { ...mergeSot(doc, live), live, arrayRoots: parseLiveArrayRoots(liveText) };
}
