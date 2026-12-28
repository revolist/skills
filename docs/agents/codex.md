# RevoGrid skills for OpenAI Codex

[All agents](README.md) · [Main README](../../README.md)

Codex is a repository-oriented coding agent. Use the same checkout in the CLI or Codex coding surface, rather than a separate chat without project access.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent codex
```

**Combined setup scope:** Project or user. To install for your user instead, add `--global`. The isolated user-level setup wrote skills under `~/.agents/skills` and MCP under `~/.codex/config.toml`. Actual paths may vary with your operating system and configured profile. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated project installation, the current installer placed the skills in `.agents/skills`. Codex also normally discovers user skills in `~/.agents/skills`. Always check the installer output and actual path.

Use `/skills` to inspect available skills, or enter `$revogrid` directly in the prompt.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Audit my Vue grid with $revogrid. Inspect the resolved wrapper and Core versions, find the row identity issue, and add an interaction regression test.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Project MCP is written to `.codex/config.toml` (`[mcp_servers.revogrid]`). Verify the configured server with `codex mcp list` or the MCP view in your client. If the project config is not loaded, check workspace trust and the effective Codex configuration. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For manual user-level MCP setup without modifying an existing project entry, the native CLI supports `codex mcp add revogrid --url https://mcp.rv-grid.com`. See [OpenAI's MCP setup example](https://developers.openai.com/resources/docs-mcp).

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent codex --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://developers.openai.com/blog/eval-skills) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
