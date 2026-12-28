# RevoGrid skills for Gemini CLI

[All agents](README.md) · [Main README](../../README.md)

Gemini CLI operates in a terminal workspace and can discover reusable skills. This setup targets Gemini CLI, not Antigravity.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent gemini-cli
```

**Combined setup scope:** Project or user. To install for your user instead, add `--global`. The isolated user-level setup wrote skills under `~/.agents/skills` and MCP in `~/.gemini/settings.json`. Actual paths may vary with your operating system and configured profile. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated project installation, the current installer placed the skills in `.agents/skills`. Gemini CLI also supports `.gemini/skills` and `~/.gemini/skills`; check the active client's discovery settings. Always check the installer output and actual path.

Run `/skills` to inspect available skills, reload the discovery list when needed, and confirm activation if Gemini requests permission.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use revogrid-pivot and revogrid-pro to inspect a Pivot integration, identify the installed edition and package aliases, preserve existing plugins and verify numerical totals.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Project setup writes `.gemini/settings.json`. The adapter writes `type: http` and `url`, the same shape emitted by the current [Gemini CLI MCP add implementation](https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/commands/mcp/add.ts). Check `/mcp` to confirm connection and available tools; older client versions can differ. If it is not connected, inspect the existing entry and follow the client's native setup below. Never overwrite an authenticated working entry. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For the documented native HTTP setup, remove or rename only a non-working conflicting RevoGrid entry after checking that it has no credentials, then use:

```sh
gemini mcp add --transport http revogrid https://mcp.rv-grid.com
```

Add `--scope user` for user-level setup. See [Gemini MCP documentation](https://geminicli.com/docs/tools/mcp-server/).

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent gemini-cli --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://geminicli.com/docs/cli/using-agent-skills/) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
