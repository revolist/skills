# RevoGrid Agent Skills

**Build better data grids with the coding agent you already use.**

[RevoGrid](https://rv-grid.com/) · [Agent setup guides](docs/agents/README.md) · [MCP documentation](https://rv-grid.com/guide/mcp) · [Examples and evaluations](evals/README.md)

Give Claude Code, Codex, Cursor, GitHub Copilot, and other supported AI coding agents practical workflows for building, debugging, upgrading and designing RevoGrid applications. Skills provide reusable instructions, local examples and checks. The optional RevoGrid Model Context Protocol (MCP) server gives compatible agents access to versioned documentation and migration references.

## Get started

Run from the root of your consuming project with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup
```

Setup installs all ten skills by default and configures the public RevoGrid MCP server for detected agents that support combined project setup. Reopen your agent afterwards and approve the project or server if prompted.

Prefer a specific agent? Choose its guide below. For example, install for Codex explicitly:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent codex
```

You can repeat `--agent` for multiple clients. Add `--global` for user-level setup where supported.

## Find your agent

| Coding agent | Setup target | Combined installer scope |
|---|---|---|
| [OpenAI Codex](docs/agents/codex.md) | `codex` | Project or user |
| [Claude Code](docs/agents/claude-code.md) | `claude-code` | Project or user |
| [Cursor](docs/agents/cursor.md) | `cursor` | Project or user |
| [GitHub Copilot CLI and VS Code](docs/agents/github-copilot.md) | `github-copilot` | Project or user |
| [Gemini CLI](docs/agents/gemini-cli.md) | `gemini-cli` | Project or user |
| [OpenCode](docs/agents/opencode.md) | `opencode` | Project or user |
| [Windsurf / Cascade](docs/agents/windsurf.md) | `windsurf` | User with --global |
| [Cline](docs/agents/cline.md) | `cline` | User with --global |
| [Google Antigravity](docs/agents/antigravity.md) | `antigravity` | User with --global |
| [Other agents or manual setup](docs/agents/README.md#other-agents-and-restricted-environments) | Skills CLI or local folders | Depends on client |

Each guide includes installation, how to invoke skills, a concrete first prompt, MCP checks and fallback options.

The installer supports these named integrations through pinned dependencies; clients and profile paths can change. Check the [agent guide](docs/agents/README.md#verify-the-setup) to verify activation, not just installation. For Windsurf, Cline and Antigravity, the current combined installer requires `--global`. To configure only one Copilot client, use `vscode` or `github-copilot-cli`.

### Skills only (no MCP)

```sh
npx skills add revolist/skills
```

The standard installer lets you choose the agent and scope. Use `--skill revogrid` to install only Core, or `--agent '*'` to target all [supported skills CLI clients](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). You can also use `--skills-only` with the RevoGrid setup command. For clients without native discovery, copy the complete skill folder and [reference it explicitly](docs/agents/README.md#other-agents-and-restricted-environments).

## Shared workflows and product skills

| Skill | When to use it | Try asking your agent |
|---|---|---|
| [revogrid](skills/revogrid/SKILL.md) | Build and debug Core grids, plugins and data workflows. | Add quantity validation to my React grid. Accept zero and reject negatives on edit and paste. Keep it Core only. |
| [revogrid-pro](skills/revogrid-pro/SKILL.md) | Integrate shared Pro/Trial features, identify packages and plugin boundaries. | Check which edition provides History and preserve my existing plugins. |
| [revogrid-upgrade](skills/revogrid-upgrade/SKILL.md) | Plan safe migrations against the actual installed versions. | Plan a Core upgrade for my Vue app. Check the wrapper's resolved Core version and list changes by file. |
| [revogrid-design](skills/revogrid-design/SKILL.md) | Improve real grid UI, keyboard UX and responsive design. | Review my order grid at narrow widths and in dark mode. Keep keyboard editing fast and reuse our Revo UI toolbar. |
| [revogrid-pivot](skills/revogrid-pivot/SKILL.md) | Explore analytical facts, measures, totals and drill-through. | Build a regional sales Pivot and verify raw-data totals. |
| [revogrid-gantt](skills/revogrid-gantt/SKILL.md) | Plan task dependencies, calendars, baselines and timelines. | Move a task and verify successors and dependency dates. |
| [revogrid-scheduler](skills/revogrid-scheduler/SKILL.md) | Book resources, validate availability and event conflicts. | Move a booking between rooms and check overlap rules. |
| [revogrid-spreadsheet](skills/revogrid-spreadsheet/SKILL.md) | Edit formulas, Excel workbooks and XLSX import/export. | Edit a two-sheet workbook and verify cross-sheet undo and export. |
| [revogrid-kanban](skills/revogrid-kanban/SKILL.md) | Manage cards, stage moves and remote board state. | Move cards in a paginated sales pipeline and verify persistence. |
| [revogrid-reporting](skills/revogrid-reporting/SKILL.md) | Build defined financial statements (preview where available). | Create a P&L with actual/budget variance and drill-through. |

The shared skills cover edition, integration, design and upgrades. Select only the product workflows involved in the task: e.g. Pivot for analytical exploration, Reporting for a statement-defined P&L, Gantt for dependency planning and Scheduler for resource bookings.

Select folders explicitly with the combined setup command (repeatable):

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent codex --skill revogrid --skill revogrid-pro --skill revogrid-pivot
```

Without `--skill` all ten are installed. The selection installs exactly the named skills, not dependencies automatically, and does not remove previously installed skills.

Use the skill name in your request if the agent does not discover it automatically, for example `/revogrid` in Claude Code or `$revogrid` in Codex. Optional Codex UI metadata lives in `agents/openai.yaml` within each skill.

### Skills versus MCP

| Skills | RevoGrid MCP |
|---|---|
| Local instructions and resources | Remote documentation tools for compatible clients |
| Teach workflows, architecture and test strategies | Retrieve versioned examples, migration notes and static checks |
| Work with installed declarations without MCP | Optional connection; public endpoint needs no token |

Setup preserves existing matching RevoGrid MCP entries, including credentials; matching the URL does not verify connectivity. It reports name conflicts instead of replacing another server. Rerunning setup refreshes installed RevoGrid skill folders, so back up local modifications. Setup honors the skills CLI configuration and may update its lockfiles; review the resulting changes. For Pro and Enterprise documentation and current MCP guidance, see the [Pro MCP guide](https://pro.rv-grid.com/guides/ai-mcp/). Installing skills or MCP does not install product packages or grant licensed features.

## Reproducible coding evaluations

Our December 2026 AI agent benchmark evaluated 48 submissions generated with Codex across three rounds on two RevoGrid Core 4.35.0 tasks: editing validation and CSV export. A pass required strict TypeScript, a production build, and browser behavior checks on the first attempt.

In the final round, the Agent Skills, MCP, and combined setups each passed 4/4 attempts, compared with 1/4 without additional resources. The study supplied the skill instructions and task-specific references explicitly; the tasks are close to existing Core skill examples. It does not evaluate automatic skill discovery or establish equivalent results for other agents, frameworks, or products. Evaluator calibration tests are separate from recorded Codex submissions.

- [Benchmark report and published submissions](https://github.com/revolist/revogrid-docs/blob/main/blog/revogrid-ai-agent-benchmark.md)
- [Pinned task definitions and evaluator](https://github.com/revolist/skills/tree/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/evals/code)
- [Original evaluation PR](https://github.com/revolist/revogrid-docs/pull/114)

## Guides and examples

The Core skill includes guides for [plugin authoring](skills/revogrid/references/plugins.md), [TSX rendering](skills/revogrid/references/tsx.md), [provider and state ownership](skills/revogrid/references/providers.md), and [data loading](skills/revogrid/references/data-loading.md). The [runnable demo](skills/revogrid/assets/plugin-demo/README.md) includes both plugin styles and a TSX cell.

The [usage example](skills/revogrid/assets/usage-demo/README.md) combines [state persistence](skills/revogrid/references/state-persistence.md), [virtualized interaction tests](skills/revogrid/references/interaction-testing.md), and [SSR and hydration](skills/revogrid/references/frameworks.md#ssr-and-hydration).

## Inspect a project

From a clone of this repository, or with the path adjusted to the installed Core skill, run with Node 22.18+.

```sh
node skills/revogrid/scripts/inspect-project.mjs path/to/app
```

Point to one package containing `package.json`. The inspector reports declared and installed versions, wrapper-resolved Core versions, direct Trial packages and npm alias targets (including custom alias names), installed package identities and optional dependency availability, framework hints, configuration and test script names, and likely grid files. It reads local files without loading app modules, making network requests or changing the app.

An import name such as `@revolist/revogrid-pro` may resolve to the Trial through an npm alias. Check the `alias` and `installedName` fields before choosing the edition; package presence never establishes license entitlement. Source matching is heuristic. Dynamic imports, custom themes, aliases and uninstalled packages may require manual checks. Nested packages are skipped. The scanner limits source reads to 512,000 bytes per file, roughly 32 MiB overall and 10,000 entries. Check the warnings and use the package manager to verify peer ranges. The report includes relative paths and identifiers. Review before sharing.

## Verify

From a clone, run `npm ci` and `npm test` with Node 22.20+. Tests use temporary project files and require no model credentials. The [evaluation guide](evals/README.md) covers testing an agent's generated handlers and scoring 30 structured prompts.

[Core docs](https://rv-grid.com/llms.txt) · [Pro references](https://pro.rv-grid.com/llms-skill.txt) · [Migration guides](https://rv-grid.com/guide/migration)
