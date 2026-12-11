# SparkLogs (Cursor)

Investigation skills for SparkLogs MCP.

## What is in this package

- `skills/`: `sparklogs-ask`, `sparklogs-investigate`, `sparklogs-analyze-cause`, `sparklogs-fleet-report`, `sparklogs-feedback`. Each skill carries the files it cites under its own references directory, so it resolves them without reaching outside its folder. Playbooks and reference material come from the SparkLogs guide, which the skills read through the MCP server.
- `commands/`: `/sparklogs-summary`, `/sparklogs-explain`. Ask, investigate, analyze-cause, fleet-report, and feedback are skills (plain language). Type the command, then the finding or investigation id after it.
- `agents/`: subagents for pattern enumeration and log summarization.
- `rules/`: a when-to-use rule, offered on relevance rather than always applied.
- `mcp.json`: the SparkLogs MCP server over https; sign in with SparkLogs (OAuth) when Cursor prompts.

## Install

Add itlightning/sparklogs-ai-plugins as a plugin marketplace source (default `dist` branch, repository root), then install the `sparklogs` plugin.

Product docs: https://sparklogs.com/docs/it-fleet-intelligence
