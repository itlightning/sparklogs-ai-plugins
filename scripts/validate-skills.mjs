// Copyright (C) 2026 IT Lightning, LLC. All rights reserved.
// See LICENSE.
import fs from 'node:fs/promises';
import path from 'node:path';
import { assertRepoRoot } from './assert-repo-root.mjs';
import { ASSETS_DIR, METADATA_FILE } from './dist-layout.mjs';
import { parseFrontmatter } from './frontmatter.mjs';

assertRepoRoot(import.meta);

const ROOT = process.cwd();
const PORTABLE = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;
const REQUIRED_ASSETS = ['logo.svg', 'logo.png', 'icon.svg', 'icon-256.png', 'icon-512.png'];
const SKILL_LOCAL_REFERENCES = new Set(['output-template.md', 'hypothesis-generation.md']);

async function exists(file) {
  try {
    await fs.lstat(file);
    return true;
  } catch {
    return false;
  }
}

async function validateSkills() {
  const dir = path.join(ROOT, 'src', 'skills');
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const file = path.join(dir, entry.name, 'SKILL.md');
    const { data } = parseFrontmatter(await fs.readFile(file, 'utf8'), file);
    if (!PORTABLE.test(data.name ?? '')) throw new Error(`${file} has non-portable name: ${data.name}`);
    if (data.name !== entry.name) throw new Error(`${file} name must match directory ${entry.name}`);
    if (!data.description || data.description.length < 40) throw new Error(`${file} description is too short`);
  }
}

async function validatePackage() {
  const pkg = JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8'));
  if (pkg.packageManager !== 'yarn@4.10.3') throw new Error('packageManager must be yarn@4.10.3');
  if (pkg.engines?.node !== '>=22.0') throw new Error('engines.node must be >=22.0');
  for (const [name, version] of Object.entries(pkg.devDependencies ?? {})) {
    if (/^[~^]/.test(version)) throw new Error(`Dependency ${name} must be pinned exactly, got ${version}`);
  }
  const yarnrc = await fs.readFile(path.join(ROOT, '.yarnrc.yml'), 'utf8');
  for (const snippet of ['nodeLinker: node-modules', 'yarnPath: .yarn/releases/yarn-4.10.3.cjs', 'enableScripts: false']) {
    if (!yarnrc.includes(snippet)) throw new Error(`.yarnrc.yml missing ${snippet}`);
  }
  if (pkg.scripts?.rulesync) throw new Error('package.json must not keep a rulesync script');
}

// A skill's references/ holds its own templates; a file more than one skill needs lives in
// src/skill-shared/ and is cited as `skill-shared/<file>`.
async function validateSkillReferences() {
  const dir = path.join(ROOT, 'src', 'skills');
  const skills = await fs.readdir(dir, { withFileTypes: true });
  for (const skill of skills) {
    if (!skill.isDirectory()) continue;
    const referencesDir = path.join(dir, skill.name, 'references');
    if (!await exists(referencesDir)) continue;
    for (const name of await fs.readdir(referencesDir)) {
      if (!SKILL_LOCAL_REFERENCES.has(name)) {
        throw new Error(`${path.relative(ROOT, path.join(referencesDir, name))} is not a skill-local reference`);
      }
    }
  }
}

async function validateAssets() {
  for (const asset of REQUIRED_ASSETS) {
    if (!await exists(path.join(ROOT, ASSETS_DIR, asset))) {
      throw new Error(`Missing required asset: ${ASSETS_DIR}/${asset}`);
    }
  }
}

async function validateMetadata() {
  if (!await exists(path.join(ROOT, METADATA_FILE))) throw new Error(`Missing ${METADATA_FILE}`);
}

await validateSkills();
await validatePackage();
await validateSkillReferences();
await validateAssets();
await validateMetadata();
console.log('Source validation passed');
