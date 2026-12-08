# Plugin information architecture

Unpublished authoring doc on the `source` branch.
Installed packages do not include this file.

Skills cite two kinds of path.
A path under `playbooks/`, `themes/`, `guides/`, `feeds/` or `fields/` is an entry in the SparkLogs guide, which the MCP server serves through the `sparklogs_guide` tool; the citation is kept as written.
A path under `skill-shared/` is a file in `src/skill-shared/`; the renderer copies each one into the `references/skill-shared/` of every skill that cites it and rewrites the citation relative to the citing file (`scripts/host-transforms.mjs`).
Source writes both kinds with no `./`, `../` or `src/` prefix; `lint-src-layout.mjs` refuses any other shape.

## Elevations

Load what you need. Do not dump a folder.

| Elevation | Path | When |
|---|---|---|
| 0-ask | `skills/sparklogs-ask/SKILL.md` | Default. Conversation with the data. May go deep. No report template. |
| 0-investigate | `skills/sparklogs-investigate/SKILL.md` | User asked for a full investigation or accepted the offer. Written cited summary. |
| 0-fleet-report | `skills/sparklogs-fleet-report/SKILL.md` | User asked for a fleet report. Reads `guides/fleet-report.md` from the guide, which names the format entry `guides/fleet-report-format.md`. |
| 1a | `playbooks/<name>.md` (guide) | Symptom recipe. Ask may open it as a recipe. Investigate walks it. Index: `playbooks/playbooks.md`. |
| 1b | `themes/<name>.md` (guide) | Domain (feeds that join) without a canned playbook, or the playbook pointed here. |
| 2 | `feeds/<id>/<artifact>.md` (guide) | After a `subsource` or theme pointer. README, then the artifact you need. |
| 3 | `guides/<name>.md` (guide) | Stuck on LQL, tools, class/severity, mistakes, honesty, stream kind. Index of themes and feeds: `guides/reference-navigation.md`. |

`skills/sparklogs-analyze-cause/SKILL.md` is the same pattern, thinner.

`src/skill-shared/` holds plugin behavior that is not guide content: the writing voice (`writing-voice.md`), the subagent delegation contract (`subagent-definitions.md`) and a copy of the server's instructions (`server-instructions.md`) for hosts whose model takes no instructions from tool output.

`rules/` ships only in the cursor package (`HOST_LAYOUT` in `scripts/dist-layout.mjs`). Claude, Codex, and generic hosts route on skill descriptions alone.

## Dist

`dist` is `src/` plus host marketplace wrappers plus one README (what this is, sparklogs.com docs URL).
The dist root also carries the repository landing-page files (`LICENSE`, `NOTICE`, `CONTRIBUTING.md`, `AGENTS.md`, `SECURITY.md`, `docs/`), because `dist` is the default branch a visitor arrives on.
Each host package carries only the component kinds its host documents: `HOST_LAYOUT` in `scripts/dist-layout.mjs` is the table.
No `yarn.lock`, no `package.json`, no `scripts/`, and no `docs/` inside a package.
A skill's `references/` holds only its own files and the skill-shared files it cites; the rendered-package check refuses anything deeper.
No authoring markers.
