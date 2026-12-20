# RevoGrid Agent Skills

Build, debug and upgrade [RevoGrid](https://rv-grid.com/) applications with a coding agent. The skills work from local declarations and can use [RevoGrid MCP](https://rv-grid.com/guide/mcp) for versioned examples, migration notes and static checks.

## Install

```sh
npx skills add revolist/skills
```

Choose your agent and installation scope. To install just the Core workflow use `npx skills add revolist/skills --skill revogrid`. Each skill works on its own.

| Skill | Try asking |
| --- | --- |
| [revogrid](skills/revogrid/SKILL.md) | Add quantity validation to my React grid. Accept zero and reject negative quantities on edit and paste. Keep it Core only. |
| [revogrid-pro](skills/revogrid-pro/SKILL.md) | Check which package provides Pivot and preserve my existing plugins when adding it. |
| [revogrid-upgrade](skills/revogrid-upgrade/SKILL.md) | Plan a Core upgrade for my Vue app. Check the wrapper's resolved Core version and list changes by file. |

Name the skill in your request if the agent does not pick it automatically. Using a skill does not grant a commercial product license.

## Inspect a project

From a clone of this repository, or with the path adjusted to the installed Core skill, run with Node 22.18+.

```sh
node skills/revogrid/scripts/inspect-project.mjs path/to/app
```

Point to one package containing `package.json`. The inspector reports declared and installed versions, wrapper-resolved Core versions, framework hints, configuration and test script names, and likely grid files. It reads local files without loading app modules, making network requests or changing the app.

Source matching is heuristic. Dynamic imports, custom themes, aliases and uninstalled packages may require manual checks. Nested packages are skipped. The scanner limits source reads to 512,000 bytes per file, roughly 32 MiB overall and 10,000 entries. Check the warnings and use the package manager to verify peer ranges. The report includes relative paths and identifiers. Review before sharing.

## Verify

Run `npm test` with Node 22.18+ from a clone. No dependency installation or model credentials are required. The [evaluation guide](evals/README.md) covers testing an agent's generated handlers and scoring 30 structured prompts.

[Core docs](https://rv-grid.com/llms.txt) · [Pro references](https://pro.rv-grid.com/llms-skill.txt) · [Migration guides](https://rv-grid.com/guide/migration)
