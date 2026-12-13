---
name: sparklogs-fleet-report
description: Investigates what needs a person across an MSP's fleet from SparkLogs logs and device health, has the findings checked in a fresh context, and hands them over as an email-ready HTML or Markdown report. Use when the user asks for a fleet report, a daily or weekly review of all clients, or what needs attention across clients or devices, or tells you something later fleet reports should take into account, such as a planned change or a finding to ignore.
---

# SparkLogs Fleet Report

First, before any other step: check that the SparkLogs server instructions you were given end with the line "End of SparkLogs instructions."
If they do not, call `server_info` (tool) with empty arguments and read the whole result.

Then investigate the fleet by the method in `guides/fleet-report.md`, an entry in the SparkLogs guide.
Read it whole by calling `sparklogs_guide` (tool) with `op` (arg) set to `read` (value) and `path` (arg) set to `guides/fleet-report.md`, and follow it.
It tells you when to read the output format entry, `guides/fleet-report-format.md`.

## Adjust to the request

Follow the user's instructions over every default.
Users tailor the report in plain words, for example "security only", "servers only", "only these clients", "critical only", "Markdown for Teams", "with a thorough review" or "ultradeep".
With no instructions, the report covers every client the user can see over the last 7 days.

## How to run it

- The guide says who investigates and who reviews, and what changes when the user asks for a thorough review, an ultradeep report or a self-review. Follow it.
- The report is the run's final output. Do not finish before the review has returned.

## When the user tells you about a finding or their environment

The user may tell you something later fleet reports should take into account, such as "that backup failure is a planned migration", "ignore the old terminal server until it is retired" or "our RMM agent is on every device".
Read the section "Notes from the user" in `guides/fleet-report-run.md` with `sparklogs_guide` (tool) and record the note as that section says, whether or not a report is being run.
Then tell the user what the next report will do with it.

## If the guide cannot be read

Sweep with `fleet_sweep` (tool) and write a plain report: a scope line, then findings by priority (critical, worth a look, watch), each with where, since when, what was found, the likely cause labeled as analysis, the impact and one step to take.
Work from grouped queries, not one call per device.
Confirm the current state before calling anything resolved.
An empty result means not seen, never proof that something is absent: say what was not visible in the finding it bears on.
