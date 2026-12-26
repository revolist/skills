# RevoGrid skills for Cline

[All agents](README.md) · [Main README](../../README.md)

Use Cline in a coding session with the project available. The skills guide file edits and tests; Cline's own approval controls still govern terminal commands and tool calls.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent cline --global
```

**Combined setup scope:** User with --global. The current installer supports only user scope for this combined setup; that is an installer limitation, not a claim about all versions of the client. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

Cline documents `.cline/skills` and `~/.cline/skills`; exact profile layout can vary by surface. Always check the installer output and actual path.

Ask Cline to load the `revogrid` skill, or point it to the full installed skill folder if your version cannot discover skills automatically.

Try this prompt:

> Use revogrid to diagnose a broken paste workflow. Reproduce in a browser and keep the fix at the grid/plugin layer rather than creating a demo workaround.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Combined setup is user-level only in the current implementation; the generated MCP entry uses `type: streamableHttp`, `url` and `disabled: false`. Confirm the printed path belongs to the active client profile and verify the server in its MCP settings. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For manual setup in the extension, use the MCP panel's remote server setup for Streamable HTTP. See [Cline MCP overview](https://docs.cline.bot/mcp/mcp-overview).

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent cline --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://github.com/cline/skills) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
