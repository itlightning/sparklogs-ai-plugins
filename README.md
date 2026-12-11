# SparkLogs AI Plugin

Give your AI assistant or AI agent real evidence from your fleet: logs, device health, and system state, one host or all of them.

## What is SparkLogs

SparkLogs is [IT fleet intelligence](https://sparklogs.com/docs/it-fleet-intelligence) for MSPs and IT teams: it collects and understands the logs and health signals from across your IT fleet, so problems can be investigated with evidence instead of guesswork. This plugin connects your AI assistant to that intelligence.

Data comes from Windows systems across your fleet through the [SparkLogs Agent](https://sparklogs.com/docs/agents). You can also send it with any [popular open source log shippers](https://sparklogs.com/docs/ingest) such as [OpenTelemetry](https://sparklogs.com/docs/ingest/tools/opentelemetry-collector), [Vector](https://sparklogs.com/docs/ingest/tools/vector), or [Fluent Bit](https://sparklogs.com/docs/ingest/tools/fluentbit), which forward [syslog](https://sparklogs.com/docs/ingest/data-sources/syslog) and other sources.

## What your AI assistant can do with it

- Investigate one device end to end: what changed, what failed, and what it means, with every claim tied to the events behind it. See [skills/sparklogs-investigate](plugins/claude/sparklogs/skills/sparklogs-investigate/SKILL.md).
- Triage the whole fleet: what needs attention today, what is new this week, and who else is affected.
- Follow guided steps for common MSP situations such as patch failures, slow logon, degraded storage, and VSS writer and shadow-copy problems, from the playbooks in the SparkLogs guide.
- Read per-feed reference for Windows Event Log, servicing, and Defender data from the SparkLogs guide, so answers cite what an event means instead of guessing from an event ID.
- Write ticket-ready summaries, and explain any single finding back to the evidence it came from. See [commands](plugins/claude/sparklogs/commands).

## Try asking

```
What needs attention in my fleet today?
Investigate why <server> has been unhealthy this week.
What new failures are happening this week that we have not seen before?
```

## Quick start

1. Get a SparkLogs workspace at [sparklogs.app](https://sparklogs.app). The free plan is enough to try this.
2. Add this repository as a plugin marketplace and install `sparklogs`.

   In Claude, then run `/reload-plugins` (or restart Claude Code):

   ```
   /plugin marketplace add itlightning/sparklogs-ai-plugins
   /plugin install sparklogs@sparklogs-ai-plugins
   ```

   In Codex:

   ```
   codex plugin marketplace add itlightning/sparklogs-ai-plugins
   codex plugin add sparklogs@sparklogs-ai-plugins
   ```

   In Cursor, add `itlightning/sparklogs-ai-plugins` as a marketplace source from Cursor's plugin flow, then install the `sparklogs` plugin.

3. When the host prompts, sign in to SparkLogs in the browser (OAuth).

4. Ask one of the prompts above.

Claude Desktop, other Agent Skills hosts, and Copilot Studio have their own steps: see the [install guides](docs/install).

Full product documentation: [https://sparklogs.com/docs/it-fleet-intelligence](https://sparklogs.com/docs/it-fleet-intelligence).

## Contents

The plugin is mostly readable markdown. Browse it here before you install:

- [Skills](plugins/claude/sparklogs/skills): ask, investigate, cause analysis, fleet report, and feedback workflows.
- [Subagents](plugins/claude/sparklogs/agents): pattern enumeration and log summarization helpers.

Those links point at the Claude package. Every host package under `plugins/<host>/sparklogs/` carries the same skills; commands, subagents, and rules ship only where the host documents them.
The playbooks, query language and feed reference that the skills cite are entries in the SparkLogs guide: the skills read them through the MCP server's `sparklogs_guide` tool.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

This branch is generated from the `source` branch, so pull requests land on `source`.

---

Version: 1.13.6

License: Apache-2.0, see [LICENSE](LICENSE).

Security: report suspected vulnerabilities per [SECURITY.md](SECURITY.md).

Support: reach us on [Discord](https://discord.gg/Yu8F8w8tDw), or use the Help Center in the SparkLogs app to request help.
