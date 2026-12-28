# Choose your coding agent

[Back to RevoGrid Agent Skills](../../README.md)

Choose the guide for the agent you use. Each guide explains how to install the skills, activate them, verify the optional MCP connection, and try a real RevoGrid task.

| Client | Setup target | Combined installer scope |
|---|---|---|
| [OpenAI Codex](codex.md) | `codex` | Project or user |
| [Claude Code](claude-code.md) | `claude-code` | Project or user |
| [Cursor](cursor.md) | `cursor` | Project or user |
| [GitHub Copilot CLI and VS Code](github-copilot.md) | `github-copilot` | Project or user |
| [Gemini CLI](gemini-cli.md) | `gemini-cli` | Project or user |
| [OpenCode](opencode.md) | `opencode` | Project or user |
| [Windsurf / Cascade](windsurf.md) | `windsurf` | User with --global |
| [Cline](cline.md) | `cline` | User with --global |
| [Google Antigravity](antigravity.md) | `antigravity` | User with --global |

This table documents the primary named integrations in this repository. The actual installer determines support from its pinned `skills` and `add-mcp` dependencies, the target's HTTP MCP support, and its supported project or user scope. The broader skills CLI supports additional clients; not every skills-compatible client has combined MCP setup.

## What changes during setup?

- Installs the ten RevoGrid skill bundles by default for the selected client and scope, subject to your skills CLI configuration. The installer copies or links the skill folders and may update `skills-lock.json` or its user-level lockfile.
- For combined setup, adds the public RevoGrid MCP server to the supported client configuration. Existing connections with the same server URL remain untouched, even when named differently or carrying authentication.
- If the name `revogrid` already points to another URL, setup reports a conflict rather than overwriting it.
- Does not install RevoGrid packages or grant a Pro license. Use your project's normal package manager and existing license entitlements.
- Rerunning setup refreshes installed RevoGrid skill folders. Back up changes you made to those folders before updating.

Inspect the printed results and effective configuration. Installation success means the installer wrote its files, not that every client version has loaded them or that MCP is reachable.

## Choose product skills

The [shared and product skill table](../../README.md#shared-workflows-and-product-skills) lists the ten skills and example tasks. Both combined setup and the standard skills CLI support repeatable `--skill NAME`. For example, choose `--skill revogrid --skill revogrid-pro --skill revogrid-scheduler` for resource booking. Combined setup installs exactly the named skills (all ten when omitted), without removing prior installed skills. Load only relevant product workflows during the session.

## Other agents and restricted environments

For a standalone installation using the standard skills CLI:

```sh
npx skills add revolist/skills
```

Select your client and scope interactively. To install only Core, use `npx skills add revolist/skills --skill revogrid`. You can target a known agent ID with `--agent CLIENT`; see the [supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). The quoted option `--agent '*'` targets all supported clients; review the scope before running it.

Any agent with local file access can use the instructions manually, even if it cannot discover Agent Skills. Clone or download this repository, then copy the entire relevant folder from [skills/](../../skills/) into your agent's supported location. Keep references, scripts and assets alongside `SKILL.md`. Alternatively, ask the agent to read the full local path before beginning:

> Read path/to/skills/revogrid/SKILL.md and its relevant references. Inspect this project's actual versions, then implement the requested feature with tests.

For agents supporting remote Streamable HTTP MCP, add the following using the client's documented configuration (not an arbitrary JSON snippet):

- Name: `revogrid`
- Endpoint: `https://mcp.rv-grid.com`
- Transport: Streamable HTTP
- Authentication: none for the public endpoint

For Pro and Enterprise documentation and current MCP guidance, see the [Pro MCP guide](https://pro.rv-grid.com/guides/ai-mcp/). Installing skills or MCP does not grant product package access. Do not put credentials in version control.

## Verify the setup

1. Open a new agent session in the consuming project. Confirm the skill appears in its skill list, or explicitly ask to load the skill by name or by local path.
2. Ask the agent to identify the installed Core, wrapper and Pro/Trial packages before making changes. It should distinguish local installed package identities from import aliases.
3. If MCP was configured, inspect the server and tools in the client's own MCP view. Ask for a relevant documentation lookup and confirm an actual tool call. If no tool call is available, use local references and declarations instead.
4. Ask for one concrete task and a validation step. Check that the generated code works in your project and that reported tests actually ran.

## Troubleshooting

| Problem | What to check |
|---|---|
| No supported agents detected | Pass an explicit `--agent`; run from the project root and ensure the client is installed. |
| No combined project setup available | Use `--global` for one of the user-only combined targets, or use `--skills-only` for a supported skill scope. |
| Skill does not appear | Check the install location, active workspace/profile, client version and trust settings. Restart or reload discovery; manually reference the full folder if needed. |
| MCP disconnected or tools absent | Inspect the reported config path and actual effective client profile. Verify Streamable HTTP support and network/policy permissions. Use the client-specific guide for native configuration. |
| Existing conflicting server name | Review the conflict manually; do not replace authenticated settings or duplicate working connections. |
| Agent suggests the wrong APIs | Ask it to inspect the installed versions and local declarations, use the relevant skill, and validate against the current app. |
| Pro package not available | Skills and public MCP do not replace a license or authenticated registry. Use the documented Trial or licensed setup. |

## Keep it reproducible

Use a version-controlled agent setup where the client supports project scope; review team policy before committing configuration. The GitHub-based `npx` quickstart follows the repository's default branch. For repeatable team builds, record the reviewed commit and installer settings. Skills and MCP give the agent guidance and documentation access, not automatic correctness. See the [evaluation guide](../../evals/README.md) for controlled skill testing.
