# Identifier names in backticks

In authored `src/` prose, tag every identifier-shaped backtick (`[a-z][a-z0-9_.]*`):

| Tag | Meaning | Ships in the pack? | SoT |
|---|---|---|---|
| `(arg)` | MCP tool input | yes | identifier-sot.yaml args |
| `(col)` | Response column | yes | cols (some are dotted sparklogs.* paths on device-health) |
| `(LQL)` | Log filter / counts `group_by` (arg) | yes | lql_resident + the list_fields snapshot; family globs need lql_families |
| `(tool)` | MCP tool name | stripped on render | tools (14 shipped names) |
| `(value)` | Closed vocabulary | stripped on render | identifier-sot.yaml values (feed ids, kinds, statuses, topics) |
| `(other)` | Syntax / pedagogy (`in` (other), `null` (other), `asc` (other)) | stripped on render | not in any product set; not dotted |

Names inside fenced LQL and JSON tool-call blocks are not tagged.
Give every LQL block the info string ```` ```lql ````; `<-` starts an end-of-line note inside one.
Tag an inline LQL expression with `(LQL)` too, e.g. `service = backup` (LQL).
Every field named in an LQL block or an `(LQL)` span must be vetted: in `scripts/fixtures/lql-live-fields.txt` (a `list_fields` (tool) snapshot), or on `lql_pedagogical` (other) in `scripts/identifier-sot.yaml` for made-up example names, which the text marks as illustrative.
`lint-identifier-tags.mjs` fails on an unvetted field anywhere in `src/`.
Do not use a file-wide default.
A body in two sets (`subsource` (LQL) or `subsource` (col)) may wear either tag.
`(other)` cannot launder a real identifier.
Dual names: LQL is `sparklogs.reason` (LQL); device-health column is the same spelling, `sparklogs.reason` (col); filter argument is `reasons` (arg).
`yarn validate:rendered` fails if `(tool)` / `(value)` / `(other)` reach dist, or if a host pack has no `(arg)`, `(col)`, and `(LQL)`.
