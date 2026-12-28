# RevoGrid skills for OpenCode

[All agents](README.md) · [Main README](../../README.md)

OpenCode supports different models and exposes skills as reusable instructions. Open the project using the terminal or desktop client and select a model that supports the tools you need.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent opencode
```

**Combined setup scope:** Project or user. To install for your user instead, add `--global`. The isolated user-level setup wrote skills under `~/.agents/skills` and MCP in `opencode/opencode.jsonc` under the Linux XDG config directory used in testing. Actual paths may vary with your operating system and configured profile. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated project installation, the current installer placed the skills in `.agents/skills`. OpenCode also documents `.opencode/skills` and user skill locations under its config directory. Always check the installer output and actual path.

Ask the agent to load the `revogrid` skill; OpenCode exposes the skill tool for permitted skills. If discovery is blocked, review your skill permissions or explicitly point to the installed file.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use revogrid to inspect our data-loading plugin. Keep remote filtering and the grid's state ownership intact, then test a failed request and retry.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Project MCP is written to `opencode.jsonc` under `mcp.revogrid` as an enabled remote connection. Inspect the effective MCP config and available tools for your session; approve required permissions. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For manual setup, merge this object into the active OpenCode config, preserving your existing servers:

```json
{"mcp":{"revogrid":{"type":"remote","url":"https://mcp.rv-grid.com","enabled":true}}}
```

See [OpenCode MCP servers](https://opencode.ai/docs/mcp-servers/).

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent opencode --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://opencode.ai/docs/skills/) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
