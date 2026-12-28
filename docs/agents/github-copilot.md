# RevoGrid skills for GitHub Copilot CLI and VS Code

[All agents](README.md) · [Main README](../../README.md)

Copilot CLI runs in your terminal; Copilot in VS Code works inside the editor chat. Both can use local skills, but they have distinct MCP configuration files and may run different agent sessions.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent github-copilot
```

**Combined setup scope:** Project or user. To install for your user instead, add `--global`. The isolated user-level setup wrote skills under `~/.agents/skills`, CLI MCP in `~/.copilot/mcp-config.json`, and editor MCP in the VS Code profile (`Code/User/mcp.json` under the Linux XDG config directory used in testing). Actual paths may vary with your operating system and configured profile. Restart or reopen the agent in the same project after setup.

To target just one MCP client:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent github-copilot-cli
npx --yes --package=github:revolist/skills revogrid-setup --agent vscode
```

Run only the command for the client you use.

## Discover and use a skill

In an isolated project installation, the current installer placed the skills in `.agents/skills`. Copilot also recognizes `.github/skills` in a project and user skill locations, including `~/.copilot/skills` in the CLI. Always check the installer output and actual path.

In Copilot CLI, `/skills` lists and manages available skills. In VS Code, select the intended chat agent and run Chat: Open Customizations → Skills; select a skill from the slash picker or ask by name.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use revogrid-upgrade to plan the grid version upgrade from the installed dependencies and migration guide, then run the project's targeted tests and list unresolved changes.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

`--agent github-copilot` requests both clients. Use `--agent github-copilot-cli` for the terminal client or `--agent vscode` for the editor only. The project MCP targets are `.mcp.json` (CLI) and `.vscode/mcp.json` (editor). Inspect the effective server in the intended client/session; editor-managed and Copilot harness configurations can differ. Organization allowlists may prohibit the connection. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


See [Copilot CLI MCP](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers), [VS Code skills](https://code.visualstudio.com/docs/agent-customization/agent-skills), and [VS Code MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). This is local CLI/editor setup; it does not configure GitHub-hosted Copilot cloud agent repository settings.

In CLI use `/mcp` to inspect or add the remote HTTP server. In editor-managed VS Code settings, use the MCP server setup command and choose HTTP. Avoid duplicating an existing server in both configs if your active session already reads it.

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent github-copilot --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
