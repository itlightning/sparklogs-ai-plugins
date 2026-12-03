---
name: sparklogs-fleet-report
description: Reviewed report of what needs attention across an MSP's fleet, from SparkLogs logs and device health. Sweeps the fleet, investigates the strongest candidates, has the findings reviewed adversarially, and writes an email-ready HTML or Markdown report. Use when the user asks for a fleet report, a daily or weekly review of all clients, or what needs attention across clients or devices.
indexes: []
---

# SparkLogs Fleet Report

Write a fleet report by the method in the SparkLogs guide titled Fleet Report: its sweep, investigation, review, judge rules, item and report sections.
The guide titled Fleet Report Templates holds the HTML and Markdown layouts.
Fetch both with `sparklogs_guide` (tool): search for "fleet report", then read each document whole.
If the guides are unavailable, write a plain report with these sections in order: scope line, what we could not see, items by severity (critical, worth a look, watch), resolved since the last report, fleet prevalence, and checked with nothing to act on.
Give each item a title, where, window and "since at least" date, what we found, likely cause labeled as analysis, impact, owner and one step to do.
Sweep with the fleet steps in the SparkLogs server instructions, and judge by these rules: work from aggregate queries, count backup warnings as failures, confirm the current state before calling anything resolved, and list collection gaps under "What we could not see" instead of as items.

## Adjust to the request

Follow the user's instructions over every default.
Users tailor the report in plain words, for example "security only", "skip workstations", "only these clients", "lots of prevalence and coverage detail", "depth standard" or "Markdown for Teams".
The guide's Tailoring section lists the settings and what each one controls.
With no instructions, the report covers everything the user can see, every section, at depth deep.

## Workflow

1. Read the Fleet Report guide.
2. Sweep the scope, and note what the sweep could not see.
3. Choose candidates up to the depth setting.
4. Investigate the candidates, in parallel when your harness can, each in its own context.
5. Review the draft items adversarially, in a fresh context when your harness can start one, otherwise as a separate pass of your own.
6. Apply the review's corrections and write the report from the Fleet Report Templates guide, in the format the user asked for.

The report is the run's final output. Wait for every investigation and the review to return before you finish, even when they run in the background.

## Roles

- Sweeper: runs the sweep and proposes candidates with the numbers behind them.
- Investigator: one per candidate.
- Reviewer: sees the draft items and the tools, and tries to prove each item wrong.
- Writer: applies the corrections and fills the template.

One agent can play every role in turn.
