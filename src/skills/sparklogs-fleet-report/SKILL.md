---
name: sparklogs-fleet-report
description: Reviewed report of what needs attention across an MSP's fleet, from SparkLogs logs and device health. Sweeps the fleet, follows up what stands out, has the findings checked in a fresh context, and writes an email-ready HTML or Markdown report. Use when the user asks for a fleet report, a daily or weekly review of all clients, or what needs attention across clients or devices.
---

# SparkLogs Fleet Report

First, before any other step: check that the SparkLogs server instructions you were given end with the line "End of SparkLogs instructions."
If they do not, call `server_info` (tool) with empty arguments and read the whole result.

Then write the report by the method in `guides/fleet-report.md`, an entry in the SparkLogs guide.
Read it whole by calling `sparklogs_guide` (tool) with `op` (arg) set to `read` (value) and `path` (arg) set to `guides/fleet-report.md`, and follow it.
It tells you when to read the output format entry, `guides/fleet-report-format.md`.

## Adjust to the request

Follow the user's instructions over every default.
Users tailor the report in plain words, for example "security only", "servers only", "only these clients", "critical only" or "Markdown for Teams".
With no instructions, the report covers every client the user can see over the last 7 days.

## How to run it

- Do the sweep and the follow-up reads yourself, in this conversation.
- For the review step, start one fresh-context sub-agent when your harness can, give it what the guide's review step lists, wait for it, and apply its corrections. When your harness cannot, review the draft yourself as a separate pass.
- The report is the run's final output. Do not finish before the review has returned.

## If the guide cannot be read

Sweep with `fleet_sweep` (tool) and write a plain report: a scope line, then findings by priority (critical, worth a look, watch), each with where, since when, what was found, the likely cause labeled as analysis, the impact and one step to take.
Work from grouped queries, not one call per device.
Confirm the current state before calling anything resolved.
An empty result means not seen, never proof that something is absent: say what was not visible in the finding it bears on.
